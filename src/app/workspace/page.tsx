import { notFound } from "next/navigation";
import { getInbox, getSession, getTags, localEnabled } from "../../lib/local-workspace";
import { CreateTag } from "./create-tag";
import { PrivateInbox } from "./inbox";
import { TagList } from "./tag-list";
import { WorkspaceHeader, WorkspaceNav, WorkspaceStart } from "./workspace-header";
import { summarizeInbox } from "./summarize-inbox";

export const dynamic = "force-dynamic";

export default async function Workspace({ searchParams }: { searchParams: Promise<{ error?: string; view?: string }> }) {
  if (!localEnabled()) notFound();
  const session = await getSession();
  if (!session) {
    return <main className="workspace-shell"><WorkspaceNav /><WorkspaceStart /></main>;
  }

  const { error, view } = await searchParams;
  const archived = view === "archive";
  const tags = getTags(session.owner);
  const { inbox, unreadCount, unreadByTag } = summarizeInbox(getInbox(session.owner), archived);

  return (
    <main className="workspace-shell">
      <WorkspaceNav />
      <WorkspaceHeader expires={session.expires} hasTags={tags.length > 0}
        activeCount={tags.filter(tag => tag.active).length} unreadCount={unreadCount} />
      {error === "stale" && <p role="alert">This tag changed in another tab. Check its current label before trying again.</p>}
      <div className="workspace-grid">
        <CreateTag invalid={error === "tag"} />
        <PrivateInbox inbox={inbox} archived={archived} unreadCount={unreadCount} />
      </div>
      <TagList items={tags} unreadByTag={unreadByTag} />
    </main>
  );
}
