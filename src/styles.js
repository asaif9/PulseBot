export const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #080B14; --surface: #0D1220; --border: rgba(255,255,255,0.07);
    --accent: #00FFB2; --accent2: #FFD700; --accent3: #FF6B9D;
    --text: #E8EBF2; --muted: #5A6480; --glow: 0 0 30px rgba(0,255,178,0.15);
  }
  body { background: var(--bg); color: var(--text); font-family: 'Syne', sans-serif; min-height: 100vh; overflow-x: hidden; }
  .noise::after { content: ''; position: fixed; inset: 0; pointer-events: none; z-index: 999; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.03'/%3E%3C/svg%3E"); opacity: 0.4; }
  .grid-bg { background-image: linear-gradient(rgba(0,255,178,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,178,0.03) 1px, transparent 1px); background-size: 40px 40px; }
  .app { display: flex; min-height: 100vh; }
  .sidebar { width: 220px; flex-shrink: 0; background: var(--surface); border-right: 1px solid var(--border); display: flex; flex-direction: column; padding: 24px 16px; position: sticky; top: 0; height: 100vh; }
  .logo { display: flex; align-items: center; gap: 10px; margin-bottom: 40px; padding: 0 8px; }
  .logo-icon { width: 36px; height: 36px; border-radius: 10px; background: linear-gradient(135deg, var(--accent), #004D36); display: flex; align-items: center; justify-content: center; font-size: 18px; box-shadow: 0 0 20px rgba(0,255,178,0.3); }
  .logo-text { font-size: 15px; font-weight: 800; letter-spacing: -0.3px; }
  .logo-sub { font-size: 10px; color: var(--muted); font-family: 'JetBrains Mono', monospace; margin-top: 1px; }
  .nav { display: flex; flex-direction: column; gap: 4px; flex: 1; }
  .nav-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; color: var(--muted); transition: all 0.2s; border: 1px solid transparent; background: none; text-align: left; width: 100%; }
  .nav-item:hover { color: var(--text); background: rgba(255,255,255,0.04); }
  .nav-item.active { color: var(--accent); background: rgba(0,255,178,0.08); border-color: rgba(0,255,178,0.2); box-shadow: 0 0 20px rgba(0,255,178,0.05); }
  .nav-icon { font-size: 16px; width: 18px; text-align: center; }
  .status-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); margin-left: auto; box-shadow: 0 0 8px var(--accent); animation: pulse 2s infinite; }
  @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(0.8); } }
  .sidebar-footer { padding: 12px; border-radius: 8px; background: rgba(0,255,178,0.05); border: 1px solid rgba(0,255,178,0.1); font-size: 11px; font-family: 'JetBrains Mono', monospace; }
  .next-run { color: var(--muted); margin-bottom: 4px; }
  .countdown { color: var(--accent); font-weight: 500; font-size: 15px; }
  .main { flex: 1; overflow-y: auto; }
  .topbar { padding: 20px 32px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; background: rgba(8,11,20,0.8); backdrop-filter: blur(20px); position: sticky; top: 0; z-index: 10; }
  .page-title { font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
  .page-sub { font-size: 12px; color: var(--muted); margin-top: 2px; font-family: 'JetBrains Mono', monospace; }
  .topbar-actions { display: flex; align-items: center; gap: 12px; }
  .badge { padding: 4px 10px; border-radius: 100px; font-size: 11px; font-family: 'JetBrains Mono', monospace; font-weight: 500; }
  .badge-green { background: rgba(0,255,178,0.1); color: var(--accent); border: 1px solid rgba(0,255,178,0.2); }
  .badge-gold { background: rgba(255,215,0,0.1); color: var(--accent2); border: 1px solid rgba(255,215,0,0.2); }
  .btn { padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 700; cursor: pointer; border: none; font-family: 'Syne', sans-serif; transition: all 0.2s; }
  .btn-primary { background: var(--accent); color: #080B14; box-shadow: 0 0 20px rgba(0,255,178,0.3); }
  .btn-primary:hover { box-shadow: 0 0 30px rgba(0,255,178,0.5); transform: translateY(-1px); }
  .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .btn-ghost { background: rgba(255,255,255,0.05); color: var(--text); border: 1px solid var(--border); }
  .btn-ghost:hover { background: rgba(255,255,255,0.09); }
  .content { padding: 28px 32px; }
  .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
  .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 20px; position: relative; overflow: hidden; transition: border-color 0.2s; }
  .stat-card:hover { border-color: rgba(255,255,255,0.15); }
  .stat-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px; background: var(--card-accent, var(--accent)); opacity: 0.6; }
  .stat-label { font-size: 11px; color: var(--muted); font-family: 'JetBrains Mono', monospace; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
  .stat-value { font-size: 28px; font-weight: 800; letter-spacing: -1px; line-height: 1; }
  .stat-delta { font-size: 11px; margin-top: 6px; font-family: 'JetBrains Mono', monospace; }
  .stat-delta.up { color: var(--accent); }
  .stat-delta.down { color: var(--accent3); }
  .section-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
  .section-grid-3 { display: grid; grid-template-columns: 2fr 1fr; gap: 20px; margin-bottom: 24px; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
  .card-header { padding: 16px 20px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
  .card-title { font-size: 13px; font-weight: 700; letter-spacing: 0.2px; }
  .card-body { padding: 16px 20px; }
  .trend-item { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-bottom: 1px solid var(--border); cursor: pointer; transition: all 0.15s; }
  .trend-item:last-child { border-bottom: none; }
  .trend-item:hover { padding-left: 6px; }
  .trend-rank { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--muted); width: 18px; }
  .trend-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
  .trend-info { flex: 1; min-width: 0; }
  .trend-tag { font-size: 13px; font-weight: 700; }
  .trend-cat { font-size: 11px; color: var(--muted); margin-top: 2px; }
  .trend-right { text-align: right; flex-shrink: 0; }
  .trend-vol { font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 500; }
  .trend-delta { font-family: 'JetBrains Mono', monospace; font-size: 10px; color: var(--accent); margin-top: 2px; }
  .thought-box { border: 1px solid var(--border); border-radius: 10px; padding: 16px; margin-bottom: 16px; background: rgba(255,255,255,0.02); transition: all 0.3s; }
  .thought-box.active { border-color: rgba(0,255,178,0.3); box-shadow: 0 0 20px rgba(0,255,178,0.07); }
  .thought-topic { font-size: 11px; font-family: 'JetBrains Mono', monospace; color: var(--accent); margin-bottom: 8px; }
  .thought-text { font-size: 14px; line-height: 1.6; color: var(--text); }
  .thought-meta { display: flex; gap: 12px; margin-top: 10px; }
  .thought-meta-item { font-size: 10px; font-family: 'JetBrains Mono', monospace; color: var(--muted); }
  .select-topic { width: 100%; padding: 10px 12px; border-radius: 8px; background: rgba(255,255,255,0.05); border: 1px solid var(--border); color: var(--text); font-family: 'Syne', sans-serif; font-size: 13px; margin-bottom: 12px; cursor: pointer; outline: none; }
  .select-topic:focus { border-color: rgba(0,255,178,0.3); }
  .generating { display: flex; align-items: center; gap: 8px; font-size: 12px; font-family: 'JetBrains Mono', monospace; color: var(--accent); padding: 12px 0; }
  .spinner { width: 14px; height: 14px; border: 2px solid rgba(0,255,178,0.2); border-top-color: var(--accent); border-radius: 50%; animation: spin 0.7s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .reply-item { padding: 14px 0; border-bottom: 1px solid var(--border); }
  .reply-item:last-child { border-bottom: none; }
  .reply-header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
  .reply-topic { font-size: 11px; font-family: 'JetBrains Mono', monospace; color: var(--accent2); }
  .reply-time { font-size: 10px; color: var(--muted); font-family: 'JetBrains Mono', monospace; margin-left: auto; }
  .reply-text { font-size: 13px; line-height: 1.55; color: var(--text); margin-bottom: 8px; }
  .reply-stats { display: flex; gap: 14px; }
  .reply-stat { font-size: 11px; font-family: 'JetBrains Mono', monospace; color: var(--muted); }
  .reply-stat span { color: var(--text); font-weight: 600; }
  .recharts-tooltip-wrapper { font-family: 'JetBrains Mono', monospace !important; }
  .custom-tooltip { background: #1A2035; border: 1px solid var(--border); border-radius: 8px; padding: 10px 14px; font-family: 'JetBrains Mono', monospace; font-size: 11px; }
  .custom-tooltip p { margin: 2px 0; }
  .settings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .setting-item { margin-bottom: 20px; }
  .setting-label { font-size: 12px; font-family: 'JetBrains Mono', monospace; color: var(--muted); margin-bottom: 6px; text-transform: uppercase; letter-spacing: 0.5px; }
  .setting-input { width: 100%; padding: 10px 12px; border-radius: 8px; background: rgba(255,255,255,0.05); border: 1px solid var(--border); color: var(--text); font-family: 'Syne', sans-serif; font-size: 13px; outline: none; }
  .setting-input:focus { border-color: rgba(0,255,178,0.3); }
  .setting-toggle { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-radius: 8px; background: rgba(255,255,255,0.03); border: 1px solid var(--border); margin-bottom: 10px; }
  .toggle-label { font-size: 13px; }
  .toggle-switch { width: 36px; height: 20px; border-radius: 100px; background: rgba(255,255,255,0.1); position: relative; cursor: pointer; transition: background 0.2s; }
  .toggle-switch.on { background: var(--accent); }
  .toggle-knob { width: 14px; height: 14px; border-radius: 50%; background: white; position: absolute; top: 3px; left: 3px; transition: left 0.2s; box-shadow: 0 1px 4px rgba(0,0,0,0.3); }
  .toggle-switch.on .toggle-knob { left: 19px; }
  input[type=range] { -webkit-appearance: none; width: 100%; height: 4px; border-radius: 2px; background: rgba(255,255,255,0.1); outline: none; }
  input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: var(--accent); cursor: pointer; box-shadow: 0 0 10px rgba(0,255,178,0.4); }
  @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  .fade-up { animation: fadeUp 0.4s ease forwards; }
  .error-box { text-align: center; padding: 40px 20px; color: var(--muted); }
  .error-box .error-icon { font-size: 32px; margin-bottom: 12px; }
  .error-box .error-msg { font-size: 13px; margin-bottom: 16px; font-family: 'JetBrains Mono', monospace; }
  .loading-box { text-align: center; padding: 40px 20px; color: var(--muted); }
  @media (max-width: 1100px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } .section-grid { grid-template-columns: 1fr; } .section-grid-3 { grid-template-columns: 1fr; } }

  /* ── LOGIN SCREEN ─────────────────────────────────────────────────────── */
  .login-screen {
    min-height: 100vh; width: 100%; display: flex; align-items: center; justify-content: center;
    background: var(--bg); position: relative; overflow: hidden;
  }
  .login-bg-orb {
    position: absolute; border-radius: 50%; filter: blur(120px); opacity: 0.18; pointer-events: none;
    animation: orbFloat 8s ease-in-out infinite alternate;
  }
  .login-bg-orb.orb1 { width: 500px; height: 500px; background: var(--accent); top: -150px; left: -100px; }
  .login-bg-orb.orb2 { width: 400px; height: 400px; background: #7B61FF; bottom: -100px; right: -80px; animation-delay: -4s; }
  .login-bg-orb.orb3 { width: 300px; height: 300px; background: var(--accent2); top: 50%; left: 60%; animation-delay: -2s; }
  @keyframes orbFloat {
    0% { transform: translate(0, 0) scale(1); }
    100% { transform: translate(30px, -30px) scale(1.12); }
  }

  .login-card {
    position: relative; z-index: 2; width: 520px; max-width: 94vw;
    background: rgba(13, 18, 32, 0.85); backdrop-filter: blur(40px);
    border: 1px solid rgba(255,255,255,0.08); border-radius: 24px;
    padding: 40px 36px; box-shadow: 0 24px 80px rgba(0,0,0,0.5), 0 0 60px rgba(0,255,178,0.06);
    animation: fadeUp 0.6s ease forwards;
  }

  .login-logo {
    display: flex; align-items: center; gap: 14px; margin-bottom: 8px; justify-content: center;
  }
  .login-logo-icon {
    width: 48px; height: 48px; border-radius: 14px;
    background: linear-gradient(135deg, var(--accent), #004D36);
    display: flex; align-items: center; justify-content: center; font-size: 24px;
    box-shadow: 0 0 30px rgba(0,255,178,0.35);
  }
  .login-logo-text { font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
  .login-subtitle {
    text-align: center; font-size: 13px; color: var(--muted); margin-bottom: 32px;
    font-family: 'JetBrains Mono', monospace;
  }

  .auth-tabs {
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px;
    background: rgba(255,255,255,0.03); border-radius: 12px; padding: 4px; margin-bottom: 28px;
    border: 1px solid var(--border);
  }
  .auth-tab {
    padding: 10px 6px; border-radius: 8px; cursor: pointer; text-align: center;
    font-size: 11px; font-weight: 600; color: var(--muted);
    transition: all 0.25s ease; border: 1px solid transparent; background: none;
    font-family: 'Syne', sans-serif; line-height: 1.3;
  }
  .auth-tab:hover { color: var(--text); background: rgba(255,255,255,0.04); }
  .auth-tab.active {
    color: var(--accent); background: rgba(0,255,178,0.08);
    border-color: rgba(0,255,178,0.25); box-shadow: 0 0 16px rgba(0,255,178,0.08);
  }
  .auth-tab-icon { font-size: 18px; display: block; margin-bottom: 4px; }

  .auth-method-desc {
    padding: 14px 16px; border-radius: 10px; margin-bottom: 24px;
    background: rgba(0,255,178,0.04); border: 1px solid rgba(0,255,178,0.08);
    font-size: 12px; line-height: 1.6; color: var(--muted);
    font-family: 'JetBrains Mono', monospace;
  }
  .auth-method-desc a {
    color: var(--accent); text-decoration: none; font-weight: 500;
  }
  .auth-method-desc a:hover { text-decoration: underline; }

  .login-field { margin-bottom: 16px; }
  .login-field-label {
    font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px;
    color: var(--muted); margin-bottom: 6px; font-family: 'JetBrains Mono', monospace;
  }
  .login-input {
    width: 100%; padding: 12px 14px; border-radius: 10px;
    background: rgba(255,255,255,0.05); border: 1px solid var(--border);
    color: var(--text); font-family: 'JetBrains Mono', monospace; font-size: 13px;
    outline: none; transition: border-color 0.2s, box-shadow 0.2s;
  }
  .login-input::placeholder { color: rgba(90,100,128,0.6); }
  .login-input:focus {
    border-color: rgba(0,255,178,0.4); box-shadow: 0 0 16px rgba(0,255,178,0.08);
  }
  .login-input-hint {
    font-size: 10px; color: var(--muted); margin-top: 4px;
    font-family: 'JetBrains Mono', monospace;
  }

  .login-btn {
    width: 100%; padding: 14px; border-radius: 12px; font-size: 15px; font-weight: 800;
    cursor: pointer; border: none; font-family: 'Syne', sans-serif;
    background: linear-gradient(135deg, var(--accent), #00CC8E);
    color: #080B14; box-shadow: 0 0 30px rgba(0,255,178,0.3);
    transition: all 0.25s; margin-top: 8px; display: flex; align-items: center;
    justify-content: center; gap: 8px;
  }
  .login-btn:hover:not(:disabled) {
    box-shadow: 0 0 50px rgba(0,255,178,0.5); transform: translateY(-2px);
  }
  .login-btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }

  .login-error {
    padding: 12px 14px; border-radius: 10px; margin-bottom: 16px;
    background: rgba(255,107,157,0.08); border: 1px solid rgba(255,107,157,0.2);
    color: var(--accent3); font-size: 12px; font-family: 'JetBrains Mono', monospace;
    display: flex; align-items: flex-start; gap: 8px; line-height: 1.5;
  }

  .login-divider {
    display: flex; align-items: center; gap: 14px; margin: 24px 0 20px;
    font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: 1px;
    font-family: 'JetBrains Mono', monospace;
  }
  .login-divider::before, .login-divider::after {
    content: ''; flex: 1; height: 1px; background: var(--border);
  }

  .env-fallback-btn {
    width: 100%; padding: 12px; border-radius: 10px; font-size: 13px; font-weight: 600;
    cursor: pointer; border: 1px solid var(--border); font-family: 'Syne', sans-serif;
    background: rgba(255,255,255,0.04); color: var(--text);
    transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px;
  }
  .env-fallback-btn:hover { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.15); }

  .login-footer {
    text-align: center; margin-top: 24px; font-size: 11px; color: var(--muted);
    font-family: 'JetBrains Mono', monospace; line-height: 1.6;
  }
  .login-footer a { color: var(--accent); text-decoration: none; }
  .login-footer a:hover { text-decoration: underline; }

  .logout-btn {
    width: 100%; padding: 8px 12px; border-radius: 8px; font-size: 11px; font-weight: 600;
    cursor: pointer; border: 1px solid rgba(255,107,157,0.2);
    font-family: 'JetBrains Mono', monospace; margin-top: 10px;
    background: rgba(255,107,157,0.06); color: var(--accent3);
    transition: all 0.2s;
  }
  .logout-btn:hover { background: rgba(255,107,157,0.12); border-color: rgba(255,107,157,0.35); }

  .password-toggle {
    position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
    background: none; border: none; color: var(--muted); cursor: pointer;
    font-size: 14px; padding: 4px; transition: color 0.2s;
  }
  .password-toggle:hover { color: var(--text); }
  .login-field-input-wrap { position: relative; }

  /* ── OLLAMA STYLES ── */
  .ollama-provider-tabs {
    display: flex;
    gap: 8px;
    background: rgba(255, 255, 255, 0.05);
    padding: 6px;
    border-radius: 12px;
    border: 1px solid var(--border);
    margin-top: 8px;
  }
  .ollama-provider-tab {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: var(--muted);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  }
  .ollama-provider-tab.active {
    background: rgba(255, 255, 255, 0.08);
    color: var(--text);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }
  .ollama-status-card {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 14px;
    position: relative;
    overflow: hidden;
  }
  .ollama-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--muted);
    transition: all 0.3s ease;
  }
  .ollama-dot.online {
    background: var(--accent);
    box-shadow: 0 0 10px var(--accent);
  }
  .ollama-dot.offline {
    background: var(--accent3);
    box-shadow: 0 0 10px var(--accent3);
  }
  .ollama-model-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-radius: 8px;
    margin-top: 4px;
    cursor: pointer;
    background: transparent;
    border: 1px solid transparent;
    transition: all 0.2s ease;
  }
  .ollama-model-item:hover {
    background: rgba(255, 255, 255, 0.04);
  }
  .ollama-model-item.active {
    background: rgba(0, 255, 178, 0.05);
    border-color: rgba(0, 255, 178, 0.15);
  }

  /* ── OVERRIDES & ADJUSTMENTS ── */
  .badge-gold { background: rgba(255, 215, 0, 0.1); color: var(--accent2); border: 1px solid rgba(255, 215, 0, 0.2); }
  .badge-red { background: rgba(255, 107, 157, 0.1); color: var(--accent3); border: 1px solid rgba(255, 107, 157, 0.2); }

  @media (max-width: 560px) {
    .login-card { padding: 28px 20px; }
    .auth-tabs { grid-template-columns: repeat(2, 1fr); }
    .auth-tab { font-size: 10px; }
  }

  /* ── RESPONSIVE OVERRIDES ── */
  @media (max-width: 1024px) {
    .sidebar { width: 80px; padding: 20px 12px; }
    .logo-text, .logo-sub, .nav-item span:not(.nav-icon), .sidebar-footer { display: none; }
    .main { margin-left: 80px; }
  }
`;
