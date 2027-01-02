import { ArrowUpRight, CornerUpLeft, Shield } from "lucide-react";

export function PrivacyBadge({ finder = false }: { finder?: boolean }) {
  return (
    <a className={finder ? "privacy-badge finder-badge" : "privacy-badge"} href="/privacy" referrerPolicy="no-referrer">
      <span className="privacy-mark" aria-hidden="true">
        <Shield size={27} strokeWidth={1.6} />
        <CornerUpLeft size={13} strokeWidth={3} />
      </span>
      <span>{finder ? "How your message is stored" : "Private QR return tags"}</span>
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}
