"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { calcTotals } from "@/modules/quotations/calc";
import { formatMoney } from "@/lib/format";

type Customer = { id: string; name: string };
type Product = {
  id: string;
  name: string;
  description: string | null;
  unitPrice: string;
  taxPercent: string;
};
type Line = {
  key: string;
  name: string;
  description: string;
  quantity: string;
  unitPrice: string;
  discountPercent: string;
  taxPercent: string;
};
type Initial = {
  id: string;
  locked: boolean;
  customerId: string;
  title: string;
  validUntil: string;
  terms: string;
  notes: string;
  items: Omit<Line, "key">[];
};

const newKey = () => crypto.randomUUID();

const blankLine = (): Line => ({
  key: newKey(),
  name: "",
  description: "",
  quantity: "1",
  unitPrice: "0",
  discountPercent: "0",
  taxPercent: "0",
});

export function QuotationForm({
  customers,
  products,
  currency,
  defaultValidUntil,
  quotation,
}: {
  customers: Customer[];
  products: Product[];
  currency: string;
  defaultValidUntil: string;
  quotation?: Initial;
}) {
  const router = useRouter();
  const locked = quotation?.locked ?? false;

  const [customerId, setCustomerId] = useState(quotation?.customerId ?? customers[0]?.id ?? "");
  const [title, setTitle] = useState(quotation?.title ?? "");
  const [validUntil, setValidUntil] = useState(quotation?.validUntil ?? defaultValidUntil);
  const [terms, setTerms] = useState(quotation?.terms ?? "");
  const [notes, setNotes] = useState(quotation?.notes ?? "");
  const [lines, setLines] = useState<Line[]>(
    quotation ? quotation.items.map((i) => ({ ...i, key: newKey() })) : [blankLine()],
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const totals = calcTotals(
    lines.map((l) => ({
      quantity: Number(l.quantity) || 0,
      unitPrice: Number(l.unitPrice) || 0,
      discountPercent: Number(l.discountPercent) || 0,
      taxPercent: Number(l.taxPercent) || 0,
    })),
  );

  function updateLine(key: string, field: keyof Omit<Line, "key">, value: string) {
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, [field]: value } : l)));
  }

  function removeLine(key: string) {
    setLines((ls) => (ls.length === 1 ? ls : ls.filter((l) => l.key !== key)));
  }

  function addProduct(productId: string) {
    const p = products.find((x) => x.id === productId);
    if (!p) return;
    const line: Line = {
      key: newKey(),
      name: p.name,
      description: p.description ?? "",
      quantity: "1",
      unitPrice: p.unitPrice,
      discountPercent: "0",
      taxPercent: p.taxPercent,
    };
    setLines((ls) => (ls.length === 1 && !ls[0].name ? [line] : [...ls, line]));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      customerId,
      title,
      validUntil,
      terms,
      notes,
      items: lines.map(({ key: _key, ...rest }) => rest),
    };

    const res = await fetch(quotation ? `/api/quotations/${quotation.id}` : "/api/quotations", {
      method: quotation ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.error ?? "No se pudo guardar");
      return;
    }
    router.push("/cotizaciones");
    router.refresh();
  }

  return (
    <form className="panel-form" onSubmit={onSubmit}>
      {locked && (
        <p className="notice">Esta cotización ya no es un borrador, por eso no se puede modificar.</p>
      )}

      <fieldset disabled={locked} className="plain-fieldset">
        <div className="form-grid">
          <label>Cliente *
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} required>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label>Válida hasta
            <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
          </label>
          <label className="span-2">Título *
            <input value={title} onChange={(e) => setTitle(e.target.value)} required minLength={2} maxLength={160} />
          </label>
        </div>

        <h2 className="section-title">Productos y servicios</h2>

        <div className="table-wrap">
          <table className="items-table">
            <thead>
              <tr>
                <th>Descripción</th><th>Cant.</th><th>Precio</th><th>Desc. %</th><th>Imp. %</th><th>Total</th><th></th>
              </tr>
            </thead>
            <tbody>
              {lines.map((l) => {
                const lineTotal = calcTotals([{
                  quantity: Number(l.quantity) || 0,
                  unitPrice: Number(l.unitPrice) || 0,
                  discountPercent: Number(l.discountPercent) || 0,
                  taxPercent: Number(l.taxPercent) || 0,
                }]).total;
                return (
                  <tr key={l.key}>
                    <td>
                      <input
                        placeholder="Nombre" required value={l.name}
                        onChange={(e) => updateLine(l.key, "name", e.target.value)}
                      />
                      <input
                        placeholder="Detalle (opcional)" value={l.description}
                        onChange={(e) => updateLine(l.key, "description", e.target.value)}
                      />
                    </td>
                    <td><input type="number" min="0.01" step="0.01" required value={l.quantity} onChange={(e) => updateLine(l.key, "quantity", e.target.value)} /></td>
                    <td><input type="number" min="0" step="0.01" required value={l.unitPrice} onChange={(e) => updateLine(l.key, "unitPrice", e.target.value)} /></td>
                    <td><input type="number" min="0" max="100" step="0.01" value={l.discountPercent} onChange={(e) => updateLine(l.key, "discountPercent", e.target.value)} /></td>
                    <td><input type="number" min="0" max="100" step="0.01" value={l.taxPercent} onChange={(e) => updateLine(l.key, "taxPercent", e.target.value)} /></td>
                    <td className="num">{formatMoney(lineTotal, currency)}</td>
                    <td><button type="button" className="danger" onClick={() => removeLine(l.key)}>✕</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="form-actions">
          <button type="button" className="secondary" onClick={() => setLines((ls) => [...ls, blankLine()])}>
            + Línea en blanco
          </button>
          {products.length > 0 && (
            <select
              value=""
              onChange={(e) => addProduct(e.target.value)}
              aria-label="Agregar desde el catálogo"
            >
              <option value="">+ Agregar desde el catálogo…</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          )}
        </div>

        <div className="totals">
          <div><span>Subtotal</span><span>{formatMoney(totals.subtotal, currency)}</span></div>
          <div><span>Descuentos</span><span>− {formatMoney(totals.discountTotal, currency)}</span></div>
          <div><span>Impuestos</span><span>{formatMoney(totals.taxTotal, currency)}</span></div>
          <div className="grand"><span>Total</span><span>{formatMoney(totals.total, currency)}</span></div>
        </div>

        <div className="form-grid">
          <label className="span-2">Condiciones comerciales
            <textarea rows={3} value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="Forma de pago, tiempos de entrega, garantías…" />
          </label>
          <label className="span-2">Notas
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>
        </div>
      </fieldset>

      {error && <p className="form-error">{error}</p>}

      {!locked && (
        <div className="form-actions">
          <button type="submit" disabled={saving}>
            {saving ? "Guardando..." : quotation ? "Guardar cambios" : "Guardar borrador"}
          </button>
          <button type="button" className="secondary" onClick={() => router.push("/cotizaciones")}>
            Cancelar
          </button>
        </div>
      )}
    </form>
  );
}