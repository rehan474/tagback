import { SessionAccess } from "./session-access";
import { FilterList } from "./filter-list";
import { Brand } from "../brand";
import { DemoVideo } from "../demo-video";
import { BackLink } from "../back-link";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { labelOptions } from "../../lib/tag-qr";
import QRCode from "qrcode";
import Image from "next/image";
import { ArrowRight, Inbox, Tags, ChevronDown, ScanLine, ShieldCheck, Plus, Archive, Mail, MailOpen, ArchiveRestore } from "lucide-react";
import { addTag, categories, disableTag, replaceTag, getInbox, setMessageState, getOwner, getSession, renewOwner, getTags, localEnabled, localOrigin, startOwner, unseal } from "../../lib/local-workspace";
import { InboxRefresh } from "./inbox-refresh";
import { PrintButton } from "./print-button";

export const dynamic = "force-dynamic";

async function start() {
  "use server";
  if (!localEnabled()) notFound();
  await startOwner();
  redirect("/workspace");
}

async function renew() {
  "use server";
  if (!await renewOwner()) redirect("/workspace");
  return "Access renewed";
}

async function create(form: FormData) {
  "use server";
  const owner = await getOwner();
  if (!owner) redirect("/workspace");
  const nickname = String(form.get("nickname") ?? "").trim();
  const category = String(form.get("category") ?? "");
  redirect(addTag(owner, nickname, category) ? "/workspace" : "/workspace?error=tag");
}

async function changeLabel(action: "replace" | "disable", id: string, digest: string, active: number) {
  "use server";
  const owner = await getOwner();
  if (!owner) redirect("/workspace");
  const changed = action === "replace"
    ? replaceTag(owner, id, digest, active)
    : disableTag(owner, id, digest);
  if (!changed) redirect("/workspace?error=stale");
  redirect(`/workspace#tag-${id}`);
}

async function updateMessage(tagId: string, nonce: string, field: "read" | "archive", value: boolean) {
  "use server";
  const owner = await getOwner();
  if (!owner) redirect("/workspace");
  setMessageState(owner, tagId, nonce, field, value);
  revalidatePath("/workspace");
}

