import express from 'express';
import githubService from '../services/githubService';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Store for OAuth states and tokens (in production, use Redis or database)
const oauthStates = new Map<string, { userId?: string; timestamp: number }>();
const userTokens = new Map<string, string>();
const scanResults = new Map<string, any>();

// Clean up expired states every hour
setInterval(() => {
  const now = Date.now();
  for (const [state, data] of oauthStates.entries()) {
    if (now - data.timestamp > 3600000) { // 1 hour
      oauthStates.delete(state);
    }
  }
}, 3600000);

/**
 * @swagger
 * /api/github/auth/url:
 *   get:
 *     summary: Get GitHub OAuth authorization URL
 *     tags: [GitHub]
 *     responses:
 *       200:
 *         description: OAuth authorization URL
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                 state:
 *                   type: string
 */
router.get('/auth/url', async (req, res) => {
  try {
    const state = uuidv4();
    oauthStates.set(state, { timestamp: Date.now() });
    
    const url = await githubService.getAuthorizationUrl(state);
    
    res.json({ url, state });
  } catch (error) {
    console.error('Error generating OAuth URL:', error);
    res.status(500).json({ error: 'Failed to generate OAuth URL' });
  }
});

/**
 * @swagger
 * /api/github/auth/callback:
 *   post:
 *     summary: Handle GitHub OAuth callback
 *     tags: [GitHub]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               code:
 *                 type: string
 *               state:
 *                 type: string
 *     responses:
 *       200:
 *         description: OAuth callback processed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 user:
 *                   type: object
 */
router.post('/auth/callback', async (req, res) => {
  try {
    const { code, state } = req.body;
    
    if (!code || !state) {
      return res.status(400).json({ error: 'Missing code or state parameter' });
    }
    
    // Verify state
    const stateData = oauthStates.get(state);
    if (!stateData) {
      return res.status(400).json({ error: 'Invalid or expired state parameter' });
    }
    
    // Exchange code for token
    const accessToken = await githubService.exchangeCodeForToken(code);
    
    // Get user info
    const user = await githubService.getUserInfo(accessToken);
    
    // Store token (in production, use proper session management)
    const sessionId = uuidv4();
    userTokens.set(sessionId, accessToken);
    
    // Clean up state
    oauthStates.delete(state);
    
    res.json({
      success: true,
      sessionId,
      user: {
        id: user.id,
        login: user.login,
        name: user.name,
        email: user.email,
        avatar_url: user.avatar_url,
      },
    });
  } catch (error) {
    console.error('Error handling OAuth callback:', error);
    res.status(500).json({ error: 'Failed to process OAuth callback' });
  }
});

/**
 * @swagger
 * /api/github/repos:
 *   get:
 *     summary: Get user's GitHub repositories
 *     tags: [GitHub]
 *     parameters:
 *       - in: header
 *         name: x-session-id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of repositories
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 */
router.get('/repos', async (req, res) => {
  try {
    const sessionId = req.headers['x-session-id'] as string;
    
    if (!sessionId) {
      return res.status(401).json({ error: 'Missing session ID' });
    }
    
    const accessToken = userTokens.get(sessionId);
    if (!accessToken) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
    
    const repos = await githubService.getUserRepos(accessToken);
    res.json(repos);
  } catch (error) {
    console.error('Error fetching repositories:', error);
    res.status(500).json({ error: 'Failed to fetch repositories' });
  }
});

/**
 * @swagger
 * /api/github/scan:
 *   post:
 *     summary: Scan a repository for classical cryptography
 *     tags: [GitHub]
 *     parameters:
 *       - in: header
 *         name: x-session-id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               repository:
 *                 type: string
 *                 description: Full repository name (owner/repo)
 *     responses:
 *       202:
 *         description: Scan started
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 scanId:
 *                   type: string
 *                 message:
 *                   type: string
 */
router.post('/scan', async (req, res) => {
  try {
    const sessionId = req.headers['x-session-id'] as string;
    const { repository } = req.body;
    
    if (!sessionId) {
      return res.status(401).json({ error: 'Missing session ID' });
    }
    
    if (!repository) {
      return res.status(400).json({ error: 'Missing repository parameter' });
    }
    
    const accessToken = userTokens.get(sessionId);
    if (!accessToken) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
    
    // Start scan asynchronously
    const scanId = uuidv4();
    scanResults.set(scanId, { status: 'running', startTime: new Date().toISOString() });
    
    // Run scan in background
    githubService.scanRepository(accessToken, repository)
      .then(result => {
        scanResults.set(scanId, { status: 'completed', result, completedTime: new Date().toISOString() });
      })
      .catch(error => {
        console.error('Scan error:', error);
        scanResults.set(scanId, { 
          status: 'failed', 
          error: error.message, 
          failedTime: new Date().toISOString() 
        });
      });
    
    res.status(202).json({
      scanId,
      message: 'Scan started successfully',
    });
  } catch (error) {
    console.error('Error starting scan:', error);
    res.status(500).json({ error: 'Failed to start scan' });
  }
});

/**
 * @swagger
 * /api/github/scan/{scanId}:
 *   get:
 *     summary: Get scan results
 *     tags: [GitHub]
 *     parameters:
 *       - in: path
 *         name: scanId
 *         required: true
 *         schema:
 *           type: string
 *       - in: header
 *         name: x-session-id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Scan results
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 */
router.get('/scan/:scanId', async (req, res) => {
  try {
    const sessionId = req.headers['x-session-id'] as string;
    const { scanId } = req.params;
    
    if (!sessionId) {
      return res.status(401).json({ error: 'Missing session ID' });
    }
    
    const accessToken = userTokens.get(sessionId);
    if (!accessToken) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
    
    const scanData = scanResults.get(scanId);
    if (!scanData) {
      return res.status(404).json({ error: 'Scan not found' });
    }
    
    res.json(scanData);
  } catch (error) {
    console.error('Error fetching scan results:', error);
    res.status(500).json({ error: 'Failed to fetch scan results' });
  }
});

/**
 * @swagger
 * /api/github/disconnect:
 *   post:
 *     summary: Disconnect GitHub integration
 *     tags: [GitHub]
 *     parameters:
 *       - in: header
 *         name: x-session-id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successfully disconnected
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 */
router.post('/disconnect', async (req, res) => {
  try {
    const sessionId = req.headers['x-session-id'] as string;
    
    if (!sessionId) {
      return res.status(401).json({ error: 'Missing session ID' });
    }
    
    // Remove token
    userTokens.delete(sessionId);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error disconnecting GitHub:', error);
    res.status(500).json({ error: 'Failed to disconnect GitHub' });
  }
});

export default router;
