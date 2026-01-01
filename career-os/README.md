# 🚀 CareerOS for Bharat

**AI-Driven NSQF Career Navigation Across Vocational Sectors**

CareerOS is a hackathon-winning MVP designed to guide India's vocational learners through the National Skills Qualification Framework (NSQF). It uses AI to generate personalized career pathways, connecting education to employment.

## 🌟 Key Features
- **AI Career Mapping**: Converts raw profiles into structured L2-L6 NSQF pathways.
- **Interactive Roadmap**: Visualizes the journey using React Flow.
- **Skill Dashboard**: Tracks progress and visualizes demand using Recharts.
- **Opportunity Matching**: Connects learners to relevant jobs/apprenticeships.
- **Mobile-First Design**: Optimized for the next billion users.

## 🛠️ Tech Stack
- **Frontend**: Next.js 14 (App Router), Tailwind CSS, shadcn/ui, Framer Motion
- **Architecture**: PWA-ready, Mobile First
- **AI & Logic**: OpenAI API (GPT-4o), LangChain, Zod Validation
- **Database**: Supabase (Postgres + JSONB)
- **Deployment**: Vercel

## 📂 Project Structure
```
/app
  /api          # Serverless API Routes (AI Agent, Jobs)
  /dashboard    # Analytics Views
  /pathway      # Roadmap Viz
  /profile      # Learner Form
  /opportunities # Job Listings
/components
  /onboarding   # Intro Animations
  /roadmap      # React Flow Graph
  /ui           # shadcn atomic components
/lib            # Utility functions & Supabase client
/types          # TS Interfaces
```

## 🚀 Getting Started

1. **Clone & Install**
   ```bash
   git clone https://github.com/yourusername/career-os.git
   cd career-os
   npm install
   ```

2. **Environment Setup**
   Create `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   OPENAI_API_KEY=...
   ```

3. **Run Locally**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000`

## 🔮 Future Roadmap
- Integration with NCVET API.
- Vernacular language support (Hindi, Tamil, etc.).
- WhatsApp Bot integration for low-bandwidth users.
