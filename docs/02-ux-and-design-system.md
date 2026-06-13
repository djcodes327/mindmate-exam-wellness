# User Flows

## Primary Flow: Daily 2-Minute Wellness Check-in
1. **Push Notification:** User receives a customized daily reminder (e.g., "Take a 2-min breather, Rahul").
2. **Screen 1 (Daily Check-in):** User taps one of 5 mood emojis and adjusts the 1-10 stress slider.
3. **Screen 2 (AI Journal):** App presents a contextual prompt ("What's worrying you about the mock test today?"). User types or voice-types a short response in English/Hinglish.
4. **Processing State:** "ExamSaathi is analyzing your entry..." (Gemini API processing).
5. **Screen 3 (AI Insights Card):** Displays extracted emotion, triggers, and a personalized empathetic insight.
6. **Action Prompt:** If high stress is detected, "Would you like a quick 2-minute breathing exercise?"
7. **Screen 5 (Intervention) OR Exit:** User completes the exercise or closes the app, feeling heard and grounded.

---

# Detailed Screen Specifications & Wireframes

## Screen 1: Daily Check-in
- **Layout:** Vertical stack. Centered, large interactive elements.
- **Header:** "Hey [Name], how's the prep going today?"
- **Component - Mood Selector:** Horizontal row of 5 large circular emoji buttons with subtle hover/active states.
- **Component - Stress Slider:** Custom styled range input (1-10) transitioning from green (low) to deep red (high).
- **CTA:** "Next" button (primary).

## Screen 2: AI Journal
- **Layout:** Focus-mode text entry.
- **Component - Dynamic Prompt:** Text block displaying a question based on yesterday's data.
- **Component - Text Area:** Large, auto-expanding text box. Placeholder: "Likh do jo bhi man mein hai... (Write whatever is on your mind...)".
- **CTA:** "Analyze & Submit" (primary with micro-animation on click).

## Screen 3: AI Insights Card
- **Layout:** Card-based dashboard. Glassmorphism styling.
- **Component - Primary Emotion:** Large typography with an associated icon (e.g., 🌧️ Overwhelmed).
- **Component - Metrics Row:** Badges showing Stress Level (High/Med/Low) and Burnout Risk.
- **Component - Triggers List:** Pill-shaped tags (e.g., `#MockTest`, `#FamilyPressure`).
- **Component - AI Insight:** A stylized quote block containing Gemini's personalized feedback.

## Screen 4: AI Wellness Coach
- **Layout:** Chat interface.
- **Component - Chat Bubbles:** Distinct styles for User (solid color) and AI (glassmorphism or subtle outline).
- **Component - Input Area:** Text field with send button. Suggested quick-reply chips above the input ("I feel stuck", "Help me focus").

## Screen 6 & 7: Dashboard & Score
- **Layout:** Scrollable analytical view.
- **Component - Wellness Score Hero:** Large circular gauge charting 0-100 score.
- **Component - Trend Charts:** Recharts LineChart for 7-day mood, BarChart for trigger frequencies.

---

# Design System

## 1. Color Palette (Premium & Calming)
- **Background (Dark Mode Default):** `#0F172A` (Slate 900) - Reduces eye strain for students studying at night.
- **Surface/Card:** `#1E293B` (Slate 800) with 50% opacity & backdrop-blur (Glassmorphism).
- **Primary (Brand):** `#8B5CF6` (Violet 500) - Represents wisdom, calmness, and intelligence.
- **Secondary (Accent):** `#10B981` (Emerald 500) - For positive indicators and success states.
- **Warning:** `#F59E0B` (Amber 500) - For medium stress/burnout risk.
- **Danger:** `#EF4444` (Red 500) - For high stress/burnout alerts.

## 2. Typography
- **Primary Font:** `Inter` (Clean, highly legible for data and UI).
- **Secondary Font (Quotes/Insights):** `Outfit` (Modern, slightly rounded, friendly).
- **Hierarchy:**
  - H1: 2.5rem, Bold (Outfit)
  - H2: 1.5rem, SemiBold (Inter)
  - Body: 1rem, Regular (Inter), Line-height 1.6
  - Small/Badges: 0.875rem, Medium (Inter)

## 3. UI Aesthetics
- **Borders:** Generous border-radius (`rounded-2xl` for cards, `rounded-full` for buttons) to feel soft and approachable.
- **Shadows:** Soft, colored glows instead of harsh drop shadows (e.g., `box-shadow: 0 4px 20px rgba(139, 92, 246, 0.15)`).
- **Micro-animations:** 
  - Framer Motion used for page transitions.
  - Buttons scale down `0.95` on click.
  - Insights cards fade in and slide up `y: 20 -> 0`.
