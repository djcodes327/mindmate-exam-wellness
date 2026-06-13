# Production-Ready Implementation Roadmap (Hackathon Timeline)

This roadmap outlines how to build the application efficiently during a 24-48 hour hackathon while maintaining production-level code quality.

## Phase 1: Setup & Scaffolding (Hours 1-4)
1. Initialize Next.js 15, Tailwind, and `shadcn/ui`.
2. Set up Firebase (Auth, Firestore, Hosting config).
3. Implement global layout, theme provider (Dark mode), and basic routing.
4. Build the Onboarding screens (collecting Exam Type, Date).

## Phase 2: Core User Journey (Hours 4-12)
1. Build the **Daily Check-in UI** (Mood Selector, Stress Slider).
2. Build the **AI Journal input UI**.
3. Create the `/api/analyze` route.
4. Integrate the **Gemini API** and test prompt engineering with Hinglish inputs.
5. Build the **AI Insights Card** to display the parsed JSON response.

## Phase 3: Dashboard & Analytics (Hours 12-18)
1. Write Firestore logic to save the daily entries.
2. Build the **Pattern Dashboard** using Recharts (7-day mood trend, trigger frequency).
3. Implement the logic to calculate and display the **Exam Wellness Score**.
4. Build the **Burnout Early Warning** UI alerts.

## Phase 4: Chat & Interventions (Hours 18-22)
1. Build the **AI Wellness Coach** chat UI.
2. Connect chat UI to `/api/chat` route (streaming response via Gemini).
3. Build 2-3 static intervention pages (e.g., Breathing Exercise, Grounding Technique) linked from the Insights Card.

## Phase 5: Polish & Deployment (Hours 22-24)
1. Final accessibility audit (Lighthouse).
2. Add micro-animations (Framer Motion).
3. Deploy to Vercel or Firebase Hosting.
4. Record Demo Video.

---

# Demo Script (Optimized for Hackathon Judges)

**[0:00 - 0:30] The Hook & Problem**
*Speaker:* "Every year, millions of Indian students prepare for exams like JEE, NEET, and UPSC. The academic pressure is visible, but the mental toll—isolation, burnout, and fear of failure—is hidden. Generic mood trackers ask 'How are you?' but they don't understand that a bad mock test score can trigger a panic attack. That's why we built ExamSaathi AI."

**[0:30 - 1:15] Core Feature Demo: The AI Journal**
*Speaker (showing the app):* "ExamSaathi is a 2-minute daily wellness companion. Let's look at Rahul, a JEE aspirant. Today, he logs his mood as 'Low' and stress as '8'. In the AI Journal, he types in Hinglish: *'Aaj mock test me marks nahi aaye, parents are disappointed.'* 
*Action:* Click Analyze.
*Speaker:* "Here is where the magic happens. We use Google Gemini to analyze this entry. It doesn't just record the data; it extracts the core emotion (Anxious), calculates Burnout Risk (Medium), and identifies specific triggers (Mock Test, Family Pressure)."

**[1:15 - 1:45] The Differentiator: Personalized Interventions**
*Speaker:* "Because Gemini detected high anxiety regarding a mock test, ExamSaathi immediately generates a personalized, empathetic insight, and proactively recommends a 2-minute cognitive reframing exercise to help Rahul detach his self-worth from that single score."

**[1:45 - 2:15] The Dashboard & Early Warning**
*Speaker (navigating to Dashboard):* "Over time, ExamSaathi builds a Pattern Dashboard. Traditional apps show a line graph of mood. ExamSaathi correlates mood with triggers. It highlights that Rahul's stress spikes every Sunday (mock test day). If the AI detects a consecutive decline in confidence and high stress, our Burnout Early Warning System alerts him to take a scheduled recovery day before he hits a wall."

**[2:15 - 2:45] Architecture & Conclusion**
*Speaker:* "Technically, this is built on Next.js 15, Tailwind, and Firebase, ensuring high performance and secure, private data handling. Our custom Gemini Prompt Architecture is specifically tuned for Indian cultural nuances and Hinglish. 
ExamSaathi doesn't just track mental health; it uses Generative AI to actively protect it, ensuring our brightest students don't burn out before they even reach the exam hall. Thank you."
