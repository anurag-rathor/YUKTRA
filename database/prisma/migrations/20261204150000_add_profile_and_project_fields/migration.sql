ALTER TABLE "Profile"
ADD COLUMN "location" TEXT,
ADD COLUMN "githubUrl" TEXT,
ADD COLUMN "linkedinUrl" TEXT,
ADD COLUMN "portfolioUrl" TEXT;

ALTER TABLE "Project"
ADD COLUMN "maxMembers" INTEGER;
