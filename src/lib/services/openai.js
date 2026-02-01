import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function optimizeMatching(donations, recipients) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are a food rescue logistics optimizer. Match food donations with recipients based on:
- Distance/location
- Food type and dietary restrictions
- Quantity needed vs available
- Time sensitivity (expiration)
- Recipient capacity

Return JSON:
{
  "matches": [
    {
      "donationId": "id",
      "recipientId": "id",
      "score": 0.95,
      "reasoning": "Why this is a good match",
      "logistics": {
        "estimatedPickupTime": "time",
        "priority": "high/medium/low"
      }
    }
  ],
  "unmatched": {
    "donations": ["ids of unmatched donations"],
    "recipients": ["ids of unmatched recipients"]
  },
  "suggestions": ["suggestions for improving matches"]
}`,
      },
      {
        role: 'user',
        content: `Match these donations with recipients:\n\nDonations:\n${JSON.stringify(donations, null, 2)}\n\nRecipients:\n${JSON.stringify(recipients, null, 2)}`,
      },
    ],
    max_tokens: 2000,
    temperature: 0.3,
  });

  const content = response.choices[0].message.content;
  
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {
    console.error('Failed to parse matches:', e);
  }
  
  return null;
}

export async function analyzeFoodWaste(data) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'Analyze food rescue data and provide insights on waste reduction.',
      },
      {
        role: 'user',
        content: `Analyze this food rescue data:\n${JSON.stringify(data, null, 2)}`,
      },
    ],
    max_tokens: 600,
  });

  return response.choices[0].message.content;
}
