type Scene = "home" | "sign-in" | "scan" | "privacy" | "finder" | "inbox" | "label";

export function Skeleton({ scene }: { scene: Scene }) {
  const wide = scene === "home" || scene === "sign-in";
  return <div className={"skeleton sk-" + scene} role="status">
    <span className="sk-status">Loading {scene}…</span>
    <div aria-hidden="true">
      <div className="sk-header"><i /><i /></div>
      <div className="sk-grid">
        {wide && <i className="sk-visual" />}
        <div className="sk-card">
          <i className="sk-kicker" /><i className="sk-heading" />
          <i /><i className="sk-short" />
          {scene === "label" && <i className="sk-code" />}
          {scene === "finder" && <i className="sk-field" />}
          <i className="sk-action" />
          {(scene === "scan" || scene === "sign-in") && <i className="sk-action" />}
        </div>
        {(scene === "inbox" || scene === "privacy") && <div className="sk-card">
          <i className="sk-heading" /><i /><i className="sk-short" /><i className="sk-field" />
        </div>}
      </div>
    </div>
  </div>;
}
