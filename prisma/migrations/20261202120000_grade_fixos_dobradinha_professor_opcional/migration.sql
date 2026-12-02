-- DropIndex
DROP INDEX "curricula_schoolId_serie_key";

-- AlterTable
ALTER TABLE "curriculum_entries" ADD COLUMN     "aulasSeguidas" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "lessons" ALTER COLUMN "teacherId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "fixed_slots" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "diaSemana" "DiaSemana" NOT NULL,
    "periodo" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fixed_slots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "fixed_slots_schoolId_idx" ON "fixed_slots"("schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "fixed_slots_schoolId_diaSemana_periodo_key" ON "fixed_slots"("schoolId", "diaSemana", "periodo");

-- CreateIndex
CREATE UNIQUE INDEX "curricula_schoolId_nome_key" ON "curricula"("schoolId", "nome");

-- AddForeignKey
ALTER TABLE "fixed_slots" ADD CONSTRAINT "fixed_slots_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "schools"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fixed_slots" ADD CONSTRAINT "fixed_slots_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
