-- CreateTable
CREATE TABLE "PageElement" (
    "id" TEXT NOT NULL,
    "pageName" TEXT NOT NULL,
    "elementKey" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "styles" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PageElement_pkey" PRIMARY KEY ("id")
);
