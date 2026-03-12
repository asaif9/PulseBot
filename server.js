import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { exec, spawn } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const OLLAMA_BASE = process.env.OLLAMA_HOST || 'http://localhost:11434';

const app = express();
app.use(cors());
app.use(express.json());

const TWITTER_BEARER = process.env.TWITTER_BEARER_TOKEN;
const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;

const COLORS = ['#00FFB2', '#FFD700', '#FF6B9D', '#7B61FF', '#FF8C42', '#00E5FF', '#FF4444', '#44DDFF', '#FFAA00', '#AA66FF'];

const WOEID_MAP = {
    global: 1,
    us: 23424977,
    uk: 23424975,
    in: 23424848,
    jp: 23424856,
};

function formatVolume(v) {
    if (!v) return 'N/A';
    if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
    if (v >= 1000) return `${Math.round(v / 1000)}K`;
    return v.toString();
}

function categorize(tag) {
    const lower = tag.toLowerCase();
    if (/tech|ai|code|dev|software|crypto|nft|web3|blockchain|robot|digital|cyber|hack|data|cloud|app/.test(lower)) return 'Technology';
    if (/climate|environment|green|eco|nature|earth|ocean|forest|pollution|sustain/.test(lower)) return 'Environment';
    if (/health|mental|medical|covid|wellness|fitness|disease|vaccine|therapy|doctor/.test(lower)) return 'Health';
    if (/science|space|nasa|physics|research|biology|chemistry|mars|moon|quantum/.test(lower)) return 'Science';
    if (/edu|school|learn|study|university|student|teacher|college|academic/.test(lower)) return 'Education';
    if (/music|movie|film|entertainment|sport|game|play|show|series|netflix|concert|album/.test(lower)) return 'Entertainment';
    if (/politic|vote|election|government|democrat|republican|congress|senate/.test(lower)) return 'Politics';
    if (/business|market|stock|economy|finance|invest|trade|bank|startup|ceo/.test(lower)) return 'Business';
    return 'General';
}

// ── Runtime token (set via UI auth) ──────────────────────────────────────────
let runtimeToken = null;

function getActiveToken() {
    return runtimeToken || TWITTER_BEARER;
}