export default async function Workspace({ searchParams }: { searchParams: Promise<{ error?: string; view?: string }> }) {
  if (!localEnabled()) notFound();
  const session = await getSession();
  const { error, view } = await searchParams;
  const navigation = (
    <nav className="owner-nav">
      <BackLink />
      <Brand />
      <DemoVideo />
      <Link href="/scan" className="owner-tool"><ScanLine size={17} aria-hidden="true" />Scan a tag</Link>
      <Link href="/privacy" className="owner-tool"><ShieldCheck size={17} aria-hidden="true" />Privacy</Link>
    </nav>
  );
  if (!session) {
    return <main className="workspace-shell">
      {navigation}
      <section className="owner-banner owner-start">
        <p className="eyebrow"><i aria-hidden="true" />Local preview</p>
        <h1>Give your things<br />a <span>way back.</span></h1>
        <p>Create a printable QR tag and receive finder messages in your private inbox.</p>
        <form action={start}><button className="button primary">Start local workspace <ArrowRight size={18} aria-hidden="true" /></button></form>
        <small>Use sample data. Links work only on this computer. This browser keeps access for seven days.</small>
      </section>
    </main>;
  }

  const { owner } = session;
  const messages = getInbox(owner);
  const archived = view === "archive";
  const inbox = messages.filter(message => Boolean(message.archived) === archived);
  const unread = messages.filter(message => !message.archived && !message.isRead);
  const unreadByTag = new Map<string, number>();
  for (const message of unread) {
    unreadByTag.set(message.tagId, (unreadByTag.get(message.tagId) ?? 0) + 1);
  }
  const tags = await Promise.all(getTags(owner).map(async (tag) => {
    const url = tag.active ? `${localOrigin()}/t/${unseal(tag.sealed)}` : null;
    return { ...tag, url, qr: url ? await QRCode.toDataURL(url, labelOptions) : null };
  }));

  return (
    <main className="workspace-shell">
      {navigation}
      <header className="owner-banner">
        <p className="eyebrow"><i aria-hidden="true" />Local workspace</p>
        <h1>My tags</h1>
        <div className="owner-stats">
          <a href={tags.length ? "#labels" : "#nickname"}><Tags size={16} aria-hidden="true" />{tags.filter(tag => tag.active).length} active</a>
          <Link href="/workspace#inbox"><Inbox size={16} aria-hidden="true" />{unread.length} unread</Link>
        </div>
        <small>Use sample data. QR links work on this computer only.</small>
        <SessionAccess expires={session.expires} renew={renew} />
      </header>
      {error === "stale" && <p role="alert">This tag changed in another tab. Check its current label before trying again.</p>}
      <div className="workspace-grid">
        <section className="demo-card">
          <h2 className="create-title"><Plus size={21} aria-hidden="true" />Create a tag</h2>
          <form action={create} className="workspace-form">
            <label htmlFor="nickname">Private nickname</label>
            <input id="nickname" name="nickname" required maxLength={60} placeholder="Cabin carry-on" />
            <label htmlFor="category">Category shown to finders</label>
            <div className="select-field"><select id="category" name="category">{categories.map((category) => <option key={category}>{category}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></div>
            {error === "tag" && <p role="alert">Check your tag details. Each workspace holds up to 20 tags.</p>}
            <button className="button primary"><ScanLine size={18} aria-hidden="true" />Generate QR tag</button>
          </form>
        </section>
        <section className="demo-card">
          <div className="inbox-heading" id="inbox">
            <h2>Private inbox <span className="unread-count">{unread.length} unread</span></h2>
            <InboxRefresh />
          </div>
          <nav className="inbox-tabs" aria-label="Message folders">
            <Link aria-current={!archived ? "page" : undefined} href="/workspace#inbox"><Inbox size={16} aria-hidden="true" />Inbox</Link>
            <Link aria-current={archived ? "page" : undefined} href="/workspace?view=archive#inbox"><Archive size={16} aria-hidden="true" />Archive</Link>
          </nav>
            {inbox.length === 0 && <p className="inbox-placeholder"><MailOpen size={24} aria-hidden="true" />{archived ? "Archived messages will appear here." : "Your inbox is clear. Send a message from a finder page to try it."}</p>}
          <FilterList kind="messages" key={archived ? "archive" : "inbox"} rows={inbox.map(message => ({
            id: message.tagId + message.nonce,
            text: message.nickname + " " + message.body,
            status: message.isRead ? "Read" : "Unread",
            card: (
              <article className="workspace-message" data-unread={!message.isRead} key={message.tagId + message.nonce}>
                <strong><a href={`#tag-${message.tagId}`}>{message.nickname}</a>
                  {!message.isRead && <span className="unread-count">Unread</span>}
                </strong>
                <p>{message.body}</p>
                <time dateTime={new Date(message.created).toISOString()}>{new Date(message.created).toISOString().slice(0, 16).replace("T", " ")} UTC</time>
                <div className="workspace-actions">
                  <form action={updateMessage.bind(null, message.tagId, message.nonce, "read", !message.isRead)}>
                    <button className="reset">{message.isRead ? <Mail size={16} aria-hidden="true" /> : <MailOpen size={16} aria-hidden="true" />}Mark {message.isRead ? "unread" : "read"}</button>
                  </form>
                  <form action={updateMessage.bind(null, message.tagId, message.nonce, "archive", !archived)}>
                    <button className="reset">{archived ? <ArchiveRestore size={16} aria-hidden="true" /> : <Archive size={16} aria-hidden="true" />}{archived ? "Restore to inbox" : "Archive message"}</button>
                  </form>
                </div>
              </article>
            )
          }))} />
        </section>
      </div>
      {tags.length > 0 && <h2 id="labels" className="workspace-title">Your tags</h2>}
      <FilterList kind="tags" key={tags.map(tag => tag.id + tag.active).join(",")} rows={tags.map(tag => ({
        id: tag.id,
        text: tag.nickname + " " + tag.category,
        status: tag.active ? "Active" : "Disabled",
        card: <article className="demo-card tag-card" id={`tag-${tag.id}`} key={tag.id}>
          <h3>{tag.nickname}</h3>
          <p className="tag-meta">{tag.category}<span data-active={Boolean(tag.active)}>{tag.active ? "Active" : "Disabled"}</span></p>
          {tag.qr && tag.url && <>
            <div className="label-stage">
              <div className="print-label">
                <strong><Image src="/tagback-icon.svg" alt="" width={26} height={24} />TagBack</strong>
                {/* The PNG is generated by the server and contains only the finder URL. */}
                <img alt={`Printable QR code for ${tag.category}`} src={tag.qr} width={160} height={160} />
                <span>Found this? Scan to contact the owner.</span>
                <small>Local test · This computer only</small>
              </div>
              <div className="label-rails" aria-hidden="true"><i /><i /></div>
            </div>
            <div className="workspace-actions">
              <a className="inline-link" href={tag.url} referrerPolicy="no-referrer">Open finder page ↗</a>
              <PrintButton key={tag.digest} finderUrl={tag.url} cardId={`tag-${tag.id}`} />

            </div>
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
    </main>
  );
}
