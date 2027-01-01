// Badge counts always describe the active inbox, even while browsing the archive.
export function summarizeInbox<T extends { tagId: string; archived: number; isRead: number }>(
  messages: readonly T[], archived: boolean,
) {
  const inbox: T[] = [];
  const unreadByTag = new Map<string, number>();
  let unreadCount = 0;
  for (const message of messages) {
    if (Boolean(message.archived) === archived) inbox.push(message);
    if (message.archived || message.isRead) continue;
    unreadCount++;
    unreadByTag.set(message.tagId, (unreadByTag.get(message.tagId) ?? 0) + 1);
  }
  return { inbox, unreadCount, unreadByTag };
}
