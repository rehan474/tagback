import { Mail } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";

const project = "https://github.com/rehan474/tagback";
const linkedin = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(project)}`;
const mail = `mailto:?subject=${encodeURIComponent("TagBack · Build with Codex")}&body=${encodeURIComponent(`Take a look at TagBack, printable return tags for your belongings.\n\n${project}`)}`;

const links = [
  { href: project, label: "GitHub repository", Icon: FaGithub },
  { href: linkedin, label: "Share on LinkedIn", Icon: FaLinkedinIn },
  { href: mail, label: "Share by email", Icon: Mail },
];

export function ProjectLinks() {
  return <nav aria-label="Project and sharing links" className="project-links">
    {links.map(({ href, label, Icon }) => <a className="icon-button social-link" href={href} key={label} aria-label={label}>
      <Icon size={19} aria-hidden="true" />
      <span className="social-tooltip" aria-hidden="true">{label}</span>
    </a>)}
  </nav>;
}
