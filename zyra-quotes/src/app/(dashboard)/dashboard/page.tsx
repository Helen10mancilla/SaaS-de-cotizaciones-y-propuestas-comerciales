import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { SignOutButton } from "./sign-out-button";

export default async function DashboardPage() {
  const session = await auth();
  const company = await prisma.company.findUnique({
    where: { id: session!.user.companyId },
  });

  return (
    <main style={{ padding: 32, fontFamily: "system-ui, sans-serif" }}>
      <h1>Panel de {company?.name}</h1>
      <p>Sesión iniciada como {session!.user.email} ({session!.user.role}).</p>
      <SignOutButton />
    </main>
  );
}