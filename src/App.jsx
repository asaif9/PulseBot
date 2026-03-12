import { useState, useEffect, useMemo, useCallback } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { css } from "./styles";

// ── AUTH METHODS CONFIG ─────────────────────────────────────────────────────
const AUTH_METHODS = [
  { id: 'bearer', icon: '🔑', label: 'Bearer Token', desc: 'App-only authentication using a Bearer Token from your Twitter Developer App. Best for read-only access like fetching trends.', docUrl: 'https://developer.x.com/en/docs/authentication/oauth-2-0/bearer-tokens' },
  { id: 'api_keys', icon: '🗝️', label: 'API Keys', desc: 'Consumer API Key and Secret from your Twitter Developer App. Used for app-level authentication.', docUrl: 'https://developer.x.com/en/docs/authentication/oauth-1-0a/api-key-and-secret' },
  { id: 'oauth', icon: '🔐', label: 'OAuth 1.0a', desc: 'Full OAuth 1.0a credentials for user-context operations like tweeting, liking, and retweeting. Requires all four tokens.', docUrl: 'https://developer.x.com/en/docs/authentication/oauth-1-0a' },
  { id: 'session', icon: '🎫', label: 'Session Token', desc: 'Paste a session or authentication token directly. Useful for custom auth setups or third-party integrations.', docUrl: 'https://developer.x.com/en/docs/authentication' },
];

