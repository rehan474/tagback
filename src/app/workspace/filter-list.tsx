"use client";

import { Search, X } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";

type Row = { id: string; text: string; status: string; card: ReactNode };

export function FilterList({ kind, rows }: { kind: "tags" | "messages"; rows: Row[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const input = useRef<HTMLInputElement>(null);
  const tags = kind === "tags";
  const options = tags ? ["All", "Active", "Disabled"] : ["All", "Unread", "Read"];
  const term = query.trim().toLowerCase();
  const visible = rows.filter(row => (filter === "All" || row.status === filter) && row.text.toLowerCase().includes(term));

  function clear() {
    setQuery("");
    setFilter("All");
  }

  useEffect(() => {
    // Reveal the target before the browser follows an inbox or dashboard shortcut.
    function reveal(event: MouseEvent) {
      if (!(event.target instanceof Element) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const hash = event.target.closest("a")?.hash;
      if (tags ? hash === "#labels" || hash?.startsWith("#tag-") : hash === "#inbox") clear();
    }
    document.addEventListener("click", reveal, true);
    return () => document.removeEventListener("click", reveal, true);
  }, [tags]);

  if (!rows.length) return null;
  return <>
    <div className="filter-bar" role="search" aria-label={tags ? "Tag search" : "Message search"}>
      <label className="filter-search">
        <Search size={17} aria-hidden="true" />
        <input ref={input} type="search" aria-label={tags ? "Search tags" : "Search messages"}
          autoComplete="off" placeholder={tags ? "Search nickname or category" : "Search messages or tags"}
          value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      <div className="filter-options" role="group" aria-label={tags ? "Tag status" : "Message status"}>
        {options.map(option => <button type="button" key={option} aria-pressed={filter === option}
          onClick={() => setFilter(option)}>{option}</button>)}
      </div>
      <span role="status">{visible.length} of {rows.length}</span>
    </div>
    {!visible.length && <div className="filter-empty">
      <p>No matching {kind}.</p>
      <button type="button" className="button" onClick={() => { clear(); input.current?.focus(); }}><X size={16} aria-hidden="true" />Clear filters</button>
    </div>}
    <div className={tags ? "workspace-grid" : "message-list"} key={filter}>
      {visible.map(row => <Fragment key={row.id}>{row.card}</Fragment>)}
    </div>
  </>;
}
