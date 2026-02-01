import { NextResponse } from 'next/server';
import { optimizeMatching } from '@/lib/services/openai';
import { matchDonationToRecipients } from '@/lib/services/matching';
import { getDonations, getRecipients, saveMatch, getMatches, updateMatchStatus } from '@/lib/services/storage';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    
    const matches = await getMatches(status);
    return NextResponse.json({ matches });
  } catch (error) {
    console.error('Get matches error:', error);
    return NextResponse.json(
      { error: 'Failed to get matches' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    
    // If specific match provided, save it
    if (body.donationId && body.recipientId) {
      const match = await saveMatch(body);
      return NextResponse.json({ success: true, match });
    }
    
    // Otherwise, run matching algorithm
    const donations = await getDonations('available');
    const recipients = await getRecipients();
    
    if (donations.length === 0) {
      return NextResponse.json({
        matches: [],
        message: 'No available donations to match',
      });
    }
    
    if (recipients.length === 0) {
      return NextResponse.json({
        matches: [],
        message: 'No recipients registered',
      });
    }
    
    let matchResults;
    
    if (process.env.OPENAI_API_KEY) {
      // Use AI optimization
      matchResults = await optimizeMatching(donations, recipients);
    } else {
      // Use rule-based matching
      const allMatches = [];
      for (const donation of donations) {
        const matches = matchDonationToRecipients(donation, recipients);
        if (matches.length > 0) {
          allMatches.push(matches[0]); // Best match for each donation
        }
      }
      
      matchResults = {
        matches: allMatches.map(m => ({
          ...m,
          reasoning: m.reasons.join(', '),
          logistics: { priority: m.score > 70 ? 'high' : m.score > 50 ? 'medium' : 'low' },
        })),
        unmatched: {
          donations: donations.filter(d => !allMatches.find(m => m.donationId === d.id)).map(d => d.id),
          recipients: [],
        },
      };
    }
    
    return NextResponse.json({
      success: true,
      ...matchResults,
    });
  } catch (error) {
    console.error('Match error:', error);
    return NextResponse.json(
      { error: 'Failed to run matching', details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const { id, status } = await request.json();
    
    if (!id || !status) {
      return NextResponse.json(
        { error: 'ID and status required' },
        { status: 400 }
      );
    }
    
    const updated = await updateMatchStatus(id, status);
    return NextResponse.json({ success: true, match: updated });
  } catch (error) {
    console.error('Update match error:', error);
    return NextResponse.json(
      { error: 'Failed to update match' },
      { status: 500 }
    );
  }
}
