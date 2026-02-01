import { NextResponse } from 'next/server';
import { getDonations, addDonation, updateDonationStatus } from '@/lib/services/storage';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    
    const donations = await getDonations(status);
    return NextResponse.json({ donations });
  } catch (error) {
    console.error('Get donations error:', error);
    return NextResponse.json(
      { error: 'Failed to get donations' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const donation = await request.json();
    
    if (!donation.description || !donation.quantity) {
      return NextResponse.json(
        { error: 'Description and quantity required' },
        { status: 400 }
      );
    }
    
    const saved = await addDonation({
      ...donation,
      expiresAt: donation.expiresAt || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    });
    
    return NextResponse.json({ success: true, donation: saved });
  } catch (error) {
    console.error('Add donation error:', error);
    return NextResponse.json(
      { error: 'Failed to add donation' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const { id, status, matchedTo } = await request.json();
    
    if (!id || !status) {
      return NextResponse.json(
        { error: 'ID and status required' },
        { status: 400 }
      );
    }
    
    const updated = await updateDonationStatus(id, status, matchedTo);
    return NextResponse.json({ success: true, donation: updated });
  } catch (error) {
    console.error('Update donation error:', error);
    return NextResponse.json(
      { error: 'Failed to update donation' },
      { status: 500 }
    );
  }
}
