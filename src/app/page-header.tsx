import { Brand } from "./brand";
import { CircleUserRound, ScanLine, ShieldCheck, Tag, KeyRound, UserPlus, CircleHelp } from "lucide-react";
import { BackLink } from "./back-link";

const icons = { Privacy: ShieldCheck, Scanner: ScanLine, Finder: Tag, Account: CircleUserRound, "Sign in": KeyRound, "Sign up": UserPlus, Help: CircleHelp };

export function PageHeader({ page }: { page: keyof typeof icons }) {
  const Icon = icons[page];
  return <header className="page-header">
    <BackLink />
    <Brand />
    <span className="page-kind" title={page}><Icon size={18} aria-hidden="true" /><span>{page}</span></span>
  </header>;
}
