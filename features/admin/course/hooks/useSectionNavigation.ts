import { useEffect, useState } from "react";

// Layar < 1024 px diberi peringatan sebelum membuka halaman kelola section.
export function useSectionNavigation() {
  const [isMobile, setIsMobile] = useState(false);
  const [isWarningOpen, setIsWarningOpen] = useState(false);
  const [pendingUrl, setPendingUrl] = useState<string | null>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const openSection = (url: string) => {
    if (isMobile) {
      setPendingUrl(url);
      setIsWarningOpen(true);
    } else {
      window.location.href = url;
    }
  };

  const cancel = () => {
    setIsWarningOpen(false);
    setPendingUrl(null);
  };

  const proceed = () => {
    if (pendingUrl) window.location.href = pendingUrl;
  };

  return { openSection, isWarningOpen, cancel, proceed };
}
