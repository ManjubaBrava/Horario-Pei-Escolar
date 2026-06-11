-- AlterTable
ALTER TABLE "schools" ADD COLUMN     "formToken" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "schools_formToken_key" ON "schools"("formToken");
