"use client";

import { useActionState, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DIAS_SEMANA, DIA_SEMANA_LABEL, getPeriodos } from "@/core/scheduling/constants";
import { TURNOS, TURNO_LABEL } from "@/features/classes/schemas/class.schema";
import type { TipoPEI } from "@/generated/prisma/enums";
import { submitIntakeAction, IntakeFormState } from "../actions/intake.actions";
import type { IntakeData, IntakeProfessor, IntakeTurma, IntakeDisciplina } from "../schemas/intake.schema";

const initialState: IntakeFormState = {};

let uid = 0;
function nextId() {
  uid += 1;
  return `tmp-${uid}`;
}

type TurmaRow = IntakeTurma & { id: string };
type DisciplinaRow = IntakeDisciplina & { id: string };
type ProfessorRow = IntakeProfessor & { id: string };

function emptyTurma(): TurmaRow {
  return {
    id: nextId(),
    nome: "",
    serie: "",
    etapa: "",
    turno: "MANHA",
    quantidadeAlunos: 25,
  };
}

function emptyDisciplina(): DisciplinaRow {
  return { id: nextId(), nome: "", sigla: "" };
}

function emptyProfessor(tipoPEI: TipoPEI): ProfessorRow {
  const periodos = getPeriodos(tipoPEI);
  const disponibilidade: IntakeProfessor["disponibilidade"] = {};
  for (const dia of DIAS_SEMANA) {
    disponibilidade[dia] = {};
    for (const periodo of periodos) {
      disponibilidade[dia]![periodo] = true;
    }
  }
  return {
    id: nextId(),
    nome: "",
    matricula: "",
    email: "",
    telefone: "",
    cargaHorariaMaxima: 30,
    disciplinas: [],
    disponibilidade,
  };
}

