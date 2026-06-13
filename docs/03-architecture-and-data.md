# Component Architecture

## Frontend (Next.js 15 App Router)
- **`/app/page.tsx`**: Landing page emphasizing value prop.
- **`/app/dashboard/page.tsx`**: Main authenticated view containing the Pattern Dashboard.
- **`/app/checkin/page.tsx`**: The daily mood and journal flow.
- **`/app/coach/page.tsx`**: Conversational AI chat interface.
- **`/components/ui/`**: Reusable shadcn components (Buttons, Cards, Sliders).
- **`/components/features/`**:
  - `JournalForm.tsx`
  - `InsightsCard.tsx`
  - `WellnessScoreGauge.tsx`
  - `BurnoutAlertCard.tsx`

## Backend / Logic
- **Firebase Auth:** Handles secure user login (Email/Google).
- **Firestore:** Real-time NoSQL database.
- **`/app/api/analyze/route.ts`**: Next.js Serverless function securely calling the Gemini API to analyze journal entries.
- **`/app/api/chat/route.ts`**: API route for the conversational AI coach, utilizing Gemini with conversation history.

---

# Firestore Schema

## Collection: `users`
- `uid` (string, PK)
- `name` (string)
- `examType` (string) - e.g., "JEE", "NEET"
- `examDate` (timestamp)
- `baselineStress` (number)
- `createdAt` (timestamp)

## Collection: `journal_entries` (Sub-collection under `users/{uid}`)
- `entryId` (string, PK)
- `timestamp` (timestamp)
- `moodRating` (number) - 1 to 5
- `stressRating` (number) - 1 to 10
- `rawText` (string) - The journal input
- `analysis` (map) - Populated by Gemini API
  - `primaryEmotion` (string)
  - `burnoutRisk` (string) - "Low", "Medium", "High"
  - `confidenceScore` (number)
  - `triggers` (array of strings)
  - `aiInsight` (string)

---

# API Design (Internal Next.js Routes)

## `POST /api/analyze`
**Request Body:**
```json
{
  "userId": "string",
  "moodRating": 3,
  "stressRating": 8,
  "journalText": "Aaj mock test me marks nahi aaye, I am scared."
}
```
**Response Body:**
```json
{
  "success": true,
  "analysis": {
    "primaryEmotion": "Anxious",
    "burnoutRisk": "High",
    "triggers": ["Mock Test", "Fear of Failure"],
    "aiInsight": "It's completely normal to feel scared after a tough mock test. Remember, a mock test identifies areas to improve, it doesn't predict your final rank."
  }
}
```

---

# Folder Structure
```text
mindmate-exam-wellness/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts
│   │   └── chat/route.ts
│   ├── (auth)/
│   │   ├── login/page.tsx
│   ├── dashboard/page.tsx
│   ├── checkin/page.tsx
│   ├── coach/page.tsx
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── charts/           # Recharts wrappers
│   └── features/         # App-specific components
├── lib/
│   ├── firebase.ts       # Firebase client config
│   ├── firebase-admin.ts # Admin SDK for API routes
│   └── gemini.ts         # Gemini API utility functions
├── types/                # TypeScript interfaces
├── docs/                 # Hackathon architecture documentation
├── .env.local
├── tailwind.config.ts
└── package.json
```
