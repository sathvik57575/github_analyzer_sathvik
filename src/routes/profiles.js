const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/profileController');

/*
   POST /api/profiles/analyze/:username
   Fetch from GitHub, compute insights, store in DB
   ?refresh=true,  re-analyze even if already stored
 */
router.post('/analyze/:username', ctrl.analyzeUser);

/*
   GET /api/profiles
   List all analyzed profiles (paginated)
   page, limit, sort (analyzed_at|username|followers|overall_score), order (ASC|DESC)
 */
router.get('/', ctrl.listProfiles);

/*
   GET /api/profiles/:username
   Full profile data (profile + stats + languages + repos + scores)
 */
router.get('/:username', ctrl.getProfile);

/*
   GET /api/profiles/:username/languages
   Language breakdown for a profile
 */
router.get('/:username/languages', ctrl.getLanguages);

/*
   GET /api/profiles/:username/repos
   Top repositories for a profile
 */
router.get('/:username/repos', ctrl.getTopRepos);

/*
   GET /api/profiles/:username/scores
   Analysis scores for a profile
 */
router.get('/:username/scores', ctrl.getScores);

/*
   DELETE /api/profiles/:username
   Remove a profile and all related data
 */
router.delete('/:username', ctrl.deleteProfile);

module.exports = router;
