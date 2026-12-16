import Modal from "@/features/shared/components/Modal";
import { Button } from "@/features/shared/ui";

const contact = "bengkelkodingdev@gmail.com";

export function PremiumEnrollment({ open, close, pathName }: { open: boolean; close: () => void; pathName: string }) {
  const subject = `Daftar Learning Path: ${pathName}`;
  const body = `Halo Admin Bengkel Koding,\n\nSaya ingin mendaftar ${pathName}.\n\nNama:\nNIM:\nEmail:\nNo. HP:\n\nTerima kasih.`;
  return (
    <Modal isOpen={open} onClose={close} title="Daftar Premium">
      <div className="space-y-4 pt-4 text-sm">
        <p className="text-muted-foreground">Hubungi admin melalui email untuk mendaftar kelas premium pada jalur ini.</p>
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-canvas p-3">
          <a href={`mailto:${contact}`} className="break-all text-navy800 hover:underline">{contact}</a>
          <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(contact)}>Salin</Button>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" onClick={close}>Tutup</Button>
          <Button asChild className="bg-navy800 hover:bg-navy700">
            <a href={`mailto:${contact}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}>Buka Email</a>
          </Button>
        </div>
      </div>
    </Modal>
  );
}
