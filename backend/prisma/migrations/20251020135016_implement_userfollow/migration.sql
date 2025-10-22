-- CreateTable
CREATE TABLE "UserFollows" (
    "followerID" TEXT NOT NULL,
    "followingID" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserFollows_pkey" PRIMARY KEY ("followerID","followingID")
);

-- CreateIndex
CREATE INDEX "UserFollows_followingID_idx" ON "UserFollows"("followingID");

-- CreateIndex
CREATE INDEX "UserFollows_followerID_idx" ON "UserFollows"("followerID");

-- AddForeignKey
ALTER TABLE "UserFollows" ADD CONSTRAINT "UserFollows_followerID_fkey" FOREIGN KEY ("followerID") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserFollows" ADD CONSTRAINT "UserFollows_followingID_fkey" FOREIGN KEY ("followingID") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
