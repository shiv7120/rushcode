# MediCompare - Lucknow Community Medicine Price Finder

MediCompare is a crowdsourced platform designed to help residents of Lucknow find the most affordable medicine prices. By leveraging AI-powered receipt scanning and community contributions, users can compare real-time prices at verified pharmacies near BBD College and Faizabad Road.

## Key Features

- **AI Receipt Scanning**: Instantly extract medication details, dosages, and prices from pharmacy bills.
- **Real-Time Price Index**: Access a community-driven database of verified medicine prices.
- **Generic Alternatives**: Get AI-powered suggestions for cheaper therapeutic equivalents.
- **Price Alerts**: Receive notifications for price drops or better deals in your neighborhood.

## Getting Started

### Prerequisites

- A Firebase project with Authentication and Firestore enabled.
- A Google Generative AI (Gemini) API Key for receipt processing.

### Setup

1. **Environment Variables**: Create a `.env` file in the root directory and add your keys:
   ```env
   GOOGLE_GENAI_API_KEY=your_gemini_api_key
   ```
2. **Firebase Auth**: Enable Google and Email/Password sign-in providers in the Firebase Console.
3. **Security Rules**: Deploy the rules provided in `firestore.rules`.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database/Auth**: Firebase Firestore & Firebase Auth
- **AI**: Genkit with Google Gemini 2.0 Flash
- **Styling**: Tailwind CSS & ShadCN UI
