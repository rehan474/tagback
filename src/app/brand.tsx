import Image from "next/image";
import Link from "next/link";

function letters(text: string, offset: number) {
  return Array.from(text, (letter, index) => (
    <span key={index} style={{ animationDelay: (index + offset) * 38 + "ms" }}>{letter}</span>
  ));
}

export function Brand({ home = false }: { home?: boolean }) {
  return <Link href={home ? "#top" : "/"} className="brand" aria-label="TagBack home">
    <Image src="/tagback-icon.svg" alt="" width={32} height={30} />
    <span className="wordmark" aria-hidden="true">
      <span>{letters("Tag", 0)}</span><span className="brand-back">{letters("Back", 3)}</span>
    </span>
  </Link>;
}
