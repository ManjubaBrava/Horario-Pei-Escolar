# Sessão 2026-12-02 — Grade 2027 da EE Irene Caporali (horários fixos + dobradinhas)

## Contexto
- Banco Supabase de produção estava **pausado** (plano gratuito) → reativado nesta sessão.
- Pedido: montar a grade 2027 a partir das fotos do mural de 2026, mantendo Tutoria, Clubes,
  Eletiva e ATPC nos mesmos lugares. **Só disciplinas por enquanto** (atribuição de
  professores vem depois). Entrega **dentro do app**.

## Grade 2026 transcrita
- `docs/grade-2026/grade_2026.py` (transcrição das fotos) e `matriz_2026.json` (contagem).
- Todas as 9 turmas fecham 45 aulas/semana.
- Fixos: Tutoria 6ª aula seg/qua/qui · Clubes ter 4ª–5ª (= ATPCG) · Eletiva sex 8ª–9ª.
- ATPC por área (para quando houver professores, via disponibilidade): Linguagens qua 3–4,
  Exatas qui 3–4, Humanas sex 3–4.
- Itinerários: 2ª A/B e 3ª A Humanas; 2ª C e 3ª B/C Exatas.

## Mudanças no app
1. **Schema** (migração `20261202120000_grade_fixos_dobradinha_professor_opcional`):
   - `Lesson.teacherId` opcional (grade só com disciplinas).
   - Matriz única por **nome** (antes era por série → impedia Humanas × Exatas na mesma série).
   - `CurriculumEntry.aulasSeguidas` (1 = avulsa, 2 = dobradinha).
   - Novo modelo `FixedSlot` (horário reservado para todas as turmas).
2. **Gerador reescrito** (`src/features/scheduling/engine/generator.ts`):
   horários fixos primeiro, dobradinhas sem atravessar o almoço (5ª→6ª), professor opcional e
   fixo por turma+disciplina, 300 tentativas escolhendo a melhor (menos dobradinhas quebradas).
3. **Telas**: nova página "Horários Fixos"; coluna "Dobradinha" na matriz; grade colorida
   com a cor da disciplina; exportações aceitam aula sem professor.
4. **Script** `scripts/cadastrar-irene-2027.ts`: cadastra escola (código 191243), 30
   disciplinas, 5 matrizes, 9 turmas e os 7 horários fixos. Pode rodar várias vezes.

## Limite matemático das dobradinhas
Com os fixos, cada turma comporta no máximo 15 dobradinhas/semana. A 1ª e a 2ª série pedem
17 pares (mín. 2 viram avulsas) e a 3ª pede 18 (mín. 3). O gerador já atinge esse mínimo.

## Ambiente local
- Banco de dev antigo (`db.prisma.io`) não existe mais. Agora: Postgres embutido em
  `C:\Users\MEIROCA\pg-local` (`node start.mjs`, porta 5433). `.env` aponta para ele.
- Dev server: `npm run dev -- -p 3100`.

## Pendências
- Publicar em produção (migração + deploy + rodar script + desvincular admin da Escola Modelo).
- Atribuição de professores 2027 e ATPC por área.
- Quantidade de alunos das turmas (cadastradas com 0).
