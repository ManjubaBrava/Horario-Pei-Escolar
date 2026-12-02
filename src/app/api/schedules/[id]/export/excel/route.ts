import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { requireRole, requireSchoolAccess } from "@/core/auth/session";
import { PODE_GERENCIAR_HORARIOS } from "@/core/auth/permissions";
import { scheduleService } from "@/features/scheduling/services/schedule.service";
import { classRepository } from "@/infrastructure/repositories/class.repository";
import { prisma } from "@/infrastructure/database/prisma";
import { DIAS_SEMANA, DIA_SEMANA_LABEL, getPeriodos } from "@/core/scheduling/constants";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await requireRole(PODE_GERENCIAR_HORARIOS);
  const { id } = await params;

  const schedule = await scheduleService.getById(id);
  await requireSchoolAccess(schedule.schoolId);

  const school = await prisma.school.findUniqueOrThrow({ where: { id: schedule.schoolId } });
  const classes = await classRepository.findAllBySchool(schedule.schoolId);
  const periodos = getPeriodos(school.tipoPEI);

  const workbook = new ExcelJS.Workbook();

  for (const klass of classes) {
    const sheet = workbook.addWorksheet(klass.nome.substring(0, 31));
    sheet.addRow(["Período", ...DIAS_SEMANA.map((d) => DIA_SEMANA_LABEL[d])]);
    sheet.getRow(1).font = { bold: true };

    for (const periodo of periodos) {
      const row = [periodo as string | number];
      for (const dia of DIAS_SEMANA) {
        const lesson = schedule.lessons.find(
          (l) => l.classId === klass.id && l.diaSemana === dia && l.periodo === periodo,
        );
        row.push(lesson ? (lesson.teacher ? `${lesson.subject.sigla} - ${lesson.teacher.nome}` : lesson.subject.sigla) : "");
      }
      sheet.addRow(row);
    }

    sheet.columns.forEach((col) => {
      col.width = 22;
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${schedule.nome.replace(/[^a-z0-9]+/gi, "_")}.xlsx"`,
    },
  });
}
