import { changeMessage } from "./messages";
import Link from "next/link";
import { Inbox, Tags } from "lucide-react";
import { InboxRefresh } from "../workspace/inbox-refresh";

type Tag = { id: string; nickname: string; category: string; active: boolean };
type Message = { id: string; nickname: string; body: string; is_read: boolean; created_at: string };

export function OwnerOverview({ tags, messages, labels, archived }: { archived: boolean; labels: boolean; tags: Tag[]; messages: Message[] }) {
  return (
    <div className="workspace-grid">
      <section className="demo-card">
        <h2 className="create-title"><Tags aria-hidden="true" size={21} />Recent tags</h2>
        {!tags.length && <p className="inbox-placeholder">No tags in this account yet.</p>}
        {tags.map(tag => (
          <article key={tag.id} className="workspace-message">
            <strong>{tag.nickname}</strong>
            <p className="tag-meta">{tag.category}<span data-active={tag.active}>{tag.active ? "Active" : "Disabled"}</span></p>
            {labels && <Link className="button" href={`/account/labels/${tag.id}`}>{tag.active ? "View label" : "Replace label"}</Link>}
          </article>
        ))}
      </section>
      <section className="demo-card">
        <div className="inbox-heading">
          <h2 className="create-title"><Inbox aria-hidden="true" size={21} />Private inbox</h2>
          <InboxRefresh />
        </div>
        <nav className="inbox-tabs" aria-label="Message folders">
          <Link href="/account" aria-current={!archived ? "page" : undefined}>Inbox</Link>
          <Link href="/account?view=archive" aria-current={archived ? "page" : undefined}>Archive</Link>
        </nav>
        {!messages.length && <p className="inbox-placeholder">{archived ? "No archived messages." : "No finder messages yet."}</p>}
        {messages.map(message => (
          <article key={message.id} className="workspace-message" data-unread={!message.is_read}>
            <strong>{message.nickname}{!message.is_read && <span className="unread-count">Unread</span>}</strong>
            <p>{message.body}</p>
            <time dateTime={message.created_at}>{new Date(message.created_at).toISOString().slice(0, 16).replace("T", " ")} UTC</time>
            <div className="workspace-actions">
              <form action={changeMessage.bind(null, message.id, "is_read", !message.is_read)}>
                <button className="reset">Mark {message.is_read ? "unread" : "read"}</button>
              </form>
              <form action={changeMessage.bind(null, message.id, "archived", !archived)}>
                <button className="reset">{archived ? "Restore to inbox" : "Archive message"}</button>
              </form>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
