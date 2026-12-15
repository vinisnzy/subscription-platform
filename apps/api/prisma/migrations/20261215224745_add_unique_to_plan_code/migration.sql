/*
  Warnings:

  - A unique constraint covering the columns `[code]` on the table `plans` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "plans_code_key" ON "plans"("code");
