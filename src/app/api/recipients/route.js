import { NextResponse } from 'next/server';
import { getRecipients, addRecipient } from '@/lib/services/storage';

export async function GET() {
  try {
    const recipients = await getRecipients();
    return NextResponse.json({ recipients });
  } catch (error) {
    console.error('Get recipients error:', error);
    return NextResponse.json(
      { error: 'Failed to get recipients' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const recipient = await request.json();
    
    if (!recipient.name || !recipient.type) {
      return NextResponse.json(
        { error: 'Name and type required' },
        { status: 400 }
      );
    }
    
    const saved = await addRecipient(recipient);
    return NextResponse.json({ success: true, recipient: saved });
  } catch (error) {
    console.error('Add recipient error:', error);
    return NextResponse.json(
      { error: 'Failed to add recipient' },
      { status: 500 }
    );
  }
}
