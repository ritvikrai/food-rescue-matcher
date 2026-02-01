// Food categories and matching rules
export const FOOD_CATEGORIES = {
  produce: { perishable: true, shelfLife: 3 },
  dairy: { perishable: true, shelfLife: 5 },
  bakery: { perishable: true, shelfLife: 2 },
  meat: { perishable: true, shelfLife: 2 },
  canned: { perishable: false, shelfLife: 365 },
  frozen: { perishable: true, shelfLife: 30 },
  prepared: { perishable: true, shelfLife: 1 },
  beverages: { perishable: false, shelfLife: 180 },
};

export const DIETARY_TAGS = [
  'vegetarian', 'vegan', 'halal', 'kosher', 
  'gluten-free', 'dairy-free', 'nut-free'
];

export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export function matchDonationToRecipients(donation, recipients) {
  const matches = [];
  
  for (const recipient of recipients) {
    let score = 0;
    const reasons = [];
    
    // Distance scoring (max 30 points)
    if (donation.location && recipient.location) {
      const dist = calculateDistance(
        donation.location.lat, donation.location.lng,
        recipient.location.lat, recipient.location.lng
      );
      const distScore = Math.max(0, 30 - dist * 2);
      score += distScore;
      reasons.push(`Distance: ${dist.toFixed(1)}km`);
    }
    
    // Category match (max 25 points)
    if (recipient.acceptedCategories?.includes(donation.category)) {
      score += 25;
      reasons.push('Category match');
    }
    
    // Quantity match (max 20 points)
    const quantityRatio = Math.min(donation.quantity / (recipient.capacityNeeded || 1), 1);
    score += quantityRatio * 20;
    reasons.push(`Quantity: ${(quantityRatio * 100).toFixed(0)}% of need`);
    
    // Dietary compatibility (max 15 points)
    const dietaryMatch = recipient.dietaryRequirements?.every(
      req => donation.dietaryTags?.includes(req)
    );
    if (dietaryMatch !== false) {
      score += 15;
      reasons.push('Dietary compatible');
    }
    
    // Time urgency (max 10 points)
    const hoursLeft = (new Date(donation.expiresAt) - new Date()) / (1000 * 60 * 60);
    if (hoursLeft < 24) {
      score += 10;
      reasons.push('Urgent pickup needed');
    }
    
    matches.push({
      donationId: donation.id,
      recipientId: recipient.id,
      recipientName: recipient.name,
      score: Math.round(score),
      reasons,
    });
  }
  
  return matches.sort((a, b) => b.score - a.score);
}
