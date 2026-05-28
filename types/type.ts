export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  html_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  email: string | null;
  hireable: boolean | null;
  bio: string | null;
  twitter_username: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  size: number;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  topics: string[];
  fork: boolean;
  archived: boolean;
  visibility: string;
}

export interface AnalyticsData {
  user: GitHubUser;
  repos: GitHubRepo[];
  languageStats: Record<string, number>;
  commitActivity: { week: string; count: number }[];
  repoActivity: { month: string; count: number }[];
  topRepos: GitHubRepo[];
  totalStars: number;
  totalForks: number;
  accountAgeDays: number;
  activityScore: number;
}