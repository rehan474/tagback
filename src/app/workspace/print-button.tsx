"use client";

export function PrintButton({ cardId }: { cardId: string }) {
  function printLabel() {
    const card = document.getElementById(cardId);
    if (!card) return;
    card.classList.add("printing-tag");
    try { window.print(); }
    finally { card.classList.remove("printing-tag"); }
  }

  return <button type="button" className="reset" onClick={printLabel}>Print label</button>;
}
