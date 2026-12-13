import Link from "next/link";

export interface DashboardFooterProps {
  variant: "default" | "with-links";
}

/**
 * Teks dan tautan dipertahankan persis dari legacy: admin `Footer.tsx`
 * ("default") dan student/alumni `Footer.tsx` ("with-links").
 */
export function DashboardFooter({ variant }: DashboardFooterProps) {
  if (variant === "with-links") {
    return (
      <footer className="w-full px-2 py-4 lg:px-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between border-t border-line pt-4 text-muted-foreground">
          <p className="text-xs lg:text-sm">© 2026 Bengkel Koding</p>
          <div className="flex items-center gap-1 md:gap-2">
            <Link className="text-xs lg:text-sm" href="/terms">
              Terms
            </Link>{" "}
            •{" "}
            <Link className="text-xs lg:text-sm" href="/privacy">
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  const currentYear = new Date().getFullYear();

  return (
    <footer className="p-4 text-center">
      <p className="text-xs text-muted-foreground">
        © 2023-{currentYear} bengkelkoding.dinus.ac.id All rights reserved.
      </p>
    </footer>
  );
}
