import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import "@/styles/dashboard.css";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/login");

  return (
    <div className="app-shell">
      <nav className="app-nav">
        <strong>Zyra Quotes</strong>
        <Link href="/dashboard">Panel</Link>
        <Link href="/clientes">Clientes</Link>
        <Link href="/productos">Productos</Link>
        <Link href="/cotizaciones">Cotizaciones</Link>
      </nav>
      <main className="app-main">{children}</main>
    </div>
  );
}