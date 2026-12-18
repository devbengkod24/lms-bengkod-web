import { RiAwardFill, RiFileList3Line } from "@remixicon/react";

export function CertificateIllustration({ name, large = false }: { name?: string; large?: boolean }) {
  return (
    <div aria-hidden="true" className={`grid place-items-center overflow-hidden bg-gradient-to-br from-navy50 via-slate-50 to-blue-100/70 ${large ? "aspect-[1.55] min-h-52 w-full" : "h-44 border-b border-line"}`}>
      {name ? (
        <div className={`relative h-[138px] w-[218px] max-w-[90%] overflow-hidden rounded-sm bg-white p-2 text-navy800 shadow-[0_5px_14px_rgba(30,58,138,0.13)] ${large ? "sm:scale-150 xl:scale-[1.8]" : ""}`}>
          <div className="absolute -left-12 -top-12 size-24 rotate-45 border-r-4 border-[#d6bb82] bg-navy800" />
          <div className="absolute -bottom-12 -right-12 size-24 rotate-45 border-l-4 border-[#d6bb82] bg-navy800" />
          <div className="flex h-full flex-col items-center justify-center border border-[#d6bb82] px-4 text-center">
            <span className="text-[8px] font-bold uppercase tracking-[0.16em]">Bengkel Koding</span>
            <span className="mt-2 font-serif text-[18px] leading-5 tracking-[0.12em]">SERTIFIKAT</span>
            <span className="mt-1 max-w-full truncate text-[10px] font-medium text-slate-600">{name}</span>
            <div className="mt-2 flex items-center gap-2 text-[#b5802a]">
              <span className="h-px w-8 bg-current" />
              <RiAwardFill className="size-6" />
              <span className="h-px w-8 bg-current" />
            </div>
          </div>
        </div>
      ) : (
        <RiFileList3Line className="size-16 rounded-2xl bg-white p-4 text-slate-500 shadow-sm" />
      )}
    </div>
  );
}
