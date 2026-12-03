/**
 * Cadastra a EE Profª Irene Caporali de Souza para montar a grade de 2027.
 * Base: grade de 2026 do mural (docs/grade-2026). Só disciplinas — a atribuição
 * de professores entra depois.
 *
 * Uso:  npx tsx scripts/cadastrar-irene-2027.ts
 * Pode rodar várias vezes: atualiza em vez de duplicar.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import type { DiaSemana } from "../src/generated/prisma/enums";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 1 }),
});

const ESCOLA = {
  codigo: "191243",
  nome: "EE Profª Irene Caporali de Souza",
  municipio: "Mogi das Cruzes",
  diretoriaEnsino: "Mogi das Cruzes",
  tipoPEI: "PEI_9H" as const,
};

// sigla → [nome, cor]  (cores parecidas com o mural)
const DISCIPLINAS: Record<string, [string, string]> = {
  PORT: ["Língua Portuguesa", "#6b7280"],
  MAT: ["Matemática", "#d97706"],
  RED: ["Redação e Leitura", "#65a30d"],
  ING: ["Língua Inglesa", "#e11d48"],
  HIST: ["História", "#0284c7"],
  GEO: ["Geografia", "#2563eb"],
  BIO: ["Biologia", "#a855f7"],
  QUI: ["Química", "#78716c"],
  FIS: ["Física", "#9f1239"],
  FILO: ["Filosofia", "#ca8a04"],
  SOCIO: ["Sociologia", "#eab308"],
  ARTE: ["Arte", "#ea580c"],
  EDFIS: ["Educação Física", "#0ea5e9"],
  EMA: ["Esporte-Música-Arte", "#f97316"],
  ROB: ["Robótica", "#b45309"],
  EDFIN: ["Educação Financeira", "#7c3aed"],
  PEX: ["Práticas Experimentais", "#c026d3"],
  PROG: ["Programação", "#8b5cf6"],
  EMPREEND: ["Empreendedorismo", "#6d28d9"],
  LID: ["Liderança", "#1d4ed8"],
  ATUAL: ["Atualidades", "#0369a1"],
  APGEO: ["Aprofundamento em Geografia", "#1e40af"],
  APSO: ["Aprofundamento em Sociologia", "#a16207"],
  APRBIO: ["Aprofundamento em Biologia", "#9333ea"],
  APQUI: ["Aprofundamento em Química", "#57534e"],
  OELP: ["Orientação de Estudo – Língua Portuguesa", "#dc2626"],
  OEMAT: ["Orientação de Estudo – Matemática", "#b91c1c"],
  PV: ["Projeto de Vida", "#94a3b8"],
  TUT: ["Tutoria", "#475569"],
  CLU: ["Clubes", "#f59e0b"],
  ELE: ["Eletiva", "#7e22ce"],
};

// Disciplinas que devem ficar de manhã (1ª a 5ª aula) sempre que possível
const MANHA = new Set(["MAT", "FIS", "QUI"]);

// Disciplinas com reagrupamento: mesmo horário em todas as turmas da série (como no mural 2026)
const SERIE_JUNTA = new Set(["OELP", "OEMAT"]);

// Matriz: sigla → [aulas por semana, aulas seguidas (2 = dobradinha)]
type Matriz = Record<string, [number, number]>;
const BASE: Matriz = {
  PORT: [4, 2], MAT: [4, 2], RED: [2, 2], ING: [2, 2], HIST: [2, 2], GEO: [2, 2],
  BIO: [2, 2], QUI: [2, 2], FIS: [2, 2], EDFIN: [2, 2], ROB: [2, 2], EMA: [2, 2],
  PEX: [1, 1], OELP: [1, 1], OEMAT: [1, 1], PV: [1, 1],
};
const MATRIZES: { nome: string; serie: string; m: Matriz }[] = [
  { nome: "1ª Série", serie: "1ª Série", m: { ...BASE, FILO: [2, 2], ARTE: [2, 2], EDFIS: [2, 2] } },
  {
    nome: "2ª Série — Humanas",
    serie: "2ª Série",
    m: { ...BASE, SOCIO: [2, 2], ARTE: [1, 1], EDFIS: [1, 1], LID: [2, 2] },
  },
  {
    nome: "2ª Série — Exatas",
    serie: "2ª Série",
    m: { ...BASE, SOCIO: [2, 2], EDFIS: [1, 1], PROG: [2, 2], EMPREEND: [1, 1] },
  },
  {
    nome: "3ª Série — Humanas",
    serie: "3ª Série",
    m: {
      PORT: [4, 2], MAT: [4, 2], RED: [2, 2], ING: [2, 2], HIST: [2, 2], FIS: [2, 2],
      FILO: [2, 2], EDFIS: [1, 1], EMA: [2, 2], ROB: [2, 2], PEX: [2, 2], OELP: [3, 2], OEMAT: [3, 2], PV: [1, 1],
      APGEO: [2, 2], APSO: [2, 2], ATUAL: [2, 2],
    },
  },
  {
    nome: "3ª Série — Exatas",
    serie: "3ª Série",
    m: {
      PORT: [4, 2], MAT: [4, 2], RED: [2, 2], ING: [2, 2], HIST: [2, 2], FIS: [2, 2],
      EDFIS: [1, 1], EMA: [2, 2], ROB: [2, 2], PEX: [2, 2], OELP: [3, 2], OEMAT: [3, 2], PV: [1, 1],
      APRBIO: [2, 2], APQUI: [2, 2], PROG: [2, 2], EMPREEND: [2, 2],
    },
  },
];

const TURMAS: { nome: string; serie: string; matriz: string; obs?: string }[] = [
  { nome: "1ª A", serie: "1ª Série", matriz: "1ª Série" },
  { nome: "1ª B", serie: "1ª Série", matriz: "1ª Série" },
  { nome: "1ª C", serie: "1ª Série", matriz: "1ª Série" },
  { nome: "2ª A", serie: "2ª Série", matriz: "2ª Série — Humanas", obs: "Itinerário Humanas" },
  { nome: "2ª B", serie: "2ª Série", matriz: "2ª Série — Humanas", obs: "Itinerário Humanas" },
  { nome: "2ª C", serie: "2ª Série", matriz: "2ª Série — Exatas", obs: "Itinerário Exatas" },
  { nome: "3ª A", serie: "3ª Série", matriz: "3ª Série — Humanas", obs: "Itinerário Humanas" },
  { nome: "3ª B", serie: "3ª Série", matriz: "3ª Série — Exatas", obs: "Itinerário Exatas" },
  { nome: "3ª C", serie: "3ª Série", matriz: "3ª Série — Exatas", obs: "Itinerário Exatas" },
];

// Horários iguais para todas as turmas (como no mural de 2026)
const FIXOS: [string, DiaSemana, number][] = [
  ["TUT", "SEGUNDA", 6], ["TUT", "QUARTA", 6], ["TUT", "QUINTA", 6],
  ["CLU", "TERCA", 4], ["CLU", "TERCA", 5],
  ["ELE", "SEXTA", 8], ["ELE", "SEXTA", 9],
];

async function main() {
  const school = await prisma.school.upsert({
    where: { codigo: ESCOLA.codigo },
    update: { nome: ESCOLA.nome, tipoPEI: ESCOLA.tipoPEI },
    create: ESCOLA,
  });

  const subjectId = new Map<string, string>();
  for (const [sigla, [nome, cor]] of Object.entries(DISCIPLINAS)) {
    const preferencia = MANHA.has(sigla) ? ("MANHA" as const) : ("QUALQUER" as const);
    const sincronizarSerie = SERIE_JUNTA.has(sigla);
    const s = await prisma.subject.upsert({
      where: { schoolId_sigla: { schoolId: school.id, sigla } },
      update: { nome, cor, preferencia, sincronizarSerie },
      create: { schoolId: school.id, sigla, nome, cor, preferencia, sincronizarSerie },
    });
    subjectId.set(sigla, s.id);
  }

  // A antiga disciplina única "OE" foi dividida em OELP e OEMAT
  await prisma.subject.updateMany({
    where: { schoolId: school.id, sigla: "OE" },
    data: { ativo: false },
  });

  const matrizId = new Map<string, string>();
  for (const { nome, serie, m } of MATRIZES) {
    const total = Object.values(m).reduce((s, [n]) => s + n, 0);
    if (total !== 38) throw new Error(`${nome}: ${total} aulas (esperado 38 + 7 fixas = 45)`);
    const entries = Object.entries(m).map(([sigla, [aulasPorSemana, aulasSeguidas]]) => ({
      subjectId: subjectId.get(sigla)!,
      aulasPorSemana,
      aulasSeguidas,
    }));
    const c = await prisma.curriculum.upsert({
      where: { schoolId_nome: { schoolId: school.id, nome } },
      update: { serie },
      create: { schoolId: school.id, nome, serie },
    });
    await prisma.$transaction([
      prisma.curriculumEntry.deleteMany({ where: { curriculumId: c.id } }),
      prisma.curriculumEntry.createMany({ data: entries.map((e) => ({ ...e, curriculumId: c.id })) }),
    ]);
    matrizId.set(nome, c.id);
  }

  for (const t of TURMAS) {
    const data = {
      serie: t.serie,
      etapa: "Ensino Médio",
      turno: "INTEGRAL" as const,
      curriculumId: matrizId.get(t.matriz)!,
      observacoes: t.obs ?? null,
    };
    await prisma.class.upsert({
      where: { schoolId_nome: { schoolId: school.id, nome: t.nome } },
      update: data,
      create: { ...data, nome: t.nome, schoolId: school.id, quantidadeAlunos: 0 },
    });
  }

  await prisma.$transaction([
    prisma.fixedSlot.deleteMany({ where: { schoolId: school.id } }),
    prisma.fixedSlot.createMany({
      data: FIXOS.map(([sigla, diaSemana, periodo]) => ({
        schoolId: school.id,
        subjectId: subjectId.get(sigla)!,
        diaSemana,
        periodo,
      })),
    }),
  ]);

  console.log(
    `OK: ${school.nome} — ${subjectId.size} disciplinas, ${MATRIZES.length} matrizes, ` +
      `${TURMAS.length} turmas, ${FIXOS.length} horários fixos.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
