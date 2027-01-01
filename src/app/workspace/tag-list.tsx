import Link from "next/link";
import QRCode from "qrcode";
import { ArrowRight, ChevronDown, Inbox } from "lucide-react";
import { getTags, localOrigin, unseal } from "../../lib/local-workspace";
import { labelOptions } from "../../lib/tag-qr";
import { changeLabel } from "./actions";
import { FilterList } from "./filter-list";
import { PrintButton } from "./print-button";

type TagListProps = {
  items: ReturnType<typeof getTags>;
  unreadByTag: ReadonlyMap<string, number>;
};

export async function TagList({ items, unreadByTag }: TagListProps) {
  if (!items.length) return null;
  const tags = await Promise.all(items.map(async (tag) => {
    const url = tag.active ? `${localOrigin()}/t/${unseal(tag.sealed)}` : null;
    return { ...tag, url, qr: url ? await QRCode.toDataURL(url, labelOptions) : null };
  }));

  return (
    <>
      <h2 id="labels" className="workspace-title">Your tags</h2>
      <FilterList kind="tags" key={tags.map(tag => tag.id + tag.active).join(",")} rows={tags.map(tag => ({
        id: tag.id,
        text: tag.nickname + " " + tag.category,
        status: tag.active ? "Active" : "Disabled",
        card: <article className="demo-card tag-card" id={`tag-${tag.id}`} key={tag.id}>
          <h3>{tag.nickname}</h3>
          <p className="tag-meta">{tag.category}<span data-active={Boolean(tag.active)}>{tag.active ? "Active" : "Disabled"}</span></p>
          {tag.qr && tag.url && <>
            <PrintButton key={tag.digest} qrSrc={tag.qr} category={tag.category} finderUrl={tag.url} cardId={`tag-${tag.id}`} />
          </>}
          {unreadByTag.has(tag.id) && <Link className="tag-update" href="/workspace#inbox">
            <Inbox size={16} aria-hidden="true" />{unreadByTag.get(tag.id)} unread for this tag <ArrowRight size={16} aria-hidden="true" />
          </Link>}
          <details className="label-controls" key={tag.digest + tag.active}>
            <summary>{tag.active ? "Manage label" : "Get a new label"}<ChevronDown size={18} aria-hidden="true" /></summary>
            <p>Replacing the QR permanently stops all older copies. Your messages stay in the inbox.</p>
            <div className="workspace-actions">
              <form action={changeLabel.bind(null, "replace", tag.id, tag.digest, tag.active)}>
                <button className="button primary">Generate replacement</button>
              </form>
              {tag.active === 1 && <form action={changeLabel.bind(null, "disable", tag.id, tag.digest, tag.active)}>
                <button className="reset">Disable tag</button>
              </form>}
            </div>
          </details>
        </article>
      }))} />
    </>
  );
}
