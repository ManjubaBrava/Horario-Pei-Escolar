"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DIAS_SEMANA, DIA_SEMANA_LABEL, getPeriodos } from "@/core/scheduling/constants";
import type { TipoPEI } from "@/generated/prisma/enums";
import type { Class, Lesson, Room, Subject, Teacher } from "@/generated/prisma/client";

type LessonWithRelations = Lesson & {
  class: Class;
  subject: Subject;
  teacher: Teacher | null;
  room: Room | null;
};

export function ExportButtons({
  scheduleId,
  scheduleNome,
  lessons,
  classes,
  tipoPEI,
  printAreaId,
}: {
  scheduleId: string;
  scheduleNome: string;
  lessons: LessonWithRelations[];
  classes: Class[];
  tipoPEI: TipoPEI;
  printAreaId: string;
}) {
  const [isExporting, setIsExporting] = useState(false);

  async function handlePdf() {
    setIsExporting(true);
    try {
      const { default: jsPDF } = await import("jspdf");
      const autoTable = (await import("jspdf-autotable")).default;
      const periodos = getPeriodos(tipoPEI);

      const doc = new jsPDF({ orientation: "landscape" });

      classes.forEach((klass, index) => {
        if (index > 0) doc.addPage();

        doc.setFontSize(14);
        doc.text(`${scheduleNome} - ${klass.nome}`, 14, 15);

        const head = [["Período", ...DIAS_SEMANA.map((d) => DIA_SEMANA_LABEL[d])]];
        const body = periodos.map((periodo) => {
          const row = [String(periodo)];
          for (const dia of DIAS_SEMANA) {
            const lesson = lessons.find(
              (l) => l.classId === klass.id && l.diaSemana === dia && l.periodo === periodo,
            );
            row.push(lesson ? `${lesson.subject.sigla}\n${lesson.teacher?.nome ?? ""}` : "");
          }
          return row;
        });

        autoTable(doc, { head, body, startY: 20, styles: { fontSize: 8 } });
      });

      doc.save(`${scheduleNome.replace(/[^a-z0-9]+/gi, "_")}.pdf`);
    } finally {
      setIsExporting(false);
    }
  }

  async function handlePng() {
    setIsExporting(true);
    try {
      const { default: html2canvas } = await import("html2canvas");
      const element = document.getElementById(printAreaId);
      if (!element) return;

      const canvas = await html2canvas(element, { scale: 2 });
      const link = document.createElement("a");
      link.download = `${scheduleNome.replace(/[^a-z0-9]+/gi, "_")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setIsExporting(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="flex gap-2 no-print">
      <Button variant="outline" size="sm" disabled={isExporting} onClick={handlePdf}>
        Exportar PDF
      </Button>
      <Button variant="outline" size="sm" disabled={isExporting} onClick={handlePng}>
        Exportar PNG
      </Button>
      <Button variant="outline" size="sm" onClick={handlePrint}>
        Imprimir
      </Button>
      <Button variant="outline" size="sm" render={<a href={`/api/schedules/${scheduleId}/export/excel`} />}>
        Exportar Excel
      </Button>
    </div>
  );
}
