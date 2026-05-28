import axios from "axios";
import { GitHubUser, GitHubRepo, AnalyticsData } from "../types/type";

const BASE = "https://api.github.com";

function makeHeaders() {
  const token = process.env.GITHUB_TOKEN;
  return token
    ? { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" }
    : { Accept: "application/vnd.github+json" };
}

export async function fetchUser(username: string): Promise<GitHubUser> {
  const { data } = await axios.get(`${BASE}/users/${username}`, {
    headers: makeHeaders(),
  });
  return data;
}

export async function fetchRepos(username: string): Promise<GitHubRepo[]> {
  const repos: GitHubRepo[] = [];
  let page = 1;
  while (true) {
    const { data } = await axios.get(`${BASE}/users/${username}/repos`, {
      headers: makeHeaders(),
      params: { per_page: 100, page, sort: "updated" },
    });
    if (!data.length) break;
    repos.push(...data);
    if (data.length < 100) break;
    page++;
  }
  return repos;
}

function computeLanguageStats(repos: GitHubRepo[]): Record<string, number> {
  return repos.reduce((acc, repo) => {
    if (repo.language) acc[repo.language] = (acc[repo.language] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);
}

function computeRepoActivity(repos: GitHubRepo[]): { month: string; count: number }[] {
  const counts: Record<string, number> = {};
  repos.forEach((repo) => {
    const d = new Date(repo.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    counts[key] = (counts[key] ?? 0) + 1;
  });
  return Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([month, count]) => ({ month, count }));
}

function computeCommitActivity(repos: GitHubRepo[]): { week: string; count: number }[] {
  const counts: Record<string, number> = {};
  repos.forEach((repo) => {
    if (!repo.pushed_at) return;
    const d = new Date(repo.pushed_at);
    const day = d.getDay() || 7;
    d.setDate(d.getDate() + 1 - day);
    const key = d.toISOString().split("T")[0];
    counts[key] = (counts[key] ?? 0) + 1;
  });
  return Object.entries(counts)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-26)
    .map(([week, count]) => ({ week, count }));
}

function computeActivityScore(user: GitHubUser, repos: GitHubRepo[]): number {
  const recentPushes = repos.filter((r) => {
    const daysAgo = (Date.now() - new Date(r.pushed_at).getTime()) / 86_400_000;
    return daysAgo <= 90;
  }).length;
  const score =
    Math.min(user.public_repos / 50, 1) * 25 +
    Math.min(user.followers / 200, 1) * 20 +
    Math.min(recentPushes / 10, 1) * 30 +
    Math.min(repos.reduce((s, r) => s + r.stargazers_count, 0) / 500, 1) * 25;
  return Math.round(score);
}

export async function buildAnalytics(username: string): Promise<AnalyticsData> {
  const [user, repos] = await Promise.all([fetchUser(username), fetchRepos(username)]);

  const totalStars = repos.reduce((s, r) => s + r.stargazers_count, 0);
  const totalForks = repos.reduce((s, r) => s + r.forks_count, 0);
  const accountAgeDays = Math.floor(
    (Date.now() - new Date(user.created_at).getTime()) / 86_400_000
  );
  const topRepos = [...repos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 5);

  return {
    user,
    repos,
    languageStats: computeLanguageStats(repos),
    commitActivity: computeCommitActivity(repos),
    repoActivity: computeRepoActivity(repos),
    topRepos,
    totalStars,
    totalForks,
    accountAgeDays,
    activityScore: computeActivityScore(user, repos),
  };
}
