# PranaPath

**Stop arriving drained. Arrive fresh.**

PranaPath is the first mood & energy-aware route optimizer for urban commuters, built for the Google Prompt-War 2026. Standard maps optimize only for speed, but commuters arrive drained and stressed because routes ignore personal energy, road roughness, honking density, and green cover. PranaPath introduces a human-centric micro-solution: you provide your current vibe, and our AI suggests the lowest-energy-drain route with a "Vibe Score".

## Tech Stack
- React + Vite (Next.js App Router equivalent structure)
- Tailwind CSS + Lucide Icons
- Gemini 2.0 Flash API (via `@google/genai`)
- Framer Motion

## How to run locally

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables:
   Create a `.env` file in the root directory and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000` in your browser.

## One-click Vercel Deploy

1. Push your code to a GitHub repository.
2. Go to Vercel and click "Add New Project".
3. Import your repository.
4. Add the `GEMINI_API_KEY` environment variable in the Vercel dashboard.
5. Click "Deploy".

## Screenshot Guide for Prompt-War Submission

1. **Hero & Input**: Capture the top section showing the tagline, the live clock, and the 6 vibe selector cards.
2. **Demo Mode**: Show the quick-select buttons for Bengaluru routes.
3. **Results**: Capture the animated Vibe Score circle, the empathetic reasoning, and the side-by-side comparison.
4. **Map Visualization**: Take a screenshot of the stylized SVG map showing the green (calm) vs red (stressful) routes.