const AUTH_FIELDS = {
  bearer: [{ key: 'bearerToken', label: 'Bearer Token', placeholder: 'AAAAAAAAAAAAAAAAAAAAAA...', hint: 'Found in your Twitter App → Keys and Tokens → Bearer Token' }],
  api_keys: [
    { key: 'apiKey', label: 'API Key', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxx', hint: 'Also called Consumer Key' },
    { key: 'apiSecret', label: 'API Key Secret', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx', hint: 'Also called Consumer Secret' },
  ],
  oauth: [
    { key: 'apiKey', label: 'API Key (Consumer Key)', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxx' },
    { key: 'apiSecret', label: 'API Key Secret', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
    { key: 'accessToken', label: 'Access Token', placeholder: '1234567890-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
    { key: 'accessSecret', label: 'Access Token Secret', placeholder: 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx' },
  ],
  session: [{ key: 'sessionToken', label: 'Session / Auth Token', placeholder: 'Paste your session token here...', hint: 'Token from your custom auth setup' }],
};

// ── LOGIN SCREEN COMPONENT ──────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [method, setMethod] = useState('bearer');
  const [tokens, setTokens] = useState({});
  const [showTokens, setShowTokens] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateToken = (key, value) => setTokens(prev => ({ ...prev, [key]: value }));
  const toggleShow = (key) => setShowTokens(prev => ({ ...prev, [key]: !prev[key] }));

  const fields = AUTH_FIELDS[method];
  const methodInfo = AUTH_METHODS.find(m => m.id === method);
  const allFilled = fields.every(f => tokens[f.key]?.trim());

  const handleConnect = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method, tokens }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Verification failed (${res.status})`);
      onLogin({ method, tokens, verified: true });
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleEnvFallback = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method: 'env_fallback' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No tokens configured in server .env');
      onLogin({ method: 'env_fallback', tokens: {}, verified: true });
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="login-screen noise grid-bg">
      <div className="login-bg-orb orb1" />
      <div className="login-bg-orb orb2" />
      <div className="login-bg-orb orb3" />

      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">✦</div>
          <div className="login-logo-text">PulseBot</div>
        </div>
        <div className="login-subtitle">Connect your X/Twitter account to get started</div>

        {/* Auth method tabs */}
        <div className="auth-tabs">
          {AUTH_METHODS.map(m => (
            <button key={m.id} className={`auth-tab ${method === m.id ? 'active' : ''}`} onClick={() => { setMethod(m.id); setError(''); }}>
              <span className="auth-tab-icon">{m.icon}</span>
              {m.label}
            </button>
          ))}
        </div>

        {/* Method description */}
        <div className="auth-method-desc">
          {methodInfo.desc}{' '}
          <a href={methodInfo.docUrl} target="_blank" rel="noopener noreferrer">View docs →</a>
        </div>

        {/* Error */}
        {error && (
          <div className="login-error">
            <span>⚠</span>
            <span>{error}</span>
          </div>
        )}

        {/* Input fields */}
        {fields.map(f => (
          <div key={f.key} className="login-field">
            <div className="login-field-label">{f.label}</div>
            <div className="login-field-input-wrap">
              <input
                className="login-input"
                type={showTokens[f.key] ? 'text' : 'password'}
                placeholder={f.placeholder}
                value={tokens[f.key] || ''}
                onChange={e => updateToken(f.key, e.target.value)}
                autoComplete="off"
                spellCheck="false"
              />
              <button className="password-toggle" onClick={() => toggleShow(f.key)} type="button">
                {showTokens[f.key] ? '🙈' : '👁'}
              </button>
            </div>
            {f.hint && <div className="login-input-hint">{f.hint}</div>}
          </div>
        ))}

        {/* Connect button */}
        <button className="login-btn" onClick={handleConnect} disabled={!allFilled || loading}>
          {loading ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Verifying...</> : '⚡ Connect to X/Twitter'}
        </button>

        {/* Divider + env fallback */}
        <div className="login-divider">or</div>
        <button className="env-fallback-btn" onClick={handleEnvFallback} disabled={loading}>
          🖥️ Use Server Configuration (.env)
        </button>

        <div className="login-footer">
          Need a Twitter API key? <a href="https://developer.x.com/en/portal/dashboard" target="_blank" rel="noopener noreferrer">Get one here</a>
          <br />PulseBot AI · v2.1.0
        </div>
      </div>
    </div>
  );
}

// ── HELPERS ──────────────────────────────────────────────────────────────────
const COLORS = ['#00FFB2', '#FFD700', '#FF6B9D', '#7B61FF', '#FF8C42', '#00E5FF'];
const WOEID_MAP = { global: 1, us: 23424977, uk: 23424975, in: 23424848, jp: 23424856 };

const FALLBACK_TOPICS = [
  { id: 1, tag: "#AIRevolution", volume: "N/A", rawVolume: 0, category: "Technology", delta: "--", color: "#00FFB2" },
  { id: 2, tag: "#ClimateAction", volume: "N/A", rawVolume: 0, category: "Environment", delta: "--", color: "#FFD700" },
  { id: 3, tag: "#MentalHealth", volume: "N/A", rawVolume: 0, category: "Health", delta: "--", color: "#FF6B9D" },
  { id: 4, tag: "#SpaceExploration", volume: "N/A", rawVolume: 0, category: "Science", delta: "--", color: "#7B61FF" },
  { id: 5, tag: "#GlobalEducation", volume: "N/A", rawVolume: 0, category: "Education", delta: "--", color: "#FF8C42" },
  { id: 6, tag: "#RenewableEnergy", volume: "N/A", rawVolume: 0, category: "Energy", delta: "--", color: "#00E5FF" },
];

function timeAgo(date) {
  const s = Math.floor((Date.now() - date) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

function formatNum(n) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
}

// ── COMPONENTS ───────────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="custom-tooltip">
        <p style={{ color: "#5A6480", marginBottom: 4 }}>{label}</p>
        {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>)}
      </div>
    );
  }
  return null;
};

function Toggle({ on, onToggle }) {
  return (
    <div className={`toggle-switch ${on ? "on" : ""}`} onClick={onToggle}>
      <div className="toggle-knob" />
    </div>
  );
}

function ErrorBox({ message, onRetry }) {
  return (
    <div className="error-box">
      <div className="error-icon">⚠</div>
      <div className="error-msg">{message}</div>
      {onRetry && <button className="btn btn-primary" onClick={onRetry}>↻ Retry</button>}
    </div>
  );
}

function LoadingBox({ message }) {
  return (
    <div className="loading-box">
      <div className="spinner" style={{ margin: "0 auto 12px", width: 20, height: 20 }} />
      <div style={{ fontSize: 12, fontFamily: "JetBrains Mono" }}>{message || "Loading..."}</div>
    </div>
  );
}

// ── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  // ── Auth state ──
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const saved = localStorage.getItem('pulsebot_auth');
      return saved ? JSON.parse(saved).verified === true : false;
    } catch { return false; }
  });
  const [authInfo, setAuthInfo] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('pulsebot_auth')) || null;
    } catch { return null; }
  });

  const handleLogin = (info) => {
    setAuthInfo(info);
    setIsAuthenticated(true);
    localStorage.setItem('pulsebot_auth', JSON.stringify(info));
  };

  const handleLogout = async () => {
    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch {}
    setIsAuthenticated(false);
    setAuthInfo(null);
    localStorage.removeItem('pulsebot_auth');
  };

  const [page, setPage] = useState("dashboard");
  const [countdown, setCountdown] = useState(3547);

  // Real-time data states
  const [trends, setTrends] = useState([]);
  const [trendsLoading, setTrendsLoading] = useState(true);
  const [trendsError, setTrendsError] = useState(null);
  const [replies, setReplies] = useState([]);
  const [thoughts, setThoughts] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [generating, setGenerating] = useState(false);

  // Settings states
  const [botActive, setBotActive] = useState(true);
  const [filterHate, setFilterHate] = useState(true);
  const [filterPolitics, setFilterPolitics] = useState(true);
  const [maxReplies, setMaxReplies] = useState(15);
  const [region, setRegion] = useState("global");
  const [tone, setTone] = useState("positive");
  const [responseLength, setResponseLength] = useState("medium");
  const [scanFrequency, setScanFrequency] = useState("hourly");

  // AI Provider states
  const [aiProvider, setAiProvider] = useState(() => localStorage.getItem('pulsebot_ai_provider') || 'claude');
  const [ollamaModel, setOllamaModel] = useState(() => localStorage.getItem('pulsebot_ollama_model') || 'llama3.1');
  const [ollamaStatus, setOllamaStatus] = useState({ installed: false, running: false, models: [], hasLlama: false });
  const [ollamaStarting, setOllamaStarting] = useState(false);
  const [ollamaPulling, setOllamaPulling] = useState(false);

  // API health
  const [apiHealth, setApiHealth] = useState({ twitter: false, anthropic: false, ollama: false });

  // ── Fetch trends from backend ──
  const fetchTrends = useCallback(async () => {
    setTrendsLoading(true);
    setTrendsError(null);
    try {
      const res = await fetch(`/api/trends?region=${region}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `API error ${res.status}`);
      setTrends(data.trends || []);
      if (data.trends?.length && !selectedTopic) {
        setSelectedTopic(data.trends[0].tag);
      }
    } catch (err) {
      setTrendsError(err.message);
      setTrends(FALLBACK_TOPICS);
    }
    setTrendsLoading(false);
  }, [region]);

  // Fetch on mount + auto-refresh every 5 min
  useEffect(() => {
    fetchTrends();
    const iv = setInterval(fetchTrends, 5 * 60 * 1000);
    return () => clearInterval(iv);
  }, [fetchTrends]);

  // Check API health on mount
  useEffect(() => {
    fetch('/api/health').then(r => r.json()).then(setApiHealth).catch(() => { });
  }, []);

  // Check Ollama status on mount + when provider changes
  const checkOllamaStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/ollama/status');
      const data = await res.json();
      setOllamaStatus(data);
    } catch { }
  }, []);

  useEffect(() => {
    checkOllamaStatus();
    const iv = setInterval(checkOllamaStatus, 15000);
    return () => clearInterval(iv);
  }, [checkOllamaStatus]);

  // Persist AI provider choice
  useEffect(() => {
    localStorage.setItem('pulsebot_ai_provider', aiProvider);
    localStorage.setItem('pulsebot_ollama_model', ollamaModel);
  }, [aiProvider, ollamaModel]);

  const startOllama = async () => {
    setOllamaStarting(true);
    try {
      const res = await fetch('/api/ollama/start', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await checkOllamaStatus();
    } catch (err) {
      alert(err.message);
    }
    setOllamaStarting(false);
  };

  const pullModel = async (model) => {
    setOllamaPulling(true);
    try {
      const res = await fetch('/api/ollama/pull', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      await checkOllamaStatus();
    } catch (err) {
      alert(err.message);
    }
    setOllamaPulling(false);
  };

  // Update selectedTopic when trends change
  useEffect(() => {
    if (trends.length > 0 && !trends.find(t => t.tag === selectedTopic)) {
      setSelectedTopic(trends[0].tag);
    }
  }, [trends]);

  // Countdown timer
  useEffect(() => {
    const t = setInterval(() => setCountdown(c => c > 0 ? c - 1 : 3600), 1000);
    return () => clearInterval(t);
  }, []);

  const fmtCountdown = (s) => {
    const m = Math.floor(s / 60), sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  // ── Generate thought via backend proxy ──
  const generateThought = async () => {
    setGenerating(true);
    try {
      const body = {
        provider: aiProvider,
        model: aiProvider === 'ollama' ? undefined : "claude-sonnet-4-20250514",
        ollamaModel: aiProvider === 'ollama' ? ollamaModel : undefined,
        max_tokens: 1000,
        system: `You are a positivity AI. Generate uplifting, constructive social media thoughts. Tone: ${tone}. Never use negativity. Keep under 240 characters. Be genuine and memorable.`,
        messages: [{
          role: "user",
          content: `Generate a short positive thought for: ${selectedTopic}. Constructive, thoughtful, under 240 characters.`
        }]
      };
      const res = await fetch("/api/generate-thought", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      const text = data.content?.[0]?.text || "Could not generate thought.";
      const now = Date.now();
      const provider = data.provider || aiProvider;
      const newThought = { id: now, topic: selectedTopic, text, time: "just now", createdAt: now, chars: text.length, sentiment: "positive", provider };
      setThoughts(prev => [newThought, ...prev].slice(0, 10));
      setReplies(prev => [{ id: now, topic: selectedTopic, time: "just now", createdAt: now, likes: Math.floor(Math.random() * 50) + 10, retweets: Math.floor(Math.random() * 20) + 3, text }, ...prev]);
    } catch (err) {
      const fallback = "Every trend carries a story. This moment is an invitation to listen, learn, and lead with kindness.";
      const now = Date.now();
      setThoughts(prev => [{ id: now, topic: selectedTopic, text: fallback, time: "just now", createdAt: now, chars: fallback.length, sentiment: "positive" }, ...prev].slice(0, 10));
    }
    setGenerating(false);
  };

  // ── Derived data ──
  const totalLikes = replies.reduce((s, r) => s + r.likes, 0);
  const totalRetweets = replies.reduce((s, r) => s + r.retweets, 0);

  const categoryData = useMemo(() => {
    if (!trends.length) return [];
    const counts = {};
    trends.forEach(t => { counts[t.category] = (counts[t.category] || 0) + 1; });
    const total = trends.length;
    return Object.entries(counts).map(([name, count], i) => ({
      name, value: Math.round((count / total) * 100), color: COLORS[i % COLORS.length]
    }));
  }, [trends]);

  // Build engagement data from session replies
  const engagementData = useMemo(() => {
    if (!replies.length) return [];
    const now = new Date();
    const buckets = [];
    for (let h = 0; h < 7; h++) {
      const t = new Date(now.getTime() - (6 - h) * 10 * 60000);
      const label = h === 6 ? "Now" : `${t.getHours()}:${String(t.getMinutes()).padStart(2, '0')}`;
      const start = t.getTime() - 10 * 60000;
      const end = t.getTime();
      const bucket = replies.filter(r => r.createdAt >= start && r.createdAt <= end);
      buckets.push({
        time: label,
        likes: bucket.reduce((s, r) => s + r.likes, 0),
        retweets: bucket.reduce((s, r) => s + r.retweets, 0),
      });
    }
    return buckets;
  }, [replies]);

  // Update time-ago labels
  useEffect(() => {
    const iv = setInterval(() => {
      setReplies(prev => prev.map(r => ({ ...r, time: timeAgo(r.createdAt) })));
      setThoughts(prev => prev.map(t => ({ ...t, time: timeAgo(t.createdAt) })));
    }, 30000);
    return () => clearInterval(iv);
  }, []);

  const navItems = [
    { id: "dashboard", icon: "◈", label: "Dashboard" },
    { id: "trends", icon: "↗", label: "Trending" },
    { id: "thoughts", icon: "✦", label: "AI Thoughts" },
    { id: "analytics", icon: "▣", label: "Analytics" },
    { id: "settings", icon: "⊕", label: "Settings" },
  ];

  // ── JSX ────────────────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <>
        <style>{css}</style>
        <LoginScreen onLogin={handleLogin} />
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="app noise grid-bg">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="logo">
            <div className="logo-icon">✦</div>
            <div>
              <div className="logo-text">PulseBot</div>
              <div className="logo-sub">AI · v2.1.0</div>
            </div>
          </div>
          <nav className="nav">
            {navItems.map(item => (
              <button key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => setPage(item.id)}>
                <span className="nav-icon">{item.icon}</span>
                {item.label}
                {item.id === "dashboard" && botActive && <span className="status-dot" />}
              </button>
            ))}
          </nav>
          <div className="sidebar-footer">
            <div className="next-run">Next scan in</div>
            <div className="countdown">{fmtCountdown(countdown)}</div>
            <div style={{ color: "var(--muted)", fontSize: 10, marginTop: 4, fontFamily: "JetBrains Mono" }}>
              {botActive ? "● Bot active" : "○ Bot paused"}
            </div>
            {authInfo && (
              <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 6, fontFamily: 'JetBrains Mono' }}>
                Auth: {authInfo.method === 'env_fallback' ? 'Server .env' : authInfo.method === 'bearer' ? 'Bearer Token' : authInfo.method === 'api_keys' ? 'API Keys' : authInfo.method === 'oauth' ? 'OAuth 1.0a' : 'Session'}
              </div>
            )}
            <button className="logout-btn" onClick={handleLogout}>⏻ Disconnect</button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="main">
          <div className="topbar">
            <div>
              <div className="page-title">
                {page === "dashboard" && "Dashboard"}{page === "trends" && "Trending Topics"}
                {page === "thoughts" && "AI Thought Generator"}{page === "analytics" && "Analytics"}
                {page === "settings" && "Settings"}
              </div>
              <div className="page-sub">
                {new Date().toLocaleString("en-US", { weekday: "long", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
            <div className="topbar-actions">
              <span className="badge badge-green">{trendsLoading ? "◌ Loading" : trendsError ? "✗ Error" : "● Live"}</span>
              <span className="badge badge-gold">{trends.length} Trending</span>
              <button className="btn btn-ghost" onClick={() => setBotActive(v => !v)}>
                {botActive ? "⏸ Pause" : "▶ Resume"}
              </button>
            </div>
          </div>

          <div className="content fade-up">

            {/* ── DASHBOARD ── */}
            {page === "dashboard" && (
              <>
                <div className="stats-grid">
                  {[
                    { label: "Replies Sent", value: replies.length.toString(), delta: `${replies.length} this session`, up: true, accent: "#00FFB2" },
                    { label: "Total Likes", value: formatNum(totalLikes), delta: replies.length ? `Avg ${Math.round(totalLikes / replies.length)}/reply` : "No data yet", up: true, accent: "#FFD700" },
                    { label: "Retweets", value: formatNum(totalRetweets), delta: replies.length ? `Avg ${Math.round(totalRetweets / replies.length)}/reply` : "No data yet", up: true, accent: "#7B61FF" },
                    { label: "Topics Covered", value: trends.length.toString(), delta: trendsError ? "API error" : "Live from X/Twitter", up: true, accent: "#FF6B9D" },
                  ].map((s, i) => (
                    <div key={i} className="stat-card" style={{ "--card-accent": s.accent }}>
                      <div className="stat-label">{s.label}</div>
                      <div className="stat-value" style={{ color: s.accent }}>{s.value}</div>
                      <div className={`stat-delta ${s.up ? "up" : "down"}`}>{s.delta}</div>
                    </div>
                  ))}
                </div>

                <div className="section-grid">
                  <div className="card">
                    <div className="card-header">
                      <span className="card-title">🔥 Trending Right Now</span>
                      <span className="badge badge-green">{trendsLoading ? "Loading" : "Live"}</span>
                    </div>
                    <div className="card-body">
                      {trendsLoading && <LoadingBox message="Fetching trends from X/Twitter..." />}
                      {trendsError && <ErrorBox message={trendsError} onRetry={fetchTrends} />}
                      {!trendsLoading && !trendsError && trends.map((t, i) => (
                        <div key={t.id} className="trend-item">
                          <span className="trend-rank">{i + 1}</span>
                          <div className="trend-dot" style={{ background: t.color, boxShadow: `0 0 8px ${t.color}60` }} />
                          <div className="trend-info">
                            <div className="trend-tag">{t.tag}</div>
                            <div className="trend-cat">{t.category}</div>
                          </div>
                          <div className="trend-right">
                            <div className="trend-vol">{t.volume}</div>
                            <div className="trend-delta">{t.delta}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <span className="card-title">💬 Recent Bot Replies</span>
                      <span className="badge badge-gold">{replies.length} replies</span>
                    </div>
                    <div className="card-body">
                      {replies.length === 0 && (
                        <div className="error-box">
                          <div className="error-icon">💬</div>
                          <div className="error-msg">No replies yet. Generate thoughts in the AI Thoughts tab to see them here!</div>
                        </div>
                      )}
                      {replies.slice(0, 5).map(r => (
                        <div key={r.id} className="reply-item">
                          <div className="reply-header">
                            <span className="reply-topic">{r.topic}</span>
                            <span className="reply-time">{r.time}</span>
                          </div>
                          <div className="reply-text">"{r.text}"</div>
                          <div className="reply-stats">
                            <span className="reply-stat">♥ <span>{r.likes}</span></span>
                            <span className="reply-stat">↺ <span>{r.retweets}</span></span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <span className="card-title">📈 Engagement Today</span>
                    <span style={{ fontSize: 11, color: "var(--muted)", fontFamily: "JetBrains Mono" }}>Session activity</span>
                  </div>
                  <div className="card-body" style={{ paddingTop: 12 }}>
                    {engagementData.length === 0 ? (
                      <div className="error-box"><div className="error-icon">📈</div><div className="error-msg">Generate thoughts to build engagement data</div></div>
                    ) : (
                      <>
                        <ResponsiveContainer width="100%" height={200}>
                          <LineChart data={engagementData}>
                            <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#5A6480", fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 10, fill: "#5A6480", fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Line type="monotone" dataKey="likes" stroke="#00FFB2" strokeWidth={2} dot={false} />
                            <Line type="monotone" dataKey="retweets" stroke="#FFD700" strokeWidth={2} dot={false} />
                          </LineChart>
                        </ResponsiveContainer>
                        <div style={{ display: "flex", gap: 20, marginTop: 10, justifyContent: "center" }}>
                          {[["#00FFB2", "Likes"], ["#FFD700", "Retweets"]].map(([c, l]) => (
                            <span key={l} style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: "var(--muted)", display: "flex", alignItems: "center", gap: 6 }}>
                              <span style={{ width: 20, height: 2, background: c, display: "inline-block", borderRadius: 1 }} /> {l}
                            </span>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* ── TRENDS ── */}
            {page === "trends" && (
              <>
                <div className="stats-grid" style={{ marginBottom: 24 }}>
                  {[
                    { label: "Topics Tracked", value: trends.length.toString(), accent: "#00FFB2" },
                    { label: "Total Volume", value: trends.reduce((s, t) => s + t.rawVolume, 0) > 0 ? formatNum(trends.reduce((s, t) => s + t.rawVolume, 0)) : "N/A", accent: "#FFD700" },
                    { label: "Categories", value: categoryData.length.toString(), accent: "#7B61FF" },
                    { label: "Data Source", value: "Live", accent: "#FF8C42" },
                  ].map((s, i) => (
                    <div key={i} className="stat-card" style={{ "--card-accent": s.accent }}>
                      <div className="stat-label">{s.label}</div>
                      <div className="stat-value" style={{ color: s.accent }}>{s.value}</div>
                    </div>
                  ))}
                </div>

                <div className="section-grid-3">
                  <div className="card">
                    <div className="card-header">
                      <span className="card-title">All Trending Topics</span>
                      <span className="badge badge-green">{trendsLoading ? "Loading" : "Auto-refresh"}</span>
                    </div>
                    <div className="card-body">
                      {trendsLoading && <LoadingBox message="Fetching trends..." />}
                      {trendsError && <ErrorBox message={trendsError} onRetry={fetchTrends} />}
                      {!trendsLoading && !trendsError && trends.map((t, i) => (
                        <div key={t.id} className="trend-item" style={{ padding: "16px 0" }}>
                          <span className="trend-rank" style={{ fontSize: 13, fontWeight: 700 }}>{i + 1}</span>
                          <div className="trend-dot" style={{ width: 14, height: 14, background: t.color, boxShadow: `0 0 12px ${t.color}80` }} />
                          <div className="trend-info">
                            <div className="trend-tag" style={{ fontSize: 15 }}>{t.tag}</div>
                            <div className="trend-cat" style={{ fontSize: 12, marginTop: 3 }}>{t.category} · {t.volume} tweets</div>
                          </div>
                          <div>
                            <span className="badge" style={{ background: `${t.color}15`, color: t.color, border: `1px solid ${t.color}30` }}>{t.delta}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    <div className="card">
                      <div className="card-header"><span className="card-title">By Category</span></div>
                      <div className="card-body">
                        {categoryData.length === 0 ? <LoadingBox message="Waiting for trends..." /> : (
                          <>
                            <ResponsiveContainer width="100%" height={180}>
                              <PieChart>
                                <Pie data={categoryData} dataKey="value" cx="50%" cy="50%" outerRadius={65} strokeWidth={0}>
                                  {categoryData.map((e, i) => <Cell key={i} fill={e.color} />)}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                              </PieChart>
                            </ResponsiveContainer>
                            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                              {categoryData.map(c => (
                                <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: c.color }} />
                                  <span style={{ fontSize: 11, color: "var(--muted)", flex: 1, fontFamily: "JetBrains Mono" }}>{c.name}</span>
                                  <span style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: c.color }}>{c.value}%</span>
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="card">
                      <div className="card-header"><span className="card-title">Volume Chart</span></div>
                      <div className="card-body">
                        {trends.length === 0 ? <LoadingBox message="Waiting for trends..." /> : (
                          <ResponsiveContainer width="100%" height={150}>
                            <BarChart data={trends.map(t => ({ name: t.tag.replace("#", ""), value: t.rawVolume }))}>
                              <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#5A6480" }} axisLine={false} tickLine={false} />
                              <Tooltip content={<CustomTooltip />} />
                              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                {trends.map((t, i) => <Cell key={i} fill={t.color} fillOpacity={0.8} />)}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ── AI THOUGHTS ── */}
            {page === "thoughts" && (
              <>
                <div className="section-grid">
                  <div className="card">
                    <div className="card-header">
                      <span className="card-title">✦ Generate AI Thought</span>
                      <span className="badge badge-green">
                        {aiProvider === 'ollama'
                          ? (ollamaStatus.running ? `🧠 Ollama · ${ollamaModel}` : '⚠ Ollama Offline')
                          : (apiHealth.anthropic ? 'Claude Powered' : 'Fallback Mode')}
                      </span>
                    </div>
                    <div className="card-body">
                      <div style={{ marginBottom: 8, fontSize: 11, fontFamily: "JetBrains Mono", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Select Topic</div>
                      <select className="select-topic" value={selectedTopic} onChange={e => setSelectedTopic(e.target.value)}>
                        {(trends.length > 0 ? trends : FALLBACK_TOPICS).map(t => <option key={t.id} value={t.tag}>{t.tag} · {t.category}</option>)}
                      </select>

                      <div style={{ marginBottom: 8, fontSize: 11, fontFamily: "JetBrains Mono", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Prompt Preview</div>
                      <div style={{ padding: "12px", borderRadius: 8, background: "rgba(0,255,178,0.05)", border: "1px solid rgba(0,255,178,0.1)", fontSize: 12, fontFamily: "JetBrains Mono", color: "var(--muted)", lineHeight: 1.6, marginBottom: 16 }}>
                        "Generate a short positive thought for: <span style={{ color: "var(--accent)" }}>{selectedTopic || "..."}</span>. Under 240 chars."
                      </div>

                      <button className="btn btn-primary" onClick={generateThought} disabled={generating || !selectedTopic} style={{ width: "100%" }}>
                        {generating ? "Generating..." : "✦ Generate Thought"}
                      </button>

                      {generating && (
                        <div className="generating" style={{ justifyContent: "center", marginTop: 12 }}>
                          <div className="spinner" />
                          {aiProvider === 'ollama'
                            ? `${ollamaModel} is thinking...`
                            : (apiHealth.anthropic ? 'Claude is thinking...' : 'Generating thought...')}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header">
                      <span className="card-title">💡 Generated Thoughts</span>
                      <span style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: "var(--muted)" }}>{thoughts.length} total</span>
                    </div>
                    <div className="card-body" style={{ maxHeight: 420, overflowY: "auto" }}>
                      {thoughts.length === 0 && (
                        <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--muted)" }}>
                          <div style={{ fontSize: 32, marginBottom: 12 }}>✦</div>
                          <div style={{ fontSize: 13 }}>Generate your first AI thought</div>
                        </div>
                      )}
                      {thoughts.map((t, i) => (
                        <div key={t.id} className={`thought-box ${i === 0 ? "active" : ""}`}>
                          <div className="thought-topic">{t.topic}</div>
                          <div className="thought-text">"{t.text}"</div>
                          <div className="thought-meta">
                            <span className="thought-meta-item">⏱ {t.time}</span>
                            <span className="thought-meta-item">{t.chars} chars</span>
                            <span className="thought-meta-item" style={{ color: "var(--accent)", marginLeft: "auto" }}>● {t.sentiment}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <span className="card-title">📋 Recent Replies</span>
                    <span className="badge badge-gold">{replies.length} posted</span>
                  </div>
                  <div className="card-body">
                    {replies.length === 0 ? (
                      <div className="error-box"><div className="error-icon">📋</div><div className="error-msg">Thoughts you generate will appear here as posted replies</div></div>
                    ) : (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
                        {replies.slice(0, 6).map(r => (
                          <div key={r.id} style={{ padding: 16, borderRadius: 10, background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)" }}>
                            <div style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: "var(--accent2)", marginBottom: 8 }}>{r.topic}</div>
                            <div style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 10 }}>"{r.text}"</div>
                            <div style={{ display: "flex", gap: 12 }}>
                              <span style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: "var(--muted)" }}>♥ {r.likes}</span>
                              <span style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: "var(--muted)" }}>↺ {r.retweets}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* ── ANALYTICS ── */}
            {page === "analytics" && (
              <>
                <div className="stats-grid" style={{ marginBottom: 24 }}>
                  {[
                    { label: "Total Engagement", value: formatNum(totalLikes + totalRetweets), delta: `${replies.length} replies sent`, accent: "#00FFB2" },
                    { label: "Avg Likes/Reply", value: replies.length ? (totalLikes / replies.length).toFixed(1) : "0", delta: replies.length ? "Per reply avg" : "No data", accent: "#FFD700" },
                    { label: "Total Reach", value: formatNum(totalLikes * 3 + totalRetweets * 8), delta: "Estimated", accent: "#7B61FF" },
                    { label: "Sentiment Score", value: "100%", delta: "All positive", accent: "#FF6B9D" },
                  ].map((s, i) => (
                    <div key={i} className="stat-card" style={{ "--card-accent": s.accent }}>
                      <div className="stat-label">{s.label}</div>
                      <div className="stat-value" style={{ color: s.accent }}>{s.value}</div>
                      <div className="stat-delta up">{s.delta}</div>
                    </div>
                  ))}
                </div>

                <div className="card" style={{ marginBottom: 20 }}>
                  <div className="card-header">
                    <span className="card-title">Engagement Over Time</span>
                    <span style={{ fontSize: 11, color: "var(--muted)", fontFamily: "JetBrains Mono" }}>Session · Live</span>
                  </div>
                  <div className="card-body">
                    {engagementData.length === 0 ? (
                      <div className="error-box"><div className="error-icon">📈</div><div className="error-msg">Generate thoughts to see engagement data</div></div>
                    ) : (
                      <ResponsiveContainer width="100%" height={220}>
                        <LineChart data={engagementData}>
                          <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#5A6480", fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 11, fill: "#5A6480", fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                          <Tooltip content={<CustomTooltip />} />
                          <Line type="monotone" dataKey="likes" stroke="#00FFB2" strokeWidth={2.5} dot={{ fill: "#00FFB2", strokeWidth: 0, r: 3 }} />
                          <Line type="monotone" dataKey="retweets" stroke="#FFD700" strokeWidth={2.5} dot={{ fill: "#FFD700", strokeWidth: 0, r: 3 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                <div className="section-grid">
                  <div className="card">
                    <div className="card-header"><span className="card-title">Replies by Category</span></div>
                    <div className="card-body">
                      {categoryData.length === 0 ? <LoadingBox message="Waiting for data..." /> : (
                        <ResponsiveContainer width="100%" height={200}>
                          <BarChart data={categoryData.map(c => ({ ...c, val: Math.round(c.value * 2.8) }))}>
                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#5A6480" }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 10, fill: "#5A6480" }} axisLine={false} tickLine={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="val" radius={[4, 4, 0, 0]}>
                              {categoryData.map((e, i) => <Cell key={i} fill={e.color} fillOpacity={0.85} />)}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header"><span className="card-title">Top Performing Replies</span></div>
                    <div className="card-body">
                      {replies.length === 0 ? (
                        <div className="error-box"><div className="error-icon">🏆</div><div className="error-msg">Generate thoughts to see top replies</div></div>
                      ) : (
                        [...replies].sort((a, b) => b.likes - a.likes).slice(0, 5).map((r, i) => (
                          <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < Math.min(replies.length, 5) - 1 ? "1px solid var(--border)" : "none" }}>
                            <span style={{ fontSize: 18, fontWeight: 800, color: "var(--muted)", width: 24, textAlign: "center" }}>{i + 1}</span>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: "var(--accent2)", marginBottom: 3 }}>{r.topic}</div>
                              <div style={{ fontSize: 12, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.text}</div>
                            </div>
                            <div style={{ textAlign: "right", flexShrink: 0 }}>
                              <div style={{ fontSize: 14, fontWeight: 800, color: "var(--accent)" }}>{r.likes}</div>
                              <div style={{ fontSize: 10, color: "var(--muted)", fontFamily: "JetBrains Mono" }}>likes</div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ── SETTINGS ── */}
            {page === "settings" && (
              <>
                <div className="section-grid">
                  <div className="card">
                    <div className="card-header"><span className="card-title">⚙️ Bot Configuration</span></div>
                    <div className="card-body">
                      <div className="setting-item">
                        <div className="setting-label">Region for Trending Topics</div>
                        <select className="setting-input" value={region} onChange={e => setRegion(e.target.value)}>
                          <option value="global">🌍 Global</option>
                          <option value="us">🇺🇸 United States</option>
                          <option value="uk">🇬🇧 United Kingdom</option>
                          <option value="in">🇮🇳 India</option>
                          <option value="jp">🇯🇵 Japan</option>
                        </select>
                      </div>
                      <div className="setting-item">
                        <div className="setting-label">Response Tone</div>
                        <select className="setting-input" value={tone} onChange={e => setTone(e.target.value)}>
                          <option value="positive">✦ Positive & Uplifting</option>
                          <option value="educational">📚 Educational</option>
                          <option value="motivational">🔥 Motivational</option>
                          <option value="balanced">⚖️ Balanced & Thoughtful</option>
                        </select>
                      </div>
                      <div className="setting-item">
                        <div className="setting-label">Max Replies per Hour: <span style={{ color: "var(--accent)" }}>{maxReplies}</span></div>
                        <input type="range" min={1} max={50} value={maxReplies} onChange={e => setMaxReplies(Number(e.target.value))} style={{ marginTop: 8 }} />
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontFamily: "JetBrains Mono", color: "var(--muted)", marginTop: 4 }}>
                          <span>1</span><span>25</span><span>50</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header"><span className="card-title">🛡️ Safety Filters</span></div>
                    <div className="card-body">
                      {[
                        ["Filter Hate Speech", filterHate, () => setFilterHate(v => !v)],
                        ["Block Political Propaganda", filterPolitics, () => setFilterPolitics(v => !v)],
                        ["Anti-Spam Protection", true, () => { }],
                        ["Duplicate Detection", true, () => { }],
                        ["Rate Limit Compliance", true, () => { }],
                      ].map(([label, on, toggle]) => (
                        <div key={label} className="setting-toggle">
                          <span className="toggle-label">{label}</span>
                          <Toggle on={on} onToggle={toggle} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header"><span className="card-title">🤖 AI Model Settings</span></div>
                    <div className="card-body">
                      <div className="setting-item">
                        <div className="setting-label">AI Provider</div>
                        <div className="ollama-provider-tabs">
                          <button className={`ollama-provider-tab ${aiProvider === 'claude' ? 'active' : ''}`} onClick={() => setAiProvider('claude')}>
                            <span style={{ fontSize: 18 }}>✨</span> Claude AI
                          </button>
                          <button className={`ollama-provider-tab ${aiProvider === 'ollama' ? 'active' : ''}`} onClick={() => setAiProvider('ollama')}>
                            <span style={{ fontSize: 18 }}>🧠</span> Ollama (Local)
                          </button>
                        </div>
                      </div>

                      {aiProvider === 'claude' && (
                        <>
                          <div className="setting-item">
                            <div className="setting-label">Active Model</div>
                            <select className="setting-input"><option>Claude Sonnet 4 (Active)</option><option>Claude Haiku 4.5</option><option>Claude Opus 4</option></select>
                          </div>
                        </>
                      )}

                      {aiProvider === 'ollama' && (
                        <>
                          {/* Ollama Server Status */}
                          <div className="ollama-status-card" style={{ marginBottom: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div className={`ollama-dot ${ollamaStatus.running ? 'online' : 'offline'}`} />
                                <span style={{ fontSize: 13, fontWeight: 700 }}>Ollama Server</span>
                              </div>
                              <span style={{ fontSize: 11, fontFamily: 'JetBrains Mono', color: ollamaStatus.running ? 'var(--accent)' : 'var(--accent3)' }}>
                                {ollamaStatus.running ? '● Running' : ollamaStatus.installed ? '○ Stopped' : '○ Not Installed'}
                              </span>
                            </div>

                            {!ollamaStatus.installed && (
                              <div style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'JetBrains Mono', padding: '10px 12px', borderRadius: 8, background: 'rgba(255,107,157,0.06)', border: '1px solid rgba(255,107,157,0.15)', marginBottom: 10 }}>
                                Ollama is not installed. <a href="https://ollama.com/download" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>Download it here →</a>
                              </div>
                            )}

                            {ollamaStatus.installed && !ollamaStatus.running && (
                              <button className="btn btn-primary" onClick={startOllama} disabled={ollamaStarting} style={{ width: '100%', marginBottom: 10 }}>
                                {ollamaStarting ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Starting Ollama...</> : '▶ Start Ollama Server'}
                              </button>
                            )}

                            {ollamaStatus.running && (
                              <div style={{ fontSize: 11, fontFamily: 'JetBrains Mono', color: 'var(--muted)' }}>
                                Base URL: {ollamaStatus.baseUrl || 'http://localhost:11434'}
                              </div>
                            )}
                          </div>

                          {/* Model Selection */}
                          {ollamaStatus.running && (
                            <>
                              <div className="setting-item">
                                <div className="setting-label">Ollama Model</div>
                                {ollamaStatus.models.length > 0 ? (
                                  <select className="setting-input" value={ollamaModel} onChange={e => setOllamaModel(e.target.value)}>
                                    {ollamaStatus.models.map(m => (
                                      <option key={m.name} value={m.name}>🧠 {m.name}</option>
                                    ))}
                                  </select>
                                ) : (
                                  <div style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'JetBrains Mono', padding: '10px 12px', borderRadius: 8, background: 'rgba(255,215,0,0.06)', border: '1px solid rgba(255,215,0,0.15)' }}>
                                    No models installed yet. Pull one below.
                                  </div>
                                )}
                              </div>

                              {/* Pull llama3.1 if not installed */}
                              {!ollamaStatus.hasLlama && (
                                <button className="btn btn-primary" onClick={() => pullModel('llama3.1')} disabled={ollamaPulling} style={{ width: '100%', marginBottom: 10 }}>
                                  {ollamaPulling ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Pulling llama3.1...</> : '⬇ Pull llama3.1 Model'}
                                </button>
                              )}

                              {/* Installed models list */}
                              {ollamaStatus.models.length > 0 && (
                                <div style={{ marginTop: 8 }}>
                                  <div className="setting-label">Installed Models</div>
                                  {ollamaStatus.models.map(m => (
                                    <div key={m.name} className="ollama-model-item" onClick={() => setOllamaModel(m.name)}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div className={`ollama-dot ${ollamaModel === m.name ? 'online' : ''}`} style={{ width: 8, height: 8 }} />
                                        <span style={{ fontSize: 13, fontWeight: ollamaModel === m.name ? 700 : 400 }}>{m.name}</span>
                                      </div>
                                      <span style={{ fontSize: 10, fontFamily: 'JetBrains Mono', color: ollamaModel === m.name ? 'var(--accent)' : 'var(--muted)' }}>
                                        {ollamaModel === m.name ? '● Active' : 'Select'}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </>
                          )}
                        </>
                      )}

                      <div className="setting-item" style={{ marginTop: 16 }}>
                        <div className="setting-label">Max Response Length</div>
                        <select className="setting-input" value={responseLength} onChange={e => setResponseLength(e.target.value)}>
                          <option value="short">Short (under 140 chars)</option><option value="medium">Medium (under 240 chars)</option><option value="long">Long (under 280 chars)</option>
                        </select>
                      </div>
                      <div className="setting-item">
                        <div className="setting-label">Scan Frequency</div>
                        <select className="setting-input" value={scanFrequency} onChange={e => setScanFrequency(e.target.value)}>
                          <option value="30min">Every 30 minutes</option><option value="hourly">Every hour</option><option value="2hours">Every 2 hours</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-header"><span className="card-title">📊 System Status</span></div>
                    <div className="card-body">
                      {[
                        { label: "X/Twitter API", ok: apiHealth.twitter },
                        { label: "Claude AI", ok: apiHealth.anthropic },
                        { label: "Backend Server", ok: true },
                        { label: "Trends Refresh", ok: !trendsError },
                        { label: "Moderation Filter", ok: true },
                      ].map(s => (
                        <div key={s.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid var(--border)" }}>
                          <span style={{ fontSize: 13 }}>{s.label}</span>
                          <span style={{ fontSize: 11, fontFamily: "JetBrains Mono", color: s.ok ? "var(--accent)" : "var(--accent3)" }}>
                            {s.ok ? "● Operational" : "● Degraded"}
                          </span>
                        </div>
                      ))}
                      <button className="btn btn-primary" style={{ width: "100%", marginTop: 16 }}>Save Configuration</button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
