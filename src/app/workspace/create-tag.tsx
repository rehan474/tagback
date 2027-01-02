import { ChevronDown, Plus, ScanLine } from "lucide-react";
import { categories } from "../../lib/local-workspace";
import { create } from "./actions";

export function CreateTag({ invalid, action = create }: { invalid: boolean; action?: (form: FormData) => Promise<void> }) {
  return (
    <section className="demo-card">
      <h2 className="create-title"><Plus size={21} aria-hidden="true" />Create a tag</h2>
      <form action={action} className="workspace-form">
        <label htmlFor="nickname">Private nickname</label>
        <input id="nickname" name="nickname" required maxLength={60} placeholder="Cabin carry-on" />
        <label htmlFor="category">Category shown to finders</label>
        <div className="select-field"><select id="category" name="category">{categories.map((category) => <option key={category}>{category}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></div>
        {invalid && <p role="alert">Check your tag details. Each workspace holds up to 20 tags.</p>}
        <button className="button primary"><ScanLine size={18} aria-hidden="true" />Generate QR tag</button>
      </form>
    </section>
  );
}
