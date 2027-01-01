import Link from "next/link";
import { Archive, ArchiveRestore, ArrowDownRight, Inbox, Mail, MailOpen } from "lucide-react";
import type { getInbox } from "../../lib/local-workspace";
import { updateMessage } from "./actions";
import { FilterList } from "./filter-list";
import { InboxRefresh } from "./inbox-refresh";

type InboxProps = {
  inbox: ReturnType<typeof getInbox>;
  archived: boolean;
  unreadCount: number;
};

export function PrivateInbox({ inbox, archived, unreadCount }: InboxProps) {
  return (
    <section className="demo-card">
      <div className="inbox-heading" id="inbox">
        <h2>Private inbox <span className="unread-count">{unreadCount} unread</span></h2>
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
            <strong><a className="tag-jump" href={`#tag-${message.tagId}`}><span>{message.nickname}</span><ArrowDownRight size={16} aria-hidden="true" /></a>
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
  );
}