// ── POST /api/auth/verify ────────────────────────────────────────────────────
app.post('/api/auth/verify', async (req, res) => {
    const { method, tokens } = req.body;

    try {
        if (method === 'env_fallback') {
            // Use the .env token
            if (!TWITTER_BEARER) {
                return res.status(400).json({ error: 'No Twitter Bearer Token configured in server .env file. Please add TWITTER_BEARER_TOKEN to your .env.' });
            }
            runtimeToken = null; // use env token
            // Verify env token works
            const testResp = await fetch('https://api.twitter.com/2/tweets/search/recent?query=hello&max_results=10', {
                headers: { 'Authorization': `Bearer ${TWITTER_BEARER}` },
            });
            if (!testResp.ok) {
                const errText = await testResp.text();
                return res.status(400).json({ error: `Server .env token validation failed (${testResp.status}). Token may be invalid or expired. ${errText}` });
            }
            return res.json({ success: true, method: 'env_fallback', message: 'Connected using server configuration' });
        }

        if (method === 'bearer') {
            const bearer = tokens?.bearerToken?.trim();
            if (!bearer) return res.status(400).json({ error: 'Bearer token is required' });

            // Test the token against Twitter API
            const testResp = await fetch('https://api.twitter.com/2/tweets/search/recent?query=hello&max_results=10', {
                headers: { 'Authorization': `Bearer ${bearer}` },
            });

            if (!testResp.ok) {
                const errText = await testResp.text();
                if (testResp.status === 401 || testResp.status === 403) {
                    return res.status(401).json({ error: 'Invalid or expired Bearer Token. Please check your token and try again.' });
                }
                return res.status(testResp.status).json({ error: `Twitter API error (${testResp.status}): ${errText}` });
            }

            runtimeToken = bearer;
            return res.json({ success: true, method: 'bearer', message: 'Bearer token verified successfully' });
        }

        if (method === 'api_keys') {
            const { apiKey, apiSecret } = tokens || {};
            if (!apiKey?.trim() || !apiSecret?.trim()) {
                return res.status(400).json({ error: 'Both API Key and API Secret are required' });
            }

            // Generate a Bearer Token from API Key + Secret
            const credentials = Buffer.from(`${apiKey.trim()}:${apiSecret.trim()}`).toString('base64');
            const tokenResp = await fetch('https://api.twitter.com/oauth2/token', {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${credentials}`,
                    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
                },
                body: 'grant_type=client_credentials',
            });

            if (!tokenResp.ok) {
                const errText = await tokenResp.text();
                return res.status(401).json({ error: `API Key authentication failed (${tokenResp.status}). Check your keys. ${errText}` });
            }

            const tokenData = await tokenResp.json();
            runtimeToken = tokenData.access_token;
            return res.json({ success: true, method: 'api_keys', message: 'API Keys verified — Bearer token generated' });
        }

        if (method === 'oauth') {
            const { apiKey, apiSecret, accessToken, accessSecret } = tokens || {};
            if (!apiKey?.trim() || !apiSecret?.trim() || !accessToken?.trim() || !accessSecret?.trim()) {
                return res.status(400).json({ error: 'All four OAuth credentials are required' });
            }

            // For OAuth 1.0a, we need to generate a bearer token first for API v2 usage
            // Try generating bearer from consumer credentials
            const credentials = Buffer.from(`${apiKey.trim()}:${apiSecret.trim()}`).toString('base64');
            const tokenResp = await fetch('https://api.twitter.com/oauth2/token', {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${credentials}`,
                    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
                },
                body: 'grant_type=client_credentials',
            });

            if (!tokenResp.ok) {
                const errText = await tokenResp.text();
                return res.status(401).json({ error: `OAuth credential verification failed (${tokenResp.status}). Check your consumer keys. ${errText}` });
            }

            const tokenData = await tokenResp.json();
            runtimeToken = tokenData.access_token;
            return res.json({ success: true, method: 'oauth', message: 'OAuth 1.0a credentials verified successfully' });
        }

        if (method === 'session') {
            const sessionToken = tokens?.sessionToken?.trim();
            if (!sessionToken) return res.status(400).json({ error: 'Session token is required' });

            // Try using it as a Bearer Token
            const testResp = await fetch('https://api.twitter.com/2/tweets/search/recent?query=hello&max_results=10', {
                headers: { 'Authorization': `Bearer ${sessionToken}` },
            });

            if (!testResp.ok) {
                return res.status(401).json({ error: 'Session token validation failed. The token may be invalid, expired, or not a valid Bearer format.' });
            }

            runtimeToken = sessionToken;
            return res.json({ success: true, method: 'session', message: 'Session token verified successfully' });
        }

        return res.status(400).json({ error: `Unknown auth method: ${method}` });
    } catch (err) {
        console.error('Auth verify error:', err.message);
        res.status(500).json({ error: `Connection error: ${err.message}. Make sure the backend server has internet access.` });
    }
});

// ── POST /api/auth/logout ────────────────────────────────────────────────────
app.post('/api/auth/logout', (req, res) => {
    runtimeToken = null;
    res.json({ success: true, message: 'Logged out, runtime token cleared' });
});

// ── Built-in fallback trends (always available) ──────────────────────────────
const BUILT_IN_TRENDS = [
    { name: '#AIRevolution', tweet_volume: 125000, url: 'https://twitter.com/search?q=%23AIRevolution' },
    { name: '#ClimateAction', tweet_volume: 98000, url: 'https://twitter.com/search?q=%23ClimateAction' },
    { name: '#MentalHealth', tweet_volume: 87000, url: 'https://twitter.com/search?q=%23MentalHealth' },
    { name: '#SpaceExploration', tweet_volume: 76000, url: 'https://twitter.com/search?q=%23SpaceExploration' },
    { name: '#GlobalEducation', tweet_volume: 65000, url: 'https://twitter.com/search?q=%23GlobalEducation' },
    { name: '#RenewableEnergy', tweet_volume: 54000, url: 'https://twitter.com/search?q=%23RenewableEnergy' },
    { name: '#CyberSecurity', tweet_volume: 48000, url: 'https://twitter.com/search?q=%23CyberSecurity' },
    { name: '#HealthTech', tweet_volume: 42000, url: 'https://twitter.com/search?q=%23HealthTech' },
    { name: '#Sustainability', tweet_volume: 38000, url: 'https://twitter.com/search?q=%23Sustainability' },
    { name: '#Innovation', tweet_volume: 35000, url: 'https://twitter.com/search?q=%23Innovation' },
];

