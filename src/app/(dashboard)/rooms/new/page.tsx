import { requireRole } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { RoomForm } from "@/features/rooms/components/room-form";

export default async function NewRoomPage({
  searchParams,
}: {
  searchParams: Promise<{ schoolId?: string }>;
}) {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  const { schoolId } = await searchParams;
  const school = await resolveActiveSchool(schoolId);

  return (
    <div className="p-8 space-y-6">
      <h1 className="font-serif text-2xl font-semibold tracking-tight">Nova Sala</h1>
      <RoomForm schoolId={school.id} />
    </div>
  );
}
