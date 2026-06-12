const { pool } = require('../config/db');

async function upsertProfile(user) {
  await pool.execute(
    `INSERT INTO profiles
       (github_id, username, name, bio, avatar_url, profile_url, location,
        public_repos, followers, following, analyzed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE
       name          = VALUES(name),
       bio           = VALUES(bio),
       avatar_url    = VALUES(avatar_url),
       location      = VALUES(location),
       public_repos  = VALUES(public_repos),
       followers     = VALUES(followers),
       following     = VALUES(following),
       last_refreshed = NOW()`,
    [
      user.id, user.login, user.name || null, user.bio || null,
      user.avatar_url || null, user.html_url || null, user.location || null,
      user.public_repos || 0, user.followers || 0, user.following || 0,
    ]
  );

  const [[row]] = await pool.execute(
    'SELECT id FROM profiles WHERE username = ?', [user.login]
  );
  return row.id;
}

async function upsertRepos(profileId, repos) {
  await pool.execute('DELETE FROM repositories WHERE profile_id = ?', [profileId]);
  for (const r of repos) {
    await pool.execute(
      `INSERT INTO repositories (profile_id, repo_name, description, html_url, language, stars, forks)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [profileId, r.repo_name, r.description, r.html_url, r.language, r.stars, r.forks]
    );
  }
}

async function upsertScores(profileId, scores) {
  await pool.execute(
    `INSERT INTO scores (profile_id, total_stars, total_forks, overall_score)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       total_stars   = VALUES(total_stars),
       total_forks   = VALUES(total_forks),
       overall_score = VALUES(overall_score),
       computed_at   = NOW()`,
    [profileId, scores.total_stars, scores.total_forks, scores.overall_score]
  );
}

async function upsertLanguages(profileId, languages) {
  await pool.execute('DELETE FROM languages WHERE profile_id = ?', [profileId]);
  for (const l of languages) {
    await pool.execute(
      'INSERT INTO languages (profile_id, language, repo_count) VALUES (?, ?, ?)',
      [profileId, l.language, l.repo_count]
    );
  }
}

async function getProfileByUsername(username) {
  const [[profile]] = await pool.execute(
    'SELECT * FROM profiles WHERE username = ?', [username]
  );
  if (!profile) return null;

  const [[scores]] = await pool.execute(
    'SELECT * FROM scores WHERE profile_id = ?', [profile.id]
  );
  const [languages] = await pool.execute(
    'SELECT language, repo_count FROM languages WHERE profile_id = ? ORDER BY repo_count DESC', [profile.id]
  );
  const [repos] = await pool.execute(
    'SELECT * FROM repositories WHERE profile_id = ? ORDER BY stars DESC', [profile.id]
  );

  return { profile, scores: scores || null, languages, repositories: repos };
}

async function getAllProfiles() {
  const [rows] = await pool.execute(
    `SELECT p.id, p.username, p.name, p.avatar_url, p.location,
            p.public_repos, p.followers, p.following,
            p.analyzed_at, p.last_refreshed,
            s.overall_score
     FROM profiles p
     LEFT JOIN scores s ON s.profile_id = p.id
     ORDER BY p.analyzed_at DESC`
  );
  return rows;
}

async function profileExists(username) {
  const [[row]] = await pool.execute(
    'SELECT id FROM profiles WHERE username = ?', [username]
  );
  return row || null;
}

async function deleteProfile(username) {
  const [result] = await pool.execute(
    'DELETE FROM profiles WHERE username = ?', [username]
  );
  return result.affectedRows > 0;
}

module.exports = {
  upsertProfile, upsertRepos, upsertScores, upsertLanguages,
  getProfileByUsername, getAllProfiles, profileExists, deleteProfile,
};