export function IntakeForm({ token, tipoPEI }: { token: string; tipoPEI: TipoPEI }) {
  const action = submitIntakeAction.bind(null, token);
  const [state, formAction, isPending] = useActionState(action, initialState);

  const [turmas, setTurmas] = useState<TurmaRow[]>([emptyTurma()]);
  const [disciplinas, setDisciplinas] = useState<DisciplinaRow[]>([emptyDisciplina()]);
  const [professores, setProfessores] = useState<ProfessorRow[]>([emptyProfessor(tipoPEI)]);
  const [matriz, setMatriz] = useState<Record<string, Record<string, number>>>({});

  const periodos = useMemo(() => getPeriodos(tipoPEI), [tipoPEI]);
  const series = useMemo(
    () => [...new Set(turmas.map((t) => t.serie.trim()).filter(Boolean))],
    [turmas],
  );
  const siglas = useMemo(
    () => disciplinas.map((d) => d.sigla.trim().toUpperCase()).filter(Boolean),
    [disciplinas],
  );

  if (state.success) {
    return (
      <div className="rounded-lg border p-6 text-center">
        <h2 className="font-serif text-xl font-semibold">Obrigado!</h2>
        <p className="mt-2 text-muted-foreground">
          As informações foram enviadas com sucesso e já estão disponíveis no
          sistema para a geração do horário.
        </p>
      </div>
    );
  }

  function getMatrizValue(serie: string, sigla: string) {
    return matriz[serie]?.[sigla] ?? 0;
  }

  function setMatrizValue(serie: string, sigla: string, value: number) {
    setMatriz((prev) => ({
      ...prev,
      [serie]: { ...prev[serie], [sigla]: value },
    }));
  }

  function toggleProfessorDisciplina(professorId: string, sigla: string) {
    setProfessores((prev) =>
      prev.map((p) => {
        if (p.id !== professorId) return p;
        const has = p.disciplinas.includes(sigla);
        return {
          ...p,
          disciplinas: has
            ? p.disciplinas.filter((s) => s !== sigla)
            : [...p.disciplinas, sigla],
        };
      }),
    );
  }

  function toggleProfessorDisponibilidade(professorId: string, dia: string, periodo: number) {
    setProfessores((prev) =>
      prev.map((p) => {
        if (p.id !== professorId) return p;
        const atual = p.disponibilidade[dia]?.[periodo] ?? true;
        return {
          ...p,
          disponibilidade: {
            ...p.disponibilidade,
            [dia]: { ...p.disponibilidade[dia], [periodo]: !atual },
          },
        };
      }),
    );
  }

  function buildPayload(): IntakeData {
    return {
      turmas: turmas.map(({ id: _id, ...rest }) => rest),
      disciplinas: disciplinas.map(({ id: _id, ...rest }) => ({
        ...rest,
        sigla: rest.sigla.toUpperCase(),
      })),
      matriz,
      professores: professores.map(({ id: _id, ...rest }) => rest),
    };
  }

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="payload" value={JSON.stringify(buildPayload())} readOnly />

      {/* Turmas */}
      <section className="space-y-3 rounded-lg border p-4">
        <h2 className="font-serif text-lg font-semibold">Turmas</h2>
        {turmas.map((turma, index) => (
          <div key={turma.id} className="grid grid-cols-1 gap-2 border-b pb-3 md:grid-cols-6 md:items-end">
            <div className="space-y-1 md:col-span-1">
              <Label>Nome</Label>
              <Input
                value={turma.nome}
                onChange={(e) =>
                  setTurmas((prev) =>
                    prev.map((t) => (t.id === turma.id ? { ...t, nome: e.target.value } : t)),
                  )
                }
                placeholder="6º A"
              />
            </div>
            <div className="space-y-1 md:col-span-1">
              <Label>Série</Label>
              <Input
                value={turma.serie}
                onChange={(e) =>
                  setTurmas((prev) =>
                    prev.map((t) => (t.id === turma.id ? { ...t, serie: e.target.value } : t)),
                  )
                }
                placeholder="6º Ano"
              />
            </div>
            <div className="space-y-1 md:col-span-1">
              <Label>Etapa</Label>
              <Input
                value={turma.etapa}
                onChange={(e) =>
                  setTurmas((prev) =>
                    prev.map((t) => (t.id === turma.id ? { ...t, etapa: e.target.value } : t)),
                  )
                }
                placeholder="Fundamental II"
              />
            </div>
            <div className="space-y-1 md:col-span-1">
              <Label>Turno</Label>
              <select
                className="border-input bg-transparent flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs"
                value={turma.turno}
                onChange={(e) =>
                  setTurmas((prev) =>
                    prev.map((t) =>
                      t.id === turma.id
                        ? { ...t, turno: e.target.value as (typeof TURNOS)[number] }
                        : t,
                    ),
                  )
                }
              >
                {TURNOS.map((turno) => (
                  <option key={turno} value={turno}>
                    {TURNO_LABEL[turno]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1 md:col-span-1">
              <Label>Nº Alunos</Label>
              <Input
                type="number"
                min={1}
                max={100}
                value={turma.quantidadeAlunos}
                onChange={(e) =>
                  setTurmas((prev) =>
                    prev.map((t) =>
                      t.id === turma.id
                        ? { ...t, quantidadeAlunos: Number(e.target.value) }
                        : t,
                    ),
                  )
                }
              />
            </div>
            <div className="md:col-span-1">
              <Button
                type="button"
                variant="outline"
                disabled={turmas.length <= 1}
                onClick={() => setTurmas((prev) => prev.filter((t) => t.id !== turma.id))}
              >
                Remover
              </Button>
            </div>
            {index === turmas.length - 1 && null}
          </div>
        ))}
        <Button type="button" variant="outline" onClick={() => setTurmas((prev) => [...prev, emptyTurma()])}>
          Adicionar turma
        </Button>
      </section>

      {/* Disciplinas */}
      <section className="space-y-3 rounded-lg border p-4">
        <h2 className="font-serif text-lg font-semibold">Disciplinas</h2>
        {disciplinas.map((disciplina) => (
          <div key={disciplina.id} className="grid grid-cols-1 gap-2 border-b pb-3 md:grid-cols-4 md:items-end">
            <div className="space-y-1 md:col-span-2">
              <Label>Nome</Label>
              <Input
                value={disciplina.nome}
                onChange={(e) =>
                  setDisciplinas((prev) =>
                    prev.map((d) => (d.id === disciplina.id ? { ...d, nome: e.target.value } : d)),
                  )
                }
                placeholder="Língua Portuguesa"
              />
            </div>
            <div className="space-y-1 md:col-span-1">
              <Label>Sigla</Label>
              <Input
                value={disciplina.sigla}
                onChange={(e) =>
                  setDisciplinas((prev) =>
                    prev.map((d) =>
                      d.id === disciplina.id ? { ...d, sigla: e.target.value.toUpperCase() } : d,
                    ),
                  )
                }
                placeholder="LP"
                maxLength={10}
              />
            </div>
            <div className="md:col-span-1">
              <Button
                type="button"
                variant="outline"
                disabled={disciplinas.length <= 1}
                onClick={() => setDisciplinas((prev) => prev.filter((d) => d.id !== disciplina.id))}
              >
                Remover
              </Button>
            </div>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => setDisciplinas((prev) => [...prev, emptyDisciplina()])}
        >
          Adicionar disciplina
        </Button>
      </section>

      {/* Matriz curricular */}
      <section className="space-y-3 rounded-lg border p-4">
        <h2 className="font-serif text-lg font-semibold">Matriz Curricular</h2>
        <p className="text-sm text-muted-foreground">
          Informe quantas aulas por semana cada disciplina tem em cada série.
        </p>
        {series.length === 0 || siglas.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Preencha as turmas (com a série) e as disciplinas para montar a matriz.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Série</TableHead>
                  {siglas.map((sigla) => (
                    <TableHead key={sigla} className="text-center">
                      {sigla}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {series.map((serie) => (
                  <TableRow key={serie}>
                    <TableCell className="font-medium">{serie}</TableCell>
                    {siglas.map((sigla) => (
                      <TableCell key={sigla} className="text-center">
                        <Input
                          type="number"
                          min={0}
                          max={20}
                          className="w-16 text-center"
                          value={getMatrizValue(serie, sigla)}
                          onChange={(e) => setMatrizValue(serie, sigla, Number(e.target.value))}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      {/* Professores */}
      <section className="space-y-4 rounded-lg border p-4">
        <h2 className="font-serif text-lg font-semibold">Professores</h2>
        {professores.map((professor) => (
          <div key={professor.id} className="space-y-3 border-b pb-4">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-5 md:items-end">
              <div className="space-y-1 md:col-span-2">
                <Label>Nome</Label>
                <Input
                  value={professor.nome}
                  onChange={(e) =>
                    setProfessores((prev) =>
                      prev.map((p) => (p.id === professor.id ? { ...p, nome: e.target.value } : p)),
                    )
                  }
                />
              </div>
              <div className="space-y-1 md:col-span-1">
                <Label>Matrícula</Label>
                <Input
                  value={professor.matricula}
                  onChange={(e) =>
                    setProfessores((prev) =>
                      prev.map((p) =>
                        p.id === professor.id ? { ...p, matricula: e.target.value } : p,
                      ),
                    )
                  }
                />
              </div>
              <div className="space-y-1 md:col-span-1">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={professor.email ?? ""}
                  onChange={(e) =>
                    setProfessores((prev) =>
                      prev.map((p) => (p.id === professor.id ? { ...p, email: e.target.value } : p)),
                    )
                  }
                />
              </div>
              <div className="space-y-1 md:col-span-1">
                <Label>Telefone</Label>
                <Input
                  value={professor.telefone ?? ""}
                  onChange={(e) =>
                    setProfessores((prev) =>
                      prev.map((p) =>
                        p.id === professor.id ? { ...p, telefone: e.target.value } : p,
                      ),
                    )
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 md:grid-cols-5 md:items-end">
              <div className="space-y-1 md:col-span-1">
                <Label>Carga horária máxima</Label>
                <Input
                  type="number"
                  min={1}
                  max={60}
                  value={professor.cargaHorariaMaxima}
                  onChange={(e) =>
                    setProfessores((prev) =>
                      prev.map((p) =>
                        p.id === professor.id
                          ? { ...p, cargaHorariaMaxima: Number(e.target.value) }
                          : p,
                      ),
                    )
                  }
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Disciplinas que leciona</Label>
              <div className="flex flex-wrap gap-3">
                {siglas.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    Cadastre disciplinas acima primeiro.
                  </p>
                )}
                {siglas.map((sigla) => (
                  <label key={sigla} className="flex items-center gap-1 text-sm">
                    <input
                      type="checkbox"
                      checked={professor.disciplinas.includes(sigla)}
                      onChange={() => toggleProfessorDisciplina(professor.id, sigla)}
                      className="size-4"
                    />
                    {sigla}
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <Label>Disponibilidade (marcado = disponível)</Label>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Aula</TableHead>
                      {DIAS_SEMANA.map((dia) => (
                        <TableHead key={dia} className="text-center">
                          {DIA_SEMANA_LABEL[dia]}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {periodos.map((periodo) => (
                      <TableRow key={periodo}>
                        <TableCell className="font-medium">{periodo}ª</TableCell>
                        {DIAS_SEMANA.map((dia) => (
                          <TableCell key={dia} className="text-center">
                            <input
                              type="checkbox"
                              checked={professor.disponibilidade[dia]?.[periodo] ?? true}
                              onChange={() =>
                                toggleProfessorDisponibilidade(professor.id, dia, periodo)
                              }
                              className="size-4"
                            />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={professores.length <= 1}
              onClick={() => setProfessores((prev) => prev.filter((p) => p.id !== professor.id))}
            >
              Remover professor
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          onClick={() => setProfessores((prev) => [...prev, emptyProfessor(tipoPEI)])}
        >
          Adicionar professor
        </Button>
      </section>

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" disabled={isPending} size="lg">
        {isPending ? "Enviando..." : "Enviar"}
      </Button>
    </form>
  );
}
