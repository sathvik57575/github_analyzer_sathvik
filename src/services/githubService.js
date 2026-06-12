const axios = require('axios');
require('dotenv').config();

const githubClient = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(process.env.GITHUB_TOKEN && {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
    }),
  },
  timeout: 15000,
});

/*
  Fetch a user's public profile
 */
async function fetchUserProfile(username) {
  const { data } = await githubClient.get(`/users/${username}`);
  return data;
}

/*
Fetch all public repos (handles pagination automatically)
 */
async function fetchUserRepos(username) {
  const repos = [];
  let page = 1;
  const perPage = 100;

  while (true) {
    const { data } = await githubClient.get(`/users/${username}/repos`, {
      params: { per_page: perPage, page, type: 'owner', sort: 'pushed' },
    });
    repos.push(...data);
    if (data.length < perPage) break;
    page++;
  }

  return repos;
}

module.exports = { fetchUserProfile, fetchUserRepos };
