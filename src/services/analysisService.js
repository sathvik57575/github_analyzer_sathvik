/**
 * Compute insights from raw GitHub data.
 */

function computeLanguages(repos) {
  const langMap = {};
  for (const repo of repos) {
    if (!repo.language) continue;
    langMap[repo.language] = (langMap[repo.language] || 0) + 1;
  }
  return Object.entries(langMap)
    .map(([language, repo_count]) => ({ language, repo_count }))
    .sort((a, b) => b.repo_count - a.repo_count);
}

function computeTopRepos(repos, limit = 5) {
  return repos
    .filter((r) => !r.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, limit)
    .map((r) => ({
      repo_name:   r.name,
      description: r.description || null,
      html_url:    r.html_url,
      language:    r.language || null,
      stars:       r.stargazers_count,
      forks:       r.forks_count,
    }));
}

function computeScores(user, repos) {
  const total_stars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const total_forks = repos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  // Simple overall score: followers + stars + forks (capped at 100)
  const raw = user.followers * 0.5 + total_stars * 0.3 + total_forks * 0.2;
  const overall_score = Math.min(parseFloat(raw.toFixed(2)), 100);

  return { total_stars, total_forks, overall_score };
}

module.exports = { computeLanguages, computeTopRepos, computeScores };
