<div align="center">

![CareerOS Banner](career-os/.github/banner.png)

# 🚀 CareerOS for Bharat

### AI-Powered NSQF Career Navigation Platform

**Empowering India's vocational learners with intelligent career pathways from education to employment**

[![Next.js](https://img.shields.io/badge/Next.js-16.1-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-412991?style=for-the-badge&logo=openai)](https://openai.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

[🎯 Live Demo](#) • [📖 Documentation](#documentation) • [🤝 Contributing](#contributing) • [📧 Contact](#contact)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Visual Showcase](#-visual-showcase)
- [Key Features](#-key-features)
- [Project Architecture](#-project-architecture)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Core Modules](#-core-modules)
- [API Documentation](#-api-documentation)
- [Development Workflow](#-development-workflow)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [Roadmap](#-roadmap)
- [License](#-license)

---

## 🎯 Overview

**CareerOS** is a hackathon-winning MVP designed to revolutionize vocational education in India by providing AI-driven career navigation aligned with the **National Skills Qualification Framework (NSQF)**. 

<div align="center">

### 💡 The Problem

</div>

<table>
<tr>
<td width="25%" align="center">
<h3>60M+</h3>
<p>Vocational learners struggling with career navigation</p>
</td>
<td width="25%" align="center">
<h3>L2-L6</h3>
<p>NSQF levels lacking personalized guidance</p>
</td>
<td width="25%" align="center">
<h3>Tier 2/3</h3>
<p>Cities with limited career counseling access</p>
</td>
<td width="25%" align="center">
<h3>Skills Gap</h3>
<p>Disconnect between education and employment</p>
</td>
</tr>
</table>

<div align="center">

### ✨ Our Solution

</div>

CareerOS uses advanced AI to:

<div align="center">

| 🎓 Personalized Pathways | 📊 Visual Progress | 🔍 Smart Matching | 📱 Mobile-First | 🧠 AI Coaching |
|:---:|:---:|:---:|:---:|:---:|
| Map NSQF L2-L6 journeys | Interactive roadmaps | Jobs & apprenticeships | Next billion users | Intelligent insights |

</div>

---

## 🎨 Visual Showcase

<div align="center">

### 🌟 Feature Highlights

![Feature Showcase](career-os/.github/features.png)

*Experience AI-powered career mapping, interactive roadmaps, comprehensive analytics, and intelligent job matching*

---

### 📱 Interactive Roadmap Preview

![Roadmap Preview](career-os/.github/roadmap.png)

*Track your career progression from L2 to L6 with our beautiful, intuitive interface*

</div>

---

## ✨ Key Features

<table>
<tr>
<td width="50%">

### 🤖 AI Career Mapping
- **Intelligent Profile Analysis** - Converts raw learner profiles into structured NSQF pathways
- **LangChain Integration** - Multi-agent system for career planning
- **GPT-4o Powered** - Advanced NLP for personalized recommendations
- **Adaptive Learning** - Pathways evolve with your progress

</td>
<td width="50%">

### 🗺️ Interactive Career Roadmap
- **Visual Navigation** - React Flow-based interactive graphs (L2→L6)
- **Checkpoint System** - Track milestones and certifications
- **Dynamic Updates** - Real-time adjustments based on market trends
- **Skill Dependencies** - Clear progression requirements

</td>
</tr>
<tr>
<td width="50%">

### 📊 Comprehensive Dashboard
- **Skill Analytics** - Visualize gaps, strengths, and market demand
- **Progress Tracking** - Monitor your learning journey
- **AI Insights** - Personalized recommendations for next steps
- **Application Tracker** - Manage job applications in one place

</td>
<td width="50%">

### 🎯 Opportunity Matching
- **Job Listings** - Curated opportunities aligned with NSQF levels
- **Apprenticeships** - Connect with industry partners
- **Course Recommendations** - Upskilling paths based on goals
- **Location-Based** - Find opportunities near you

</td>
</tr>
<tr>
<td width="50%">

### 🔐 GitHub Profile Analysis
- **Developer Portfolio** - Analyze GitHub activity for tech careers
- **Skill Extraction** - Identify technical competencies from repos
- **Growth Tracking** - Visualize your coding journey
- **AI-Powered Insights** - Get recommendations based on contributions

</td>
<td width="50%">

### 📱 Mobile-First Design
- **PWA Ready** - Installable progressive web app
- **Offline Support** - Core features work without internet
- **Responsive UI** - Optimized for all screen sizes
- **Low Bandwidth** - Efficient data usage for rural connectivity

</td>
</tr>
</table>

<div align="center">

### 🌐 Coming Soon: Multi-Language Support
**Hindi** • **Tamil** • **Telugu** • **Bengali** • **Marathi** • **Gujarati**

</div>

---

## 🏗️ Project Architecture

<div align="center">

![Tech Stack](career-os/.github/tech-stack.png)

*Modern, scalable architecture powered by cutting-edge technologies*

</div>

```mermaid
graph TB
    A[👤 User Interface] --> B[⚡ Next.js App Router]
    B --> C[🔌 API Routes]
    C --> D[🤖 AI Agent System]
    C --> E[💾 Database Layer]
    
    D --> F[🧠 OpenAI GPT-4o]
    D --> G[🔗 LangChain Agents]
    
    E --> H[🗄️ Supabase PostgreSQL]
    E --> I[📊 Vercel Postgres]
    
    B --> J[⚛️ React Components]
    J --> K[🎨 shadcn/ui]
    J --> L[📈 React Flow]
    J --> M[📊 Recharts]
    
    style A fill:#667eea,stroke:#764ba2,stroke-width:3px,color:#fff
    style D fill:#f093fb,stroke:#f5576c,stroke-width:3px,color:#fff
    style E fill:#4facfe,stroke:#00f2fe,stroke-width:3px,color:#fff
    style B fill:#43e97b,stroke:#38f9d7,stroke-width:3px,color:#fff
```

### 🔧 System Components

<div align="center">

| Layer | Technologies | Purpose |
|:------|:------------|:--------|
| **🎨 Frontend** | Next.js 16, React 19, TypeScript | Server-side rendering & client interactivity |
| **🤖 AI Processing** | OpenAI GPT-4o, LangChain | Natural language understanding & agent orchestration |
| **💾 Data** | Supabase, Vercel Postgres, JSONB | User data, profiles & analytics |
| **📊 Visualization** | React Flow, Recharts, Framer Motion | Pathway graphs, charts & animations |

</div>

---

## 🛠️ Tech Stack

<div align="center">

### Frontend Technologies

</div>

| Technology | Purpose | Version | Badge |
|:-----------|:--------|:--------|:------|
| **Next.js** | React framework with SSR | 16.1.1 | ![Next.js](https://img.shields.io/badge/Next.js-16.1-black?logo=next.js) |
| **React** | UI library | 19.2.3 | ![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react) |
| **TypeScript** | Type safety | 5.x | ![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript) |
| **Tailwind CSS** | Styling framework | 4.x | ![Tailwind](https://img.shields.io/badge/Tailwind-4.0-38B2AC?logo=tailwind-css) |
| **shadcn/ui** | Component library | Latest | ![shadcn](https://img.shields.io/badge/shadcn/ui-Latest-000000) |
| **Framer Motion** | Animations | 12.23.26 | ![Framer](https://img.shields.io/badge/Framer-12.23-0055FF?logo=framer) |

<div align="center">

### AI & Backend Technologies

</div>

| Technology | Purpose | Version | Badge |
|:-----------|:--------|:--------|:------|
| **OpenAI API** | GPT-4o integration | 6.15.0 | ![OpenAI](https://img.shields.io/badge/OpenAI-6.15-412991?logo=openai) |
| **LangChain** | Agent orchestration | 1.2.3 | ![LangChain](https://img.shields.io/badge/LangChain-1.2-1C3C3C) |
| **Vercel AI SDK** | Streaming responses | 6.0.6 | ![Vercel AI](https://img.shields.io/badge/Vercel_AI-6.0-000000) |
| **Zod** | Schema validation | 4.3.4 | ![Zod](https://img.shields.io/badge/Zod-4.3-3E67B1) |

<div align="center">

### Data & Visualization

</div>

| Technology | Purpose | Version | Badge |
|:-----------|:--------|:--------|:------|
| **Supabase** | PostgreSQL database | 2.89.0 | ![Supabase](https://img.shields.io/badge/Supabase-2.89-3ECF8E?logo=supabase) |
| **React Flow** | Pathway visualization | 11.11.4 | ![React Flow](https://img.shields.io/badge/React_Flow-11.11-FF0072) |
| **Recharts** | Analytics charts | 3.6.0 | ![Recharts](https://img.shields.io/badge/Recharts-3.6-8884D8) |
| **Firebase** | Additional services | 12.7.0 | ![Firebase](https://img.shields.io/badge/Firebase-12.7-FFCA28?logo=firebase) |

---

## 🚀 Getting Started

### 📋 Prerequisites

<div align="center">

| Requirement | Version | Download |
|:------------|:--------|:---------|
| **Node.js** | 20.x or higher | [Download](https://nodejs.org/) |
| **npm/yarn/pnpm** | Latest | Included with Node.js |
| **Git** | Latest | [Download](https://git-scm.com/) |
| **OpenAI API Key** | - | [Get Key](https://platform.openai.com/) |
| **Supabase Account** | - | [Sign Up](https://supabase.com/) |

</div>

### 📦 Installation

```bash
# 1️⃣ Clone the repository
git clone https://github.com/Dakshin10/CareerOS.git
cd CareerOS

# 2️⃣ Install dependencies for CareerOS
cd career-os
npm install

# 3️⃣ Install dependencies for GitHub Analyzer
cd ../github-analyzer
npm install
```

### ⚙️ Environment Setup

<details>
<summary><b>📝 CareerOS Environment Variables (.env.local)</b></summary>

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key

# Google Gemini (Optional)
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key

# Database
POSTGRES_URL=your_postgres_connection_string

# NextAuth
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000

# Firebase (Optional)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
```

</details>

<details>
<summary><b>📝 GitHub Analyzer Environment Variables (.env.local)</b></summary>

```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key

# Database
POSTGRES_URL=your_postgres_connection_string

# NextAuth
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
```

</details>

### 🏃 Running Locally

<table>
<tr>
<td width="50%">

#### CareerOS Module
```bash
cd career-os
npm run dev
```
🌐 Visit [http://localhost:3000](http://localhost:3000)

</td>
<td width="50%">

#### GitHub Analyzer Module
```bash
cd github-analyzer
npm run dev
```
🌐 Visit [http://localhost:3000](http://localhost:3000)

</td>
</tr>
</table>

### 🏗️ Building for Production

```bash
# Build the application
npm run build

# Start production server
npm run start
```

---

## 📁 Project Structure

<details open>
<summary><b>🎯 CareerOS Module</b></summary>

```
career-os/
├── 📱 app/
│   ├── 🔌 api/                    # API Routes
│   │   ├── 🤖 agent/             # AI Agent endpoints
│   │   ├── 🎯 career/            # Career pathway APIs
│   │   ├── 💻 github/            # GitHub integration
│   │   ├── 💼 jobs/              # Job matching
│   │   └── 📄 resume/            # Resume parsing
│   ├── 🔐 auth/                  # Authentication pages
│   ├── 📊 dashboard/             # Main dashboard
│   ├── 💻 github/                # GitHub profile viewer
│   ├── 📚 learning/              # Learning modules
│   ├── 🧠 memory/                # AI memory system
│   ├── 👋 onboarding/            # User onboarding
│   ├── 🎯 opportunities/         # Job listings
│   ├── 🗺️ pathway/               # Career roadmap
│   ├── 💼 portfolio/             # Skill portfolio
│   ├── 👤 profile/               # User profile
│   ├── 📄 resume/                # Resume builder
│   └── ⚙️ settings/              # User settings
├── ⚛️ components/
│   ├── 🔐 auth/                  # Auth components
│   ├── 📊 dashboard/             # Dashboard widgets
│   ├── 💻 github/                # GitHub components
│   ├── 📚 learning/              # Learning UI
│   ├── 🧠 memory/                # Memory cards
│   ├── 👋 onboarding/            # Onboarding flow
│   ├── 🎯 opportunities/         # Job cards
│   ├── 💼 portfolio/             # Portfolio components
│   ├── 👤 profile/               # Profile forms
│   ├── 🔄 providers/             # Context providers
│   ├── 🗺️ roadmap/               # Roadmap visualization
│   └── 🎨 ui/                    # shadcn/ui components
├── 📚 lib/
│   ├── 🤖 ai/                    # AI utilities
│   ├── 💾 db/                    # Database helpers
│   └── 🛠️ utils/                 # Utility functions
├── 📝 types/                     # TypeScript definitions
└── 🌐 public/                    # Static assets
```

</details>

<details>
<summary><b>💻 GitHub Analyzer Module</b></summary>

```
github-analyzer/
├── 📱 app/
│   ├── 🔌 api/                   # API Routes
│   │   ├── 🤖 agent/            # AI analysis agent
│   │   ├── 🔍 analyze/          # Repository analysis
│   │   └── 💻 github/           # GitHub API proxy
│   ├── 🤖 agent/                # Agent interface
│   ├── 👤 githubprofile/        # Profile viewer
│   ├── 🔐 login/                # Authentication
│   └── 📦 repo/                 # Repository details
├── ⚛️ components/               # React components
├── 📚 lib/                      # Utilities
└── 🔧 scripts/                  # Helper scripts
```

</details>

---

## 🎨 Core Modules

<div align="center">

### 🔥 Powerful Features Under the Hood

</div>

<table>
<tr>
<td width="33%">

### 1️⃣ AI Career Agent
**📍 Location**: `career-os/app/api/agent/`

🎯 **Capabilities**:
- Analyzes user profiles & skills
- Generates personalized NSQF pathways
- Provides career recommendations
- Adapts to user progress

🔑 **Key Files**:
- `route.ts` - Main agent endpoint
- `lib/ai/career-agent.ts` - Agent logic

</td>
<td width="33%">

### 2️⃣ Interactive Roadmap
**📍 Location**: `career-os/components/roadmap/`

🎯 **Capabilities**:
- Node-based progression (L2→L6)
- Interactive checkpoints
- Skill dependencies
- Progress tracking

🔑 **Key Components**:
- `RoadmapView.tsx`
- `CustomNode.tsx`
- `PathwayFilters.tsx`

</td>
<td width="33%">

### 3️⃣ Dashboard Analytics
**📍 Location**: `career-os/components/dashboard/`

🎯 **Capabilities**:
- Skill status visualization
- Progress metrics
- AI-powered insights
- Application tracking

🔑 **Key Components**:
- `HomeDashboard.tsx`
- `InsightsDashboard.tsx`
- `DashboardSkillStatus.tsx`

</td>
</tr>
<tr>
<td width="33%">

### 4️⃣ GitHub Integration
**📍 Location**: `career-os/app/github/`

🎯 **Capabilities**:
- GitHub profile analysis
- Repository skill extraction
- Contribution tracking
- AI-powered code insights

</td>
<td width="33%">

### 5️⃣ Learning System
**📍 Location**: `career-os/app/learning/`

🎯 **Capabilities**:
- NSQF-aligned courses
- Interactive quizzes
- Progress tracking
- Certification paths

</td>
<td width="33%">

### 6️⃣ Opportunity Matching
**📍 Location**: `career-os/app/opportunities/`

🎯 **Capabilities**:
- NSQF level filtering
- Location-based search
- Skill matching algorithm
- Application tracking

</td>
</tr>
</table>

---

## 🔌 API Documentation

<div align="center">

### 🚀 RESTful API Endpoints

</div>

<details>
<summary><b>🤖 Career Agent API</b></summary>

```typescript
POST /api/agent
Content-Type: application/json

Request Body:
{
  "message": "I want to become a software developer",
  "profile": {
    "education": "Class 12",
    "skills": ["HTML", "CSS"],
    "interests": ["coding", "technology"]
  }
}

Response:
{
  "pathway": [
    {
      "level": "L4",
      "title": "Junior Developer",
      "duration": "6 months",
      "skills": ["JavaScript", "React"]
    }
  ],
  "recommendations": ["Learn JavaScript fundamentals", "Build projects"],
  "nextSteps": ["Enroll in React course", "Create GitHub portfolio"]
}
```

</details>

<details>
<summary><b>💻 GitHub Analysis API</b></summary>

```typescript
POST /api/github/analyze
Content-Type: application/json

Request Body:
{
  "username": "github_username"
}

Response:
{
  "profile": {
    "name": "John Doe",
    "followers": 150,
    "repositories": 42
  },
  "skills": ["JavaScript", "Python", "React"],
  "repositories": [...],
  "insights": ["Strong in frontend development", "Active contributor"]
}
```

</details>

<details>
<summary><b>🎯 Job Matching API</b></summary>

```typescript
GET /api/jobs?level=L4&location=Mumbai&skills=javascript

Response:
{
  "jobs": [
    {
      "id": "1",
      "title": "Junior Developer",
      "company": "Tech Corp",
      "location": "Mumbai",
      "nsqfLevel": "L4",
      "skills": ["JavaScript", "React"]
    }
  ],
  "total": 42,
  "page": 1,
  "perPage": 10
}
```

</details>

---

## 💻 Development Workflow

<div align="center">

### 🛠️ Best Practices & Guidelines

</div>

<table>
<tr>
<td width="33%">

### 📝 Code Style
- ✅ **ESLint** for linting
- ✅ **TypeScript** for type safety
- ✅ **Prettier** for formatting
- ✅ **Conventional Commits**

</td>
<td width="33%">

### 🧪 Testing
```bash
# Run linter
npm run lint

# Type checking
npm run type-check

# Build test
npm run build
```

</td>
<td width="33%">

### 🔄 Git Workflow
1. Create feature branch
2. Make changes & commit
3. Push to branch
4. Create Pull Request
5. Code review
6. Merge to main

</td>
</tr>
</table>

### 📌 Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Description | Example |
|:-------|:------------|:--------|
| `feat:` | New feature | `feat: add user dashboard` |
| `fix:` | Bug fix | `fix: resolve login issue` |
| `docs:` | Documentation | `docs: update README` |
| `style:` | Formatting | `style: format code` |
| `refactor:` | Code restructuring | `refactor: optimize API calls` |
| `test:` | Testing | `test: add unit tests` |
| `chore:` | Maintenance | `chore: update dependencies` |

---

## 🚢 Deployment

<div align="center">

### ☁️ Deployment Options

</div>

<table>
<tr>
<td width="50%">

### 🔷 Vercel (Recommended)

**Step 1: Connect Repository**
- Import project to Vercel
- Connect GitHub repository

**Step 2: Configure Environment**
- Add all `.env.local` variables
- Configure build settings

**Step 3: Deploy**
```bash
vercel --prod
```

✅ **Benefits**:
- Automatic deployments
- Edge network
- Serverless functions
- Zero configuration

</td>
<td width="50%">

### 🐳 Docker (Alternative)

**Dockerfile**:
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

**Deploy**:
```bash
docker build -t careeros .
docker run -p 3000:3000 careeros
```

✅ **Benefits**:
- Containerized deployment
- Platform independent
- Easy scaling
- Consistent environments

</td>
</tr>
</table>

---

## 🤝 Contributing

<div align="center">

### 💪 Join Our Mission to Transform Vocational Education!

We welcome contributions from developers, designers, educators, and career counselors.

</div>

<table>
<tr>
<td width="20%" align="center">
<h3>🐛</h3>
<b>Report Bugs</b>
<p>Found an issue? Let us know!</p>
</td>
<td width="20%" align="center">
<h3>💡</h3>
<b>Suggest Features</b>
<p>Have ideas? We'd love to hear!</p>
</td>
<td width="20%" align="center">
<h3>📝</h3>
<b>Improve Docs</b>
<p>Help make docs better!</p>
</td>
<td width="20%" align="center">
<h3>🔧</h3>
<b>Submit PRs</b>
<p>Code contributions welcome!</p>
</td>
<td width="20%" align="center">
<h3>🌐</h3>
<b>Add Languages</b>
<p>Translate for accessibility!</p>
</td>
</tr>
</table>

### 🚀 Development Setup

```bash
# 1. Fork the repository
# 2. Clone your fork
git clone https://github.com/YOUR_USERNAME/CareerOS.git

# 3. Create a feature branch
git checkout -b feature/amazing-feature

# 4. Make your changes
# 5. Commit your changes
git commit -m 'feat: add amazing feature'

# 6. Push to your branch
git push origin feature/amazing-feature

# 7. Open a Pull Request
```

### 📜 Code of Conduct

- ✅ Be respectful and inclusive
- ✅ Follow coding standards
- ✅ Write clear commit messages
- ✅ Add tests for new features
- ✅ Update documentation
- ✅ Review others' code constructively

---

## 🗺️ Roadmap

<div align="center">

### 🎯 Our Journey to Transform Career Navigation

</div>

<table>
<tr>
<td width="25%">

### Phase 1: MVP ✅
**Status**: Completed

- [x] AI career pathway generation
- [x] Interactive roadmap visualization
- [x] Basic dashboard
- [x] GitHub integration
- [x] Job matching
- [x] User authentication
- [x] Profile management

</td>
<td width="25%">

### Phase 2: Enhancement 🚧
**Status**: In Progress

- [ ] NCVET API integration
- [ ] Vernacular languages (Hindi, Tamil, Telugu)
- [ ] Advanced analytics
- [ ] Mobile app (React Native)
- [ ] Offline-first architecture
- [ ] Push notifications
- [ ] Dark mode

</td>
<td width="25%">

### Phase 3: Scale 📅
**Status**: Planned Q2 2026

- [ ] WhatsApp bot integration
- [ ] SMS-based access
- [ ] ITI/Polytechnic partnerships
- [ ] Employer dashboard
- [ ] Certification verification
- [ ] Video tutorials
- [ ] Live mentorship

</td>
<td width="25%">

### Phase 4: Ecosystem 🔮
**Status**: Planned Q4 2026

- [ ] Mentor matching platform
- [ ] Peer learning communities
- [ ] Skill assessment tests
- [ ] Virtual internships
- [ ] Career counseling marketplace
- [ ] Industry partnerships
- [ ] Government integration

</td>
</tr>
</table>

---

## 📊 Project Stats

<div align="center">

<table>
<tr>
<td align="center">
<h2>15,000+</h2>
<p>Lines of Code</p>
</td>
<td align="center">
<h2>78+</h2>
<p>Components</p>
</td>
<td align="center">
<h2>14+</h2>
<p>API Endpoints</p>
</td>
<td align="center">
<h2>L2-L6</h2>
<p>NSQF Levels</p>
</td>
<td align="center">
<h2>60M+</h2>
<p>Target Users</p>
</td>
</tr>
</table>

![Visitors](https://visitor-badge.laobi.icu/badge?page_id=Dakshin10.CareerOS)
[![GitHub stars](https://img.shields.io/github/stars/Dakshin10/CareerOS?style=social)](https://github.com/Dakshin10/CareerOS/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/Dakshin10/CareerOS?style=social)](https://github.com/Dakshin10/CareerOS/network/members)
[![GitHub issues](https://img.shields.io/github/issues/Dakshin10/CareerOS)](https://github.com/Dakshin10/CareerOS/issues)
[![GitHub pull requests](https://img.shields.io/github/issues-pr/Dakshin10/CareerOS)](https://github.com/Dakshin10/CareerOS/pulls)

</div>

---

## 🏆 Achievements

<div align="center">

| Achievement | Description |
|:------------|:------------|
| 🥇 **Hackathon Winner** | Won [Hackathon Name] with innovative NSQF solution |
| 🎯 **Impact** | Designed for 60M+ Indian vocational learners |
| 🚀 **Innovation** | First AI-powered NSQF-aligned career platform |
| 💡 **Recognition** | Featured in tech communities and education forums |

</div>

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2026 CareerOS

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

## 📧 Contact

<div align="center">

### 👨‍💻 Project Maintainer

**Dakshin**

[![GitHub](https://img.shields.io/badge/GitHub-@Dakshin10-181717?style=for-the-badge&logo=github)](https://github.com/Dakshin10)
[![Email](https://img.shields.io/badge/Email-Contact-D14836?style=for-the-badge&logo=gmail)](mailto:your-email@example.com)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=for-the-badge&logo=linkedin)](https://linkedin.com/in/yourprofile)

**Project Link**: [https://github.com/Dakshin10/CareerOS](https://github.com/Dakshin10/CareerOS)

</div>

---

## 🙏 Acknowledgments

<div align="center">

We're grateful to these amazing technologies and organizations:

<table>
<tr>
<td align="center" width="20%">
<img src="https://img.shields.io/badge/NSQF-Framework-FF6B6B?style=for-the-badge" alt="NSQF"/>
<br/>
<b>NSQF Framework</b>
<br/>
National Skills Qualification Framework
</td>
<td align="center" width="20%">
<img src="https://img.shields.io/badge/OpenAI-GPT--4o-412991?style=for-the-badge&logo=openai" alt="OpenAI"/>
<br/>
<b>OpenAI</b>
<br/>
GPT-4o API
</td>
<td align="center" width="20%">
<img src="https://img.shields.io/badge/Vercel-Hosting-000000?style=for-the-badge&logo=vercel" alt="Vercel"/>
<br/>
<b>Vercel</b>
<br/>
Hosting & Deployment
</td>
<td align="center" width="20%">
<img src="https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase" alt="Supabase"/>
<br/>
<b>Supabase</b>
<br/>
Database Infrastructure
</td>
<td align="center" width="20%">
<img src="https://img.shields.io/badge/shadcn/ui-Components-000000?style=for-the-badge" alt="shadcn"/>
<br/>
<b>shadcn/ui</b>
<br/>
Component Library
</td>
</tr>
</table>

</div>

---

<div align="center">

## 🌟 Star this repository if you find it helpful!

### Made with ❤️ for Bharat's Future Workforce

<img src="https://raw.githubusercontent.com/Platane/snk/output/github-contribution-grid-snake.svg" alt="Snake animation" />

---

### 🚀 Ready to Transform Careers? [Get Started Now!](#-getting-started)

**CareerOS** • Empowering 60M+ Learners • AI-Powered • NSQF-Aligned • Mobile-First

</div>
