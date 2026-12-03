-- CreateEnum
CREATE TYPE "PreferenciaHorario" AS ENUM ('QUALQUER', 'MANHA', 'TARDE');

-- AlterTable
ALTER TABLE "subjects" ADD COLUMN     "preferencia" "PreferenciaHorario" NOT NULL DEFAULT 'QUALQUER';
