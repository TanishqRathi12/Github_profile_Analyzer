import prisma from '../prisma/prisma';
import { AnalyticsData } from "../types/type";

export async function saveAnalytics(data: AnalyticsData): Promise<void> {
  const { user, repos, languageStats, commitActivity, repoActivity, topRepos } = data;
  const topRepoIds = new Set(topRepos.map((r) => r.id));

  // Upsert the profile
  const profile = await prisma.githubProfile.upsert({
    where: { githubId: user.id },
    update: {
      login: user.login.toLowerCase(),
      avatarUrl: user.avatar_url,
      htmlUrl: user.html_url,
      name: user.name,
      company: user.company,
      blog: user.blog,
      location: user.location,
      email: user.email,
      hireable: user.hireable,
      bio: user.bio,
      twitterUsername: user.twitter_username,
      publicRepos: user.public_repos,
      publicGists: user.public_gists,
      followers: user.followers,
      following: user.following,
      accountCreatedAt: new Date(user.created_at),
      accountUpdatedAt: new Date(user.updated_at),
      totalStars: data.totalStars,
      totalForks: data.totalForks,
      accountAgeDays: data.accountAgeDays,
      activityScore: data.activityScore,
      fetchedAt: new Date(),
    },
    create: {
      githubId: user.id,
      login: user.login,
      avatarUrl: user.avatar_url,
      htmlUrl: user.html_url,
      name: user.name,
      company: user.company,
      blog: user.blog,
      location: user.location,
      email: user.email,
      hireable: user.hireable,
      bio: user.bio,
      twitterUsername: user.twitter_username,
      publicRepos: user.public_repos,
      publicGists: user.public_gists,
      followers: user.followers,
      following: user.following,
      accountCreatedAt: new Date(user.created_at),
      accountUpdatedAt: new Date(user.updated_at),
      totalStars: data.totalStars,
      totalForks: data.totalForks,
      accountAgeDays: data.accountAgeDays,
      activityScore: data.activityScore,
    },
  });

  await Promise.all(
    repos.map((repo) =>
      prisma.repo.upsert({
        where: { profileId_githubRepoId: { profileId: profile.id, githubRepoId: repo.id } },
        update: {
          name: repo.name,
          fullName: repo.full_name,
          description: repo.description,
          htmlUrl: repo.html_url,
          language: repo.language,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          watchers: repo.watchers_count,
          openIssues: repo.open_issues_count,
          size: repo.size,
          topics: repo.topics,
          isFork: repo.fork,
          isArchived: repo.archived,
          visibility: repo.visibility,
          isTopRepo: topRepoIds.has(repo.id),
          repoCreatedAt: new Date(repo.created_at),
          repoUpdatedAt: new Date(repo.updated_at),
          pushedAt: new Date(repo.pushed_at),
        },
        create: {
          profileId: profile.id,
          githubRepoId: repo.id,
          name: repo.name,
          fullName: repo.full_name,
          description: repo.description,
          htmlUrl: repo.html_url,
          language: repo.language,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          watchers: repo.watchers_count,
          openIssues: repo.open_issues_count,
          size: repo.size,
          topics: repo.topics,
          isFork: repo.fork,
          isArchived: repo.archived,
          visibility: repo.visibility,
          isTopRepo: topRepoIds.has(repo.id),
          repoCreatedAt: new Date(repo.created_at),
          repoUpdatedAt: new Date(repo.updated_at),
          pushedAt: new Date(repo.pushed_at),
        },
      })
    )
  );

  // Upsert language stats
  await Promise.all(
    Object.entries(languageStats).map(([language, count]) =>
      prisma.languageStat.upsert({
        where: { profileId_language: { profileId: profile.id, language } },
        update: { count },
        create: { profileId: profile.id, language, count },
      })
    )
  );

  // Upsert commit activity
  await Promise.all(
    commitActivity.map(({ week, count }) =>
      prisma.commitActivity.upsert({
        where: { profileId_week: { profileId: profile.id, week } },
        update: { count },
        create: { profileId: profile.id, week, count },
      })
    )
  );

  // Upsert repo activity
  await Promise.all(
    repoActivity.map(({ month, count }) =>
      prisma.repoActivity.upsert({
        where: { profileId_month: { profileId: profile.id, month } },
        update: { count },
        create: { profileId: profile.id, month, count },
      })
    )
  );
}

export async function getStoredAnalytics(username: string): Promise<AnalyticsData | null> {
  const profile = await prisma.githubProfile.findUnique({
    where: { login: username.toLowerCase() },
    include: {
      repos: true,
      languageStats: true,
      commitActivity: true,
      repoActivity: true,
    },
  });
  if (!profile) return null;

  const toRepo = (r: any) => ({
    id: r.githubRepoId,
    name: r.name,
    full_name: r.fullName,
    description: r.description,
    html_url: r.htmlUrl,
    language: r.language,
    stargazers_count: r.stars,
    forks_count: r.forks,
    watchers_count: r.watchers,
    open_issues_count: r.openIssues,
    size: r.size,
    topics: r.topics,
    fork: r.isFork,
    archived: r.isArchived,
    visibility: r.visibility,
    created_at: r.repoCreatedAt.toISOString(),
    updated_at: r.repoUpdatedAt.toISOString(),
    pushed_at: r.pushedAt.toISOString(),
  });

  const repos = profile.repos.map(toRepo);

  return {
    user: {
      login: profile.login,
      id: profile.githubId,
      avatar_url: profile.avatarUrl,
      html_url: profile.htmlUrl,
      name: profile.name,
      company: profile.company,
      blog: profile.blog,
      location: profile.location,
      email: profile.email,
      hireable: profile.hireable,
      bio: profile.bio,
      twitter_username: profile.twitterUsername,
      public_repos: profile.publicRepos,
      public_gists: profile.publicGists,
      followers: profile.followers,
      following: profile.following,
      created_at: profile.accountCreatedAt.toISOString(),
      updated_at: profile.accountUpdatedAt.toISOString(),
    },
    repos,
    topRepos: profile.repos.filter((r:{ isTopRepo: boolean }) => r.isTopRepo).map(toRepo),
    languageStats: Object.fromEntries(profile.languageStats.map((l) => [l.language, l.count])),
    commitActivity: profile.commitActivity.map((c: { week: string; count: number }) => ({ week: c.week, count: c.count })),
    repoActivity: profile.repoActivity.map((r: { month: string; count: number }) => ({ month: r.month, count: r.count })),
    totalStars: profile.totalStars,
    totalForks: profile.totalForks,
    accountAgeDays: profile.accountAgeDays,
    activityScore: profile.activityScore,
  };
}
