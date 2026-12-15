import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { formatMoney } from "@/lib/format";
import { STATUS_LABEL } from "@/modules/quotations/status";
import { listQuotations } from "@/modules/quotations/service";
import { RowActions } from "./row-actions";

export default async function CotizacionesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [quotations, company] = await Promise.all([
    listQuotations(user.companyId),
    prisma.company.findUnique({ where: { id: user.companyId }, select: { currency: true } }),
  ]);
  const currency = company?.currency ?? "COP";

  return (
    <section>
      <div className="page-head">
        <h1>Cotizaciones</h1>
        <Link className="btn-link" href="/cotizaciones/nueva">Nueva cotización</Link>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>N.º</th><th>Título</th><th>Cliente</th><th>Estado</th><th>Total</th><th></th></tr>
          </thead>
          <tbody>
            {quotations.length === 0 && (
              <tr><td colSpan={6} className="empty">Aún no tienes cotizaciones.</td></tr>
            )}
            {quotations.map((q) => (
              <tr key={q.id}>
                <td>{String(q.number).padStart(4, "0")}</td>
                <td><Link href={`/cotizaciones/${q.id}`}>{q.title}</Link></td>
                <td>{q.customer.name}</td>
                <td><span className={`badge badge-${q.status.toLowerCase()}`}>{STATUS_LABEL[q.status]}</span></td>
                <td>{formatMoney(Number(q.total), currency)}</td>
                <td><RowActions id={q.id} draft={q.status === "DRAFT"} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}