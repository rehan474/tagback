import Link from "next/link";

export default function Privacy() {
  return (
    <main className="workspace-shell finder privacy">
      <Link href="/">← TagBack</Link>
      <h1>Privacy in the preview</h1>
      <h2>Trying the demo</h2>
      <p>The homepage uses sample messages in the current tab. Reloading clears that simulation.</p>
      <h2>Scanning a local tag</h2>
      <p>Anyone with the finder link can see the item category and leave a message. The owner sees everything you type. Use sample details and leave out names, addresses and phone numbers.</p>
      <h2>Your workspace</h2>
      <p>This Mac stores item nicknames, tag records, message text, timestamps and inbox status in SQLite. A browser cookie gives access for seven days. Anyone using that browser profile can open the inbox.</p>
      <h2>Managing access</h2>
      <p>Disable a tag to stop new messages. Replacing a label invalidates older copies. Archiving keeps messages available. Expired workspaces are removed when a new workspace starts. Clearing cookies ends your access but leaves the stored records until cleanup.</p>
      <Link className="inline-link" href="/#demo">Try the sample demo</Link>
    </main>
  );
}
