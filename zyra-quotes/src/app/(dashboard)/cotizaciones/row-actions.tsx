"use client";

import { useRouter } from "next/navigation";

export function RowActions({ id, draft }: { id: string; draft: boolean }) {
  const router = useRouter();

  async function duplicate() {
    const res = await fetch(`/api/quotations/${id}/duplicate`, { method: "POST" });
    if (!res.ok) return alert("No se pudo duplicar");
    router.refresh();
  }

  async function remove() {
    if (!confirm("¿Eliminar este borrador?")) return;
    const res = await fetch(`/api/quotations/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      return alert(body?.error ?? "No se pudo eliminar");
    }
    router.refresh();
  }

  return (
    <div className="row-actions">
      <button className="secondary" onClick={duplicate}>Duplicar</button>
      {draft && <button className="danger" onClick={remove}>Eliminar</button>}
    </div>
  );
}