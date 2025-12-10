# 🛡️ Self-Healing Code Agent

An automated code review, quality scoring, and auto-fix system powered by **CodeRabbit**, **Kestra**, **Cline CLI**, and deployed on **Vercel**.

![Dashboard Preview](https://img.shields.io/badge/Status-Active-brightgreen)
![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black)
![CodeRabbit](https://img.shields.io/badge/Code%20Review-CodeRabbit-orange)
![Kestra](https://img.shields.io/badge/Orchestration-Kestra-purple)

## 🎯 Features

- **📊 Code Health Dashboard** - Real-time visualization of code quality metrics
- **🔍 Review Quality Scorer** - Scores and grades code reviews
- **🤖 Automatic Fix** - AI-powered automatic vulnerability and code quality fixes
- **🧠 Learning Feedback Loop** - System learns from fix outcomes to improve over time
- **🔗 Full Integration** - CodeRabbit → Kestra → Cline CLI → GitHub

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           SELF-HEALING CODE AGENT                               │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │   GitHub     │───▶│  CodeRabbit  │───▶│    Kestra    │───▶│  Cline CLI   │  │
│  │   Webhook    │    │   Review     │    │  Orchestrator│    │  Auto-Fix    │  │
│  └──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘  │
│         │                   │                   │                   │          │
│         └───────────────────┴───────────────────┴───────────────────┘          │
│                                     │                                          │
│                         ┌───────────▼───────────┐                              │
│                         │   Code Health Dashboard│                              │
│                         │      (Vercel)          │                              │
│                         └───────────────────────┘                              │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose (for Kestra)
- GitHub account
- CodeRabbit account

### 1. Clone the Repository

```bash
git clone https://github.com/Mohamedkaseem/self-healing-agent.git
cd self-healing-agent
```

### 2. Setup Dashboard

```bash
cd dashboard
npm install
cp .env.example .env.local
# Edit .env.local with your API keys
npm run dev
```

### 3. Setup Kestra

```bash
cd kestra
docker-compose up -d
# Access Kestra UI at http://localhost:8080
```

### 4. Configure CodeRabbit

1. Go to [coderabbit.ai](https://coderabbit.ai)
2. Connect your GitHub repository
3. The `.coderabbit.yaml` is already configured in this repo

### 5. Deploy to Vercel

```bash
cd dashboard
npx vercel
```

## 📁 Project Structure

```
self-healing-agent/
├── dashboard/                    # Next.js dashboard (Vercel)
│   ├── app/
│   │   ├── page.tsx             # Main dashboard
│   │   ├── components/          # React components
│   │   └── api/                 # API routes
│   ├── lib/                     # Utilities & types
│   └── vercel.json
├── kestra/                       # Kestra workflow definitions
│   ├── flows/
│   │   ├── auto-fix-workflow.yml
│   │   └── health-summary.yml
│   └── docker-compose.yml
├── cline-scripts/                # Cline CLI automation scripts
│   ├── fix-vulnerability.js
│   └── batch-fix.js
├── .coderabbit.yaml             # CodeRabbit configuration
└── README.md
```

## 🔧 Configuration

### Environment Variables

| Variable | Description |
|----------|-------------|
| `KESTRA_API_URL` | Kestra API endpoint |
| `KESTRA_API_KEY` | Kestra authentication key |
| `CODERABBIT_API_KEY` | CodeRabbit API key |
| `GITHUB_TOKEN` | GitHub personal access token |
| `OPENAI_API_KEY` | OpenAI API key for AI analysis |

### CodeRabbit Configuration

The `.coderabbit.yaml` file configures:
- Auto-review on all PRs to `main`, `master`, `develop`
- Security-focused review instructions
- Path-specific review rules
- Webhook integration with the dashboard

### Kestra Workflows

- **auto-fix-workflow.yml** - Triggered when critical issues detected
- **health-summary.yml** - Daily code health analysis

## 🔄 Workflow

1. **Developer pushes code** → GitHub PR created
2. **CodeRabbit reviews** → Detects vulnerabilities, code quality issues
3. **Webhook to Dashboard** → Stores metrics, triggers Kestra if critical
4. **Kestra AI Agent** → Summarizes issues, decides what to auto-fix
5. **Cline CLI** → Applies fixes autonomously
6. **CodeRabbit reviews fix** → Validates the automated changes
7. **Dashboard updates** → Shows fix status, updates learning loop

## 📊 Dashboard Features

### Code Health Metrics
- Overall code health score
- Security score
- Maintainability index
- Test coverage
- Technical debt estimation

### Review Quality Scoring
- Thoroughness
- Accuracy
- Actionability
- Timeliness
- Overall grade (A-F)

### Feedback Learning Loop
- Tracks success rate by issue type
- Auto-enables fixing when success rate ≥80%
- Disables auto-fix on regressions

## 🛠️ Cline CLI Scripts

### Fix Single Vulnerability

```bash
node cline-scripts/fix-vulnerability.js \
  --file src/api/users.js \
  --line 45 \
  --type sql_injection \
  --message "User input concatenated into SQL query"
```

### Batch Fix

```bash
node cline-scripts/batch-fix.js --issues '[
  {"type":"sql_injection","file":"api.js","line":10,"severity":"critical","message":"SQL injection"}
]'
```

## 🔒 Security

- All secrets stored in environment variables
- Webhook signatures validated
- Auto-fix only for verified safe patterns
- Human review required for complex fixes

## 📜 License

MIT

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a PR (CodeRabbit will auto-review!)

---

**Built with ❤️ using CodeRabbit, Kestra, Cline CLI, and Vercel**
