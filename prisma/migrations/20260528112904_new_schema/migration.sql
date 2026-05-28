/*
  Warnings:

  - You are about to drop the `GITHUB_PROFILE` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "GITHUB_PROFILE";

-- CreateTable
CREATE TABLE "GithubProfile" (
    "id" SERIAL NOT NULL,
    "githubId" INTEGER NOT NULL,
    "login" TEXT NOT NULL,
    "avatarUrl" TEXT NOT NULL,
    "htmlUrl" TEXT NOT NULL,
    "name" TEXT,
    "company" TEXT,
    "blog" TEXT,
    "location" TEXT,
    "email" TEXT,
    "hireable" BOOLEAN,
    "bio" TEXT,
    "twitterUsername" TEXT,
    "publicRepos" INTEGER NOT NULL,
    "publicGists" INTEGER NOT NULL,
    "followers" INTEGER NOT NULL,
    "following" INTEGER NOT NULL,
    "accountCreatedAt" TIMESTAMP(3) NOT NULL,
    "accountUpdatedAt" TIMESTAMP(3) NOT NULL,
    "totalStars" INTEGER NOT NULL,
    "totalForks" INTEGER NOT NULL,
    "accountAgeDays" INTEGER NOT NULL,
    "activityScore" INTEGER NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GithubProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Repo" (
    "id" SERIAL NOT NULL,
    "githubRepoId" INTEGER NOT NULL,
    "profileId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "description" TEXT,
    "htmlUrl" TEXT NOT NULL,
    "language" TEXT,
    "stars" INTEGER NOT NULL,
    "forks" INTEGER NOT NULL,
    "watchers" INTEGER NOT NULL,
    "openIssues" INTEGER NOT NULL,
    "size" INTEGER NOT NULL,
    "topics" TEXT[],
    "isFork" BOOLEAN NOT NULL,
    "isArchived" BOOLEAN NOT NULL,
    "visibility" TEXT NOT NULL,
    "isTopRepo" BOOLEAN NOT NULL DEFAULT false,
    "repoCreatedAt" TIMESTAMP(3) NOT NULL,
    "repoUpdatedAt" TIMESTAMP(3) NOT NULL,
    "pushedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Repo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LanguageStat" (
    "id" SERIAL NOT NULL,
    "profileId" INTEGER NOT NULL,
    "language" TEXT NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "LanguageStat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommitActivity" (
    "id" SERIAL NOT NULL,
    "profileId" INTEGER NOT NULL,
    "week" TEXT NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "CommitActivity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RepoActivity" (
    "id" SERIAL NOT NULL,
    "profileId" INTEGER NOT NULL,
    "month" TEXT NOT NULL,
    "count" INTEGER NOT NULL,

    CONSTRAINT "RepoActivity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "GithubProfile_githubId_key" ON "GithubProfile"("githubId");

-- CreateIndex
CREATE UNIQUE INDEX "GithubProfile_login_key" ON "GithubProfile"("login");

-- CreateIndex
CREATE UNIQUE INDEX "Repo_profileId_githubRepoId_key" ON "Repo"("profileId", "githubRepoId");

-- CreateIndex
CREATE UNIQUE INDEX "LanguageStat_profileId_language_key" ON "LanguageStat"("profileId", "language");

-- CreateIndex
CREATE UNIQUE INDEX "CommitActivity_profileId_week_key" ON "CommitActivity"("profileId", "week");

-- CreateIndex
CREATE UNIQUE INDEX "RepoActivity_profileId_month_key" ON "RepoActivity"("profileId", "month");

-- AddForeignKey
ALTER TABLE "Repo" ADD CONSTRAINT "Repo_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "GithubProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LanguageStat" ADD CONSTRAINT "LanguageStat_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "GithubProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CommitActivity" ADD CONSTRAINT "CommitActivity_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "GithubProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepoActivity" ADD CONSTRAINT "RepoActivity_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "GithubProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
