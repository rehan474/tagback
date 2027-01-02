import Link from "next/link";
import { Inbox, Tags } from "lucide-react";
import { InboxRefresh } from "../workspace/inbox-refresh";

type Tag = { id: string; nickname: string; category: string; active: boolean };
type Message = { id: string; nickname: string; body: string; created_at: string };

export function OwnerOverview({ tags, messages, labels }: { labels: boolean; tags: Tag[]; messages: Message[] }) {
  return (
    <div className="workspace-grid">
      <section className="demo-card">
        <h2 className="create-title"><Tags aria-hidden="true" size={21} />Recent tags</h2>
        {!tags.length && <p className="inbox-placeholder">No tags in this account yet.</p>}
        {tags.map(tag => (
          <article key={tag.id} className="workspace-message">
            <strong>{tag.nickname}</strong>
            <p className="tag-meta">{tag.category}<span data-active={tag.active}>{tag.active ? "Active" : "Disabled"}</span></p>
            {labels && tag.active && <Link className="button" href={`/account/labels/${tag.id}`}>View label</Link>}
          </article>
        ))}
      </section>
      <section className="demo-card">
        <div className="inbox-heading">
          <h2 className="create-title"><Inbox aria-hidden="true" size={21} />Private inbox</h2>
          <InboxRefresh />
        </div>
        {!messages.length && <p className="inbox-placeholder">No finder messages yet.</p>}
        {messages.map(message => (
          <article key={message.id} className="workspace-message">
            <strong>{message.nickname}</strong>
            <p>{message.body}</p>
            <time dateTime={message.created_at}>{new Date(message.created_at).toISOString().slice(0, 16).replace("T", " ")} UTC</time>
          </article>
        ))}
      </section>
    </div>
  );
}
