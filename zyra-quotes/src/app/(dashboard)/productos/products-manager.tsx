"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type ProductRow = {
  id: string;
  name: string;
  description: string | null;
  unitPrice: string;
  taxPercent: string;
  active: boolean;
};

const empty = { name: "", description: "", unitPrice: "", taxPercent: "0", active: true };

const money = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 2,
});

export function ProductsManager({ products }: { products: ProductRow[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function setField<K extends keyof typeof empty>(field: K, value: (typeof empty)[K]) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function startEdit(p: ProductRow) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description ?? "",
      unitPrice: p.unitPrice,
      taxPercent: p.taxPercent,
      active: p.active,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancel() {
    setEditingId(null);
    setForm(empty);
    setError("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const res = await fetch(editingId ? `/api/products/${editingId}` : "/api/products", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setSaving(false);
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "No se pudo guardar");
      return;
    }
    cancel();
    router.refresh();
  }

  async function onDelete(p: ProductRow) {
    if (!confirm(`¿Eliminar "${p.name}"?`)) return;
    const res = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      alert(body?.error ?? "No se pudo eliminar");
      return;
    }
    router.refresh();
  }

  return (
    <>
      <form className="panel-form" onSubmit={onSubmit}>
        <h2>{editingId ? "Editar producto o servicio" : "Nuevo producto o servicio"}</h2>
        <div className="form-grid">
          <label className="span-2">Nombre *
            <input value={form.name} onChange={(e) => setField("name", e.target.value)} required minLength={2} />
          </label>
          <label>Precio unitario *
            <input
              type="number" min="0" step="0.01" required
              value={form.unitPrice}
              onChange={(e) => setField("unitPrice", e.target.value)}
            />
          </label>
          <label>Impuesto (%)
            <input
              type="number" min="0" max="100" step="0.01"
              value={form.taxPercent}
              onChange={(e) => setField("taxPercent", e.target.value)}
            />
          </label>
          <label className="span-2">Descripción
            <textarea rows={2} value={form.description} onChange={(e) => setField("description", e.target.value)} />
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setField("active", e.target.checked)}
            />
            Activo (disponible al crear cotizaciones)
          </label>
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="form-actions">
          <button type="submit" disabled={saving}>
            {saving ? "Guardando..." : editingId ? "Guardar cambios" : "Agregar"}
          </button>
          {editingId && (
            <button type="button" className="secondary" onClick={cancel}>Cancelar</button>
          )}
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Nombre</th><th>Precio</th><th>Impuesto</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody>
            {products.length === 0 && (
              <tr><td colSpan={5} className="empty">Aún no tienes productos ni servicios.</td></tr>
            )}
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{money.format(Number(p.unitPrice))}</td>
                <td>{Number(p.taxPercent)}%</td>
                <td>{p.active ? "Activo" : "Inactivo"}</td>
                <td className="row-actions">
                  <button className="secondary" onClick={() => startEdit(p)}>Editar</button>
                  <button className="danger" onClick={() => onDelete(p)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}