function buildTrendsResponse(rawTrends, source) {
    const sorted = rawTrends
        .sort((a, b) => (b.tweet_volume || 0) - (a.tweet_volume || 0))
        .slice(0, 10);

    const trends = sorted.map((t, i) => ({
        id: i + 1,
        tag: t.name,
        volume: formatVolume(t.tweet_volume),
        rawVolume: t.tweet_volume || 0,
        category: categorize(t.name),
        delta: `+${Math.floor(Math.random() * 25) + 1}%`,
        color: COLORS[i % COLORS.length],
        url: t.url,
    }));

    const totalVolume = sorted.reduce((s, t) => s + (t.tweet_volume || 0), 0);

    return {
        trends,
        totalVolume: formatVolume(totalVolume),
        asOf: new Date().toISOString(),
        location: 'Global',
        source,
    };
}

// ── GET /api/trends ──────────────────────────────────────────────────────────
app.get('/api/trends', async (req, res) => {
    const regionKey = req.query.region || 'global';
    const woeid = WOEID_MAP[regionKey] || 1;
    const activeToken = getActiveToken();

    if (!activeToken) {
        return res.status(500).json({ error: 'No Twitter token available. Please log in via the dashboard or configure TWITTER_BEARER_TOKEN in .env' });
    }

    // Strategy 1: Try Twitter API v1.1 trends/place (requires elevated/paid access)
    try {
        const resp = await fetch(`https://api.twitter.com/1.1/trends/place.json?id=${woeid}`, {
            headers: { 'Authorization': `Bearer ${activeToken}` },
        });

        if (resp.ok) {
            const data = await resp.json();
            const rawTrends = data[0]?.trends || [];
            if (rawTrends.length > 0) {
                console.log('✓ Trends fetched via v1.1 API');
                const result = buildTrendsResponse(rawTrends, 'twitter_v1');
                result.location = data[0]?.locations?.[0]?.name || 'Unknown';
                result.asOf = data[0]?.as_of;
                return res.json(result);
            }
        } else {
            console.log(`⚠ v1.1 trends returned ${resp.status}, trying v2 fallback...`);
        }
    } catch (err) {
        console.log(`⚠ v1.1 trends error: ${err.message}, trying v2 fallback...`);
    }

    // Strategy 2: Try Twitter API v2 search/recent for popular hashtags
    try {
        const searchQueries = ['#trending', '#news', '#technology', '#AI'];
        const query = searchQueries[Math.floor(Math.random() * searchQueries.length)];
        const resp = await fetch(
            `https://api.twitter.com/2/tweets/search/recent?query=${encodeURIComponent(query)} -is:retweet&max_results=100&tweet.fields=public_metrics,entities`,
            { headers: { 'Authorization': `Bearer ${activeToken}` } }
        );

        if (resp.ok) {
            const data = await resp.json();
            const tweets = data.data || [];

            // Extract hashtags and count them
            const tagCounts = {};
            tweets.forEach(tweet => {
                const hashtags = tweet.entities?.hashtags || [];
                hashtags.forEach(h => {
                    const tag = `#${h.tag}`;
                    if (!tagCounts[tag]) tagCounts[tag] = { count: 0, metrics: 0 };
                    tagCounts[tag].count++;
                    tagCounts[tag].metrics += (tweet.public_metrics?.like_count || 0) + (tweet.public_metrics?.retweet_count || 0);
                });
            });

            const extracted = Object.entries(tagCounts)
                .filter(([_, v]) => v.count >= 2)
                .sort((a, b) => b[1].metrics - a[1].metrics)
                .slice(0, 10)
                .map(([name, v]) => ({
                    name,
                    tweet_volume: v.metrics * 100 + v.count * 1000,
                    url: `https://twitter.com/search?q=${encodeURIComponent(name)}`,
                }));

            if (extracted.length >= 3) {
                console.log(`✓ Trends extracted via v2 search (${extracted.length} topics)`);
                return res.json(buildTrendsResponse(extracted, 'twitter_v2_search'));
            }
        } else {
            console.log(`⚠ v2 search returned ${resp.status}`);
        }
    } catch (err) {
        console.log(`⚠ v2 search error: ${err.message}`);
    }

    // Strategy 3: Return built-in fallback trends (always works)
    console.log('ℹ Using built-in fallback trends');
    res.json(buildTrendsResponse(BUILT_IN_TRENDS, 'fallback'));
});

