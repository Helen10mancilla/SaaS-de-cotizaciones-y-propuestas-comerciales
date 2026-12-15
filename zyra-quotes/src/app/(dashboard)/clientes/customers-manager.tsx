"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type CustomerRow = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  taxId: string | null;
  address: string | null;
  notes: string | null;
};

const empty = { name: "", email: "", phone: "", taxId: "", address: "", notes: "" };

export function CustomersManager({ customers }: { customers: CustomerRow[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function setField(field: keyof typeof empty, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function startEdit(c: CustomerRow) {
    setEditingId(c.id);
    setForm({
      name: c.name,
      email: c.email ?? "",
      phone: c.phone ?? "",
      taxId: c.taxId ?? "",
      address: c.address ?? "",
      notes: c.notes ?? "",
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

    const res = await fetch(editingId ? `/api/customers/${editingId}` : "/api/customers", {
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

  async function onDelete(c: CustomerRow) {
    if (!confirm(`¿Eliminar a ${c.name}?`)) return;
    const res = await fetch(`/api/customers/${c.id}`, { method: "DELETE" });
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
        <h2>{editingId ? "Editar cliente" : "Nuevo cliente"}</h2>
        <div className="form-grid">
          <label>Nombre *
            <input value={form.name} onChange={(e) => setField("name", e.target.value)} required minLength={2} />
          </label>
          <label>Correo
            <input type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} />
          </label>
          <label>Teléfono
            <input value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
          </label>
          <label>NIT / Documento
            <input value={form.taxId} onChange={(e) => setField("taxId", e.target.value)} />
          </label>
          <label className="span-2">Dirección
            <input value={form.address} onChange={(e) => setField("address", e.target.value)} />
          </label>
          <label className="span-2">Notas
            <textarea rows={2} value={form.notes} onChange={(e) => setField("notes", e.target.value)} />
          </label>
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="form-actions">
          <button type="submit" disabled={saving}>
            {saving ? "Guardando..." : editingId ? "Guardar cambios" : "Agregar cliente"}
          </button>
          {editingId && (
            <button type="button" className="secondary" onClick={cancel}>Cancelar</button>
          )}
        </div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Nombre</th><th>Correo</th><th>Teléfono</th><th>NIT</th><th></th></tr>
          </thead>
          <tbody>
            {customers.length === 0 && (
              <tr><td colSpan={5} className="empty">Aún no tienes clientes.</td></tr>
            )}
            {customers.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.email ?? "—"}</td>
                <td>{c.phone ?? "—"}</td>
                <td>{c.taxId ?? "—"}</td>
                <td className="row-actions">
                  <button className="secondary" onClick={() => startEdit(c)}>Editar</button>
                  <button className="danger" onClick={() => onDelete(c)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}