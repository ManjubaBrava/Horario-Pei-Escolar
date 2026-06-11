import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/core/auth/session";
import { schoolService } from "@/features/schools/services/school.service";
import { SchoolTable } from "@/features/schools/components/school-table";

export default async function SchoolsPage() {
  await requireRole(["ADMINISTRADOR"]);
  const schools = await schoolService.list();

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl font-semibold tracking-tight">Escolas</h1>
        <Button render={<Link href="/schools/new" />}>Nova Escola</Button>
      </div>
      <SchoolTable schools={schools} />
    </div>
  );
}