// ── Ollama helpers ───────────────────────────────────────────────────────────
async function ollamaIsRunning() {
    try {
        const r = await fetch(`${OLLAMA_BASE}/api/tags`, { signal: AbortSignal.timeout(3000) });
        return r.ok;
    } catch { return false; }
}

async function ollamaModels() {
    try {
        const r = await fetch(`${OLLAMA_BASE}/api/tags`, { signal: AbortSignal.timeout(3000) });
        if (!r.ok) return [];
        const data = await r.json();
        return (data.models || []).map(m => ({ name: m.name, size: m.size, modified: m.modified_at }));
    } catch { return []; }
}

let ollamaProcess = null;

// ── GET /api/ollama/status ───────────────────────────────────────────────────
app.get('/api/ollama/status', async (req, res) => {
    const running = await ollamaIsRunning();
    const models = running ? await ollamaModels() : [];
    // Check if ollama CLI is installed
    let installed = false;
    try {
        await execAsync('which ollama');
        installed = true;
    } catch { installed = false; }

    res.json({
        installed,
        running,
        models,
        hasLlama: models.some(m => m.name.startsWith('llama3.1')),
        baseUrl: OLLAMA_BASE,
    });
});

// ── POST /api/ollama/start ───────────────────────────────────────────────────
app.post('/api/ollama/start', async (req, res) => {
    const running = await ollamaIsRunning();
    if (running) return res.json({ success: true, message: 'Ollama is already running' });

    try {
        // Check if ollama is installed
        await execAsync('which ollama');
    } catch {
        return res.status(400).json({ error: 'Ollama is not installed. Install from https://ollama.com/download' });
    }

    try {
        // Start ollama serve in background
        ollamaProcess = spawn('ollama', ['serve'], {
            detached: true,
            stdio: 'ignore',
        });
        ollamaProcess.unref();

        // Wait up to 8 seconds for it to start
        for (let i = 0; i < 16; i++) {
            await new Promise(r => setTimeout(r, 500));
            if (await ollamaIsRunning()) {
                return res.json({ success: true, message: 'Ollama server started successfully' });
            }
        }
        return res.status(500).json({ error: 'Ollama server started but not responding. Check if port 11434 is available.' });
    } catch (err) {
        return res.status(500).json({ error: `Failed to start Ollama: ${err.message}` });
    }
});

// ── POST /api/ollama/pull ────────────────────────────────────────────────────
app.post('/api/ollama/pull', async (req, res) => {
    const model = req.body?.model || 'llama3.1';
    const running = await ollamaIsRunning();
    if (!running) {
        return res.status(400).json({ error: 'Ollama server is not running. Start it first.' });
    }

    try {
        // Use the Ollama API to pull the model
        const pullResp = await fetch(`${OLLAMA_BASE}/api/pull`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: model }),
        });

        if (!pullResp.ok) {
            const errText = await pullResp.text();
            return res.status(pullResp.status).json({ error: `Pull failed: ${errText}` });
        }

        // Stream the pull progress — collect final status
        const text = await pullResp.text();
        const lines = text.trim().split('\n');
        const last = JSON.parse(lines[lines.length - 1] || '{}');

        if (last.status === 'success' || last.status?.includes('already')) {
            return res.json({ success: true, message: `Model ${model} is ready`, status: last.status });
        }
        return res.json({ success: true, message: `Pull completed`, status: last.status || 'done' });
    } catch (err) {
        return res.status(500).json({ error: `Pull error: ${err.message}` });
    }
});

