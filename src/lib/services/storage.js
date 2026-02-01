import { promises as fs } from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DONATIONS_FILE = path.join(DATA_DIR, 'donations.json');
const RECIPIENTS_FILE = path.join(DATA_DIR, 'recipients.json');
const MATCHES_FILE = path.join(DATA_DIR, 'matches.json');
const STATS_FILE = path.join(DATA_DIR, 'stats.json');

async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (e) {}
}

// Donations
export async function getDonations(status = null) {
  await ensureDataDir();
  try {
    const data = await fs.readFile(DONATIONS_FILE, 'utf-8');
    let donations = JSON.parse(data).donations;
    if (status) {
      donations = donations.filter(d => d.status === status);
    }
    return donations;
  } catch (e) {
    return [];
  }
}

export async function addDonation(donation) {
  await ensureDataDir();
  let data;
  try {
    const file = await fs.readFile(DONATIONS_FILE, 'utf-8');
    data = JSON.parse(file);
  } catch (e) {
    data = { donations: [] };
  }
  
  const newDonation = {
    id: Date.now().toString(),
    ...donation,
    status: 'available',
    createdAt: new Date().toISOString(),
  };
  
  data.donations.unshift(newDonation);
  await fs.writeFile(DONATIONS_FILE, JSON.stringify(data, null, 2));
  
  await updateStats('donations', 1);
  return newDonation;
}

export async function updateDonationStatus(id, status, matchedTo = null) {
  await ensureDataDir();
  try {
    const file = await fs.readFile(DONATIONS_FILE, 'utf-8');
    const data = JSON.parse(file);
    const donation = data.donations.find(d => d.id === id);
    if (donation) {
      donation.status = status;
      donation.matchedTo = matchedTo;
      donation.updatedAt = new Date().toISOString();
      await fs.writeFile(DONATIONS_FILE, JSON.stringify(data, null, 2));
    }
    return donation;
  } catch (e) {
    return null;
  }
}

// Recipients
export async function getRecipients() {
  await ensureDataDir();
  try {
    const data = await fs.readFile(RECIPIENTS_FILE, 'utf-8');
    return JSON.parse(data).recipients;
  } catch (e) {
    return [];
  }
}

export async function addRecipient(recipient) {
  await ensureDataDir();
  let data;
  try {
    const file = await fs.readFile(RECIPIENTS_FILE, 'utf-8');
    data = JSON.parse(file);
  } catch (e) {
    data = { recipients: [] };
  }
  
  const newRecipient = {
    id: Date.now().toString(),
    ...recipient,
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  
  data.recipients.push(newRecipient);
  await fs.writeFile(RECIPIENTS_FILE, JSON.stringify(data, null, 2));
  return newRecipient;
}

// Matches
export async function saveMatch(match) {
  await ensureDataDir();
  let data;
  try {
    const file = await fs.readFile(MATCHES_FILE, 'utf-8');
    data = JSON.parse(file);
  } catch (e) {
    data = { matches: [] };
  }
  
  const newMatch = {
    id: Date.now().toString(),
    ...match,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  
  data.matches.unshift(newMatch);
  await fs.writeFile(MATCHES_FILE, JSON.stringify(data, null, 2));
  
  await updateStats('matches', 1);
  return newMatch;
}

export async function getMatches(status = null) {
  await ensureDataDir();
  try {
    const file = await fs.readFile(MATCHES_FILE, 'utf-8');
    let matches = JSON.parse(file).matches;
    if (status) {
      matches = matches.filter(m => m.status === status);
    }
    return matches;
  } catch (e) {
    return [];
  }
}

export async function updateMatchStatus(id, status) {
  await ensureDataDir();
  try {
    const file = await fs.readFile(MATCHES_FILE, 'utf-8');
    const data = JSON.parse(file);
    const match = data.matches.find(m => m.id === id);
    if (match) {
      match.status = status;
      match.updatedAt = new Date().toISOString();
      await fs.writeFile(MATCHES_FILE, JSON.stringify(data, null, 2));
      
      if (status === 'completed') {
        await updateStats('rescued', match.quantity || 1);
      }
    }
    return match;
  } catch (e) {
    return null;
  }
}

// Stats
export async function getStats() {
  await ensureDataDir();
  try {
    const data = await fs.readFile(STATS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    return {
      totalDonations: 0,
      totalMatches: 0,
      foodRescued: 0,
      mealsProvided: 0,
      co2Saved: 0,
    };
  }
}

async function updateStats(type, amount) {
  await ensureDataDir();
  const stats = await getStats();
  
  switch (type) {
    case 'donations':
      stats.totalDonations += amount;
      break;
    case 'matches':
      stats.totalMatches += amount;
      break;
    case 'rescued':
      stats.foodRescued += amount;
      stats.mealsProvided += Math.floor(amount * 2); // Estimate 2 meals per unit
      stats.co2Saved += amount * 2.5; // Estimate 2.5kg CO2 per unit
      break;
  }
  
  await fs.writeFile(STATS_FILE, JSON.stringify(stats, null, 2));
  return stats;
}
