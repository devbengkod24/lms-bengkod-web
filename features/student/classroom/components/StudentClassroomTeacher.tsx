import { RiGroupLine } from "@remixicon/react";
import Avatar from "@/features/shared/components/Avatar";

interface TeacherCardProps {
  lecture: { name: string; npp: string; image: string } | null;
  assistants?: { id: number; name: string; nim: string; image: string }[];
}

function Teacher({ name, identifier, image, lead = false }: {
  name: string;
  identifier: string;
  image: string;
  lead?: boolean;
}) {
  return (
    <div className={`flex min-w-0 items-center gap-2 rounded-lg border p-2.5 ${lead ? "border-navy100 bg-navy50" : "border-line bg-canvas"}`}>
      <Avatar name={name} src={image} size="size-9" width={36} height={36} />
      <div className="min-w-0">
        {lead && <p className="text-xs font-medium text-navy800">Dosen Pengampu</p>}
        <p className="break-words text-sm font-semibold text-ink">{name}</p>
        {identifier && <p className="text-xs text-muted-foreground">{identifier}</p>}
      </div>
    </div>
  );
}

export default function StudentClassroomTeacher({ lecture, assistants = [] }: TeacherCardProps) {
  return (
    <section className="space-y-3 rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-2">
        <RiGroupLine aria-hidden="true" className="size-8 rounded-lg bg-navy50 p-1.5 text-navy800" />
        <h2 className="flex-1 text-base font-semibold text-ink">Informasi Pengajar</h2>
        <span className="rounded-md bg-canvas px-2 py-1 text-xs text-muted-foreground">{(lecture ? 1 : 0) + assistants.length} orang</span>
      </div>
      {lecture && <Teacher lead name={lecture.name} identifier={lecture.npp} image={lecture.image} />}
      {assistants.length > 0 && <>
        <h3 className="text-xs font-medium text-muted-foreground">Asisten Pengampu</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {assistants.map((assistant) => <Teacher key={assistant.id} name={assistant.name} identifier={assistant.nim} image={assistant.image} />)}
        </div>
      </>}
      {!lecture && assistants.length === 0 && <p className="text-sm text-muted-foreground">Informasi pengajar belum tersedia.</p>}
    </section>
  );
}
