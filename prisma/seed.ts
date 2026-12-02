import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const school = await prisma.school.upsert({
    where: { codigo: "ESC001" },
    update: {},
    create: {
      nome: "Escola Modelo",
      codigo: "ESC001",
      municipio: "São Paulo",
      diretoriaEnsino: "DER Centro",
      tipoPEI: "PEI_9H",
    },
  });

  const passwordHash = await bcrypt.hash("admin123", 10);

  await prisma.user.upsert({
    where: { email: "admin@pei.com" },
    update: {},
    create: {
      name: "Administrador",
      email: "admin@pei.com",
      passwordHash,
      perfil: "ADMINISTRADOR",
      schoolId: school.id,
    },
  });

  const subjectsData = [
    { nome: "Matemática", sigla: "MAT", cor: "#3b82f6" },
    { nome: "Língua Portuguesa", sigla: "LP", cor: "#ef4444" },
    { nome: "Ciências", sigla: "CIE", cor: "#22c55e" },
    { nome: "História", sigla: "HIS", cor: "#f59e0b" },
    { nome: "Geografia", sigla: "GEO", cor: "#a855f7" },
    { nome: "Educação Física", sigla: "EF", cor: "#06b6d4" },
  ];

  const subjects = await Promise.all(
    subjectsData.map((s) =>
      prisma.subject.upsert({
        where: { schoolId_sigla: { schoolId: school.id, sigla: s.sigla } },
        update: {},
        create: { ...s, schoolId: school.id },
      }),
    ),
  );

  const teachersData = [
    { nome: "Ana Souza", matricula: "T001", cargaHorariaMaxima: 30 },
    { nome: "Bruno Lima", matricula: "T002", cargaHorariaMaxima: 30 },
    { nome: "Carla Mendes", matricula: "T003", cargaHorariaMaxima: 30 },
  ];

  const teachers = await Promise.all(
    teachersData.map((t) =>
      prisma.teacher.upsert({
        where: { schoolId_matricula: { schoolId: school.id, matricula: t.matricula } },
        update: {},
        create: { ...t, schoolId: school.id },
      }),
    ),
  );

  const roomsData = [
    { nome: "Sala 1", tipo: "REGULAR" as const, capacidade: 35 },
    { nome: "Sala 2", tipo: "REGULAR" as const, capacidade: 35 },
    { nome: "Quadra Poliesportiva", tipo: "QUADRA" as const, capacidade: 60 },
  ];

  await Promise.all(
    roomsData.map((r) =>
      prisma.room.upsert({
        where: { schoolId_nome: { schoolId: school.id, nome: r.nome } },
        update: {},
        create: { ...r, schoolId: school.id },
      }),
    ),
  );

  const curriculum = await prisma.curriculum.upsert({
    where: { schoolId_nome: { schoolId: school.id, nome: "Matriz 9º Ano" } },
    update: {},
    create: { nome: "Matriz 9º Ano", serie: "9º Ano", schoolId: school.id },
  });

  const aulasPorDisciplina: Record<string, number> = {
    MAT: 5,
    LP: 5,
    CIE: 3,
    HIS: 2,
    GEO: 2,
    EF: 2,
  };

  await Promise.all(
    subjects.map((subject) =>
      prisma.curriculumEntry.upsert({
        where: {
          curriculumId_subjectId: { curriculumId: curriculum.id, subjectId: subject.id },
        },
        update: {},
        create: {
          curriculumId: curriculum.id,
          subjectId: subject.id,
          aulasPorSemana: aulasPorDisciplina[subject.sigla] ?? 2,
        },
      }),
    ),
  );

  await prisma.class.upsert({
    where: { schoolId_nome: { schoolId: school.id, nome: "9º Ano A" } },
    update: {},
    create: {
      nome: "9º Ano A",
      serie: "9º Ano",
      etapa: "Anos Finais",
      turno: "MANHA",
      quantidadeAlunos: 30,
      schoolId: school.id,
      curriculumId: curriculum.id,
    },
  });

  await Promise.all(
    teachers.map((teacher, i) =>
      prisma.teacherSubject.upsert({
        where: {
          teacherId_subjectId: { teacherId: teacher.id, subjectId: subjects[i].id },
        },
        update: {},
        create: { teacherId: teacher.id, subjectId: subjects[i].id },
      }),
    ),
  );

  console.log("Seed concluído. Login: admin@pei.com / admin123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
