import { Mail } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";

const links = [
  { href: "https://github.com/rehan474", label: "GitHub profile", Icon: FaGithub },
  { href: "https://www.linkedin.com/in/mdrehan474", label: "LinkedIn profile", Icon: FaLinkedinIn },
  { href: "mailto:mohorehan@gmail.com", label: "Email Rehan", Icon: Mail },
];

export function ProjectLinks() {
  return <nav aria-label="Connect with Rehan" className="project-links">
    {links.map(({ href, label, Icon }) => <a className="icon-button social-link" href={href} key={label} aria-label={label}>
      <Icon size={19} aria-hidden="true" />
      <span className="social-tooltip" aria-hidden="true">{label}</span>
    </a>)}
  </nav>;
}
