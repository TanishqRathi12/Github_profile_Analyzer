-- CreateTable
CREATE TABLE "GITHUB_PROFILE" (
    "id" SERIAL NOT NULL,
    "name" TEXT,
    "bio" TEXT,
    "followers" INTEGER,
    "following" INTEGER,
    "public_repos" INTEGER,
    "top_languages" TEXT,
    "avatar_url" TEXT,
    "analyzed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GITHUB_PROFILE_pkey" PRIMARY KEY ("id")
);
