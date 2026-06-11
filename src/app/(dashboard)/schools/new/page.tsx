import { requireRole } from "@/core/auth/session";
import { SchoolForm } from "@/features/schools/components/school-form";

export default async function NewSchoolPage() {
  await requireRole(["ADMINISTRADOR"]);

  return (
    <div className="p-8 space-y-6">
      <h1 className="font-serif text-2xl font-semibold tracking-tight">Nova Escola</h1>
      <SchoolForm />
    </div>
  );
}
