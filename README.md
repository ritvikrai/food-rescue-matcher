# Food Rescue Matcher

Connect food donors with recipients to reduce waste and fight hunger.

## Features

- 🍎 Register food donations
- 🏠 Register recipient organizations
- 🤝 AI-powered donor-recipient matching
- 📍 Location-based suggestions
- 📊 Impact statistics tracking

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **AI**: OpenAI GPT-4o-mini
- **Styling**: Tailwind CSS
- **Storage**: File-based JSON

## Getting Started

```bash
npm install
cp .env.example .env  # Add your OPENAI_API_KEY
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/donations` | Manage donations |
| GET/POST | `/api/recipients` | Manage recipients |
| POST | `/api/match` | Find optimal matches |
| GET | `/api/stats` | Get impact statistics |

## Demo Mode

Works without API key using rule-based matching.

## License

MIT
