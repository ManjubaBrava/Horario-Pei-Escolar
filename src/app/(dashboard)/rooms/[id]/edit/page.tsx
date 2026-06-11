import { requireRole } from "@/core/auth/session";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { roomService } from "@/features/rooms/services/room.service";
import { RoomForm } from "@/features/rooms/components/room-form";

export default async function EditRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  const { id } = await params;
  const room = await roomService.getById(id);

  return (
    <div className="p-8 space-y-6">
      <h1 className="font-serif text-2xl font-semibold tracking-tight">Editar Sala</h1>
      <RoomForm schoolId={room.schoolId} room={room} />
    </div>
  );
}
