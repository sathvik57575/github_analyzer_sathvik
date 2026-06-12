const { fetchUserProfile, fetchUserRepos } = require('../services/githubService');
const { computeLanguages, computeTopRepos, computeScores } = require('../services/analysisService');
const db = require('../services/dbService');
const res_ = require('../utils/response');

// POST /api/profiles/analyze/:username
async function analyzeUser(req, res) {
  const { username } = req.params;
  const forceRefresh = req.query.refresh === 'true';

  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(username)) {
    return res_.badRequest(res, 'Invalid GitHub username format');
  }

  try {
    if (!forceRefresh) {
      const existing = await db.profileExists(username);
      if (existing) {
        const data = await db.getProfileByUsername(username);
        return res_.success(res, data, 'Profile already analyzed. Use ?refresh=true to re-analyze.');
      }
    }

    let ghUser, ghRepos;
    try {
      [ghUser, ghRepos] = await Promise.all([
        fetchUserProfile(username),
        fetchUserRepos(username),
      ]);
    } catch (ghErr) {
      if (ghErr.response?.status === 404) return res_.notFound(res, `GitHub user "${username}" not found`);
      if (ghErr.response?.status === 403) return res_.error(res, 'GitHub API rate limit exceeded. Add a GITHUB_TOKEN.', 429);
      throw ghErr;
    }

    const languages = computeLanguages(ghRepos);
    const topRepos  = computeTopRepos(ghRepos);
    const scores    = computeScores(ghUser, ghRepos);

    const profileId = await db.upsertProfile(ghUser);
    await Promise.all([
      db.upsertRepos(profileId, topRepos),
      db.upsertScores(profileId, scores),
      db.upsertLanguages(profileId, languages),
    ]);

    const result = await db.getProfileByUsername(username);
    return res_.created(res, result, 'Profile analyzed and stored successfully');
  } catch (err) {
    console.error('[analyzeUser]', err);
    return res_.error(res, 'Failed to analyze profile', 500, err.message);
  }
}

// GET /api/profiles
async function listProfiles(req, res) {
  try {
    const data = await db.getAllProfiles();
    return res_.success(res, data);
  } catch (err) {
    console.error('[listProfiles]', err);
    return res_.error(res, 'Failed to fetch profiles');
  }
}

// GET /api/profiles/:username
async function getProfile(req, res) {
  try {
    const data = await db.getProfileByUsername(req.params.username);
    if (!data) return res_.notFound(res, `Profile "${req.params.username}" not found`);
    return res_.success(res, data);
  } catch (err) {
    console.error('[getProfile]', err);
    return res_.error(res, 'Failed to fetch profile');
  }
}

// DELETE /api/profiles/:username
async function deleteProfile(req, res) {
  try {
    const deleted = await db.deleteProfile(req.params.username);
    if (!deleted) return res_.notFound(res, `Profile "${req.params.username}" not found`);
    return res_.success(res, null, `Profile "${req.params.username}" deleted`);
  } catch (err) {
    console.error('[deleteProfile]', err);
    return res_.error(res, 'Failed to delete profile');
  }
}

// GET /api/profiles/:username/languages
async function getLanguages(req, res) {
  try {
    const data = await db.getProfileByUsername(req.params.username);
    if (!data) return res_.notFound(res, `Profile "${req.params.username}" not found`);
    return res_.success(res, { username: req.params.username, languages: data.languages });
  } catch (err) {
    return res_.error(res, 'Failed to fetch languages');
  }
}

// GET /api/profiles/:username/repos
async function getTopRepos(req, res) {
  try {
    const data = await db.getProfileByUsername(req.params.username);
    if (!data) return res_.notFound(res, `Profile "${req.params.username}" not found`);
    return res_.success(res, { username: req.params.username, repositories: data.repositories });
  } catch (err) {
    return res_.error(res, 'Failed to fetch repositories');
  }
}

// GET /api/profiles/:username/scores
async function getScores(req, res) {
  try {
    const data = await db.getProfileByUsername(req.params.username);
    if (!data) return res_.notFound(res, `Profile "${req.params.username}" not found`);
    return res_.success(res, { username: req.params.username, scores: data.scores });
  } catch (err) {
    return res_.error(res, 'Failed to fetch scores');
  }
}

module.exports = { analyzeUser, listProfiles, getProfile, deleteProfile, getLanguages, getTopRepos, getScores };
