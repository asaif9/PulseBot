# ✦ PulseBot Dashboard

PulseBot is a high-performance AI-driven dashboard designed to monitor social trends and generate constructive, positive engagement. It features real-time Twitter data integration and supports both cloud-based (Claude) and local (Ollama) AI models.

## 🚀 Key Features

- **Real-Time Trends**: Fetches trending topics directly from X/Twitter with a 3-tier fallback system (v1.1 API -> v2 Search -> Built-in trends).
- **Multi-Auth Twitter Login**: Support for Bearer Tokens, API Keys, OAuth 1.0a, and Session Tokens.
- **Dual AI Providers**:
  - **Claude AI**: High-quality cloud generation via Anthropic.
  - **Ollama (Local)**: Private, local generation using `llama3.1`.
- **Server Hub**: Built-in logic to start Ollama servers and pull models directly from the dashboard.
- **Visual Analytics**: Glassmorphism UI with real-time sentiment analysis and engagement charts.

---

## 🛠️ Installation & Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [Ollama](https://ollama.com/) (For local AI features)

### 2. Clone and Install
```bash
git clone <repository-url>
cd positivity-dashboard
npm install
```

### 3. Configuration
Create a `.env` file in the root directory:
```env
# Twitter API (Primary Fallback)
TWITTER_BEARER_TOKEN=your_bearer_token

# Anthropic API (For Claude support)
ANTHROPIC_API_KEY=your_anthropic_key

# Optional: Ollama configuration
OLLAMA_HOST=http://localhost:11434
```

---

## ⚡ Running the Application

For a full experience, you need to run both the backend API server and the frontend Vite server.

### Option A: Run Everything (Recommended)
```bash
npm run dev:all
```

### Option B: Run Separately
**Start the API Server (Port 3001):**
```bash
npm run server
```

**Start the Frontend (Port 5173):**
```bash
npm run dev
```

---

## 🤖 AI Provider Guide

### Using Claude
- Ensure `ANTHROPIC_API_KEY` is in your `.env`.
- Select **Claude AI** in the Settings tab.

### Using Ollama (Local)
1. Download and install [Ollama](https://ollama.com/).
2. Select **Ollama (Local)** in the Settings tab.
3. If the server isn't running, click **"Start Ollama Server"** in the dashboard.
4. If `llama3.1` is missing, click **"Pull llama3.1 Model"**.

---

## 🏗️ Tech Stack

- **Frontend**: React (Vite), Recharts, Vanilla CSS (Glassmorphism).
- **Backend**: Node.js, Express.
- **AI**: Anthropic API, Ollama (Local LLM).
- **Data**: Twitter/X API (v1.1 & v2).

---

## 📄 License
MIT