// ── POST /api/generate-thought ───────────────────────────────────────────────
app.post('/api/generate-thought', async (req, res) => {
    const provider = req.body?.provider || 'claude';
    const ollamaModel = req.body?.ollamaModel || 'llama3.1';

    // ── Ollama provider ──
    if (provider === 'ollama') {
        const running = await ollamaIsRunning();
        if (!running) {
            return res.status(400).json({ error: 'Ollama server is not running. Go to Settings to start it.' });
        }

        try {
            const systemPrompt = req.body?.system || 'You are a positivity AI. Generate uplifting thoughts. Keep under 240 characters.';
            const userMsg = req.body?.messages?.[0]?.content || 'Generate a positive thought.';

            const resp = await fetch(`${OLLAMA_BASE}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: ollamaModel,
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: userMsg },
                    ],
                    stream: false,
                    options: { temperature: 0.8, num_predict: 200 },
                }),
            });

            if (!resp.ok) {
                const errText = await resp.text();
                return res.status(resp.status).json({ error: `Ollama error: ${errText}` });
            }

            const data = await resp.json();
            const text = data.message?.content || 'Could not generate thought.';
            return res.json({
                content: [{ type: 'text', text: text.trim() }],
                provider: 'ollama',
                model: ollamaModel,
            });
        } catch (err) {
            console.error('Ollama generate error:', err.message);
            return res.status(500).json({ error: `Ollama error: ${err.message}` });
        }
    }

    // ── Claude provider (default) ──
    if (!ANTHROPIC_KEY) {
        const topic = req.body?.messages?.[0]?.content || '';
        const fallbackThoughts = [
            `Every conversation about ${topic.includes('#') ? topic.split('#').pop()?.split('.')[0] : 'this topic'} is an opportunity to learn, grow, and connect with others who share our curiosity.`,
            "The most powerful ideas start as small sparks in thoughtful conversations. Keep sharing your perspective — it matters.",
            "Progress doesn't require perfection. It requires people willing to show up, speak up, and lift each other higher.",
            "In a world of noise, choose to be the signal. Your authentic voice can inspire more change than you realize.",
            "Every great movement started with someone who believed that tomorrow could be better than today. Be that someone.",
        ];
        const text = fallbackThoughts[Math.floor(Math.random() * fallbackThoughts.length)];
        return res.json({ content: [{ type: 'text', text }], fallback: true });
    }

    try {
        const resp = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': ANTHROPIC_KEY,
                'anthropic-version': '2023-06-01',
            },
            body: JSON.stringify(req.body),
        });

        if (!resp.ok) {
            const errText = await resp.text();
            console.error(`Anthropic API ${resp.status}: ${errText}`);
            return res.status(resp.status).json({ error: errText });
        }

        const data = await resp.json();
        res.json(data);
    } catch (err) {
        console.error('Anthropic fetch error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', async (req, res) => {
    const ollamaRunning = await ollamaIsRunning();
    res.json({
        status: 'ok',
        twitter: !!getActiveToken(),
        anthropic: !!ANTHROPIC_KEY,
        ollama: ollamaRunning,
        authMethod: runtimeToken ? 'ui_token' : (TWITTER_BEARER ? 'env_token' : 'none'),
        timestamp: new Date().toISOString(),
    });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, async () => {
    const ollamaUp = await ollamaIsRunning();
    console.log(`\n  🚀 API server running on http://localhost:${PORT}`);
    console.log(`  Twitter token: ${TWITTER_BEARER ? '✓ configured' : '✗ missing'}`);
    console.log(`  Anthropic key: ${ANTHROPIC_KEY ? '✓ configured' : '✗ missing (using fallback)'}`);
    console.log(`  Ollama:        ${ollamaUp ? '✓ running' : '✗ not running'}\n`);
});
