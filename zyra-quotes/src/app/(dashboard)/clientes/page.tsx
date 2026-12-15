import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { listCustomers } from "@/modules/customers/service";
import { CustomersManager } from "./customers-manager";

export default async function ClientesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const customers = await listCustomers(user.companyId);

  return (
    <section>
      <h1>Clientes</h1>
      <CustomersManager
        customers={customers.map((c) => ({
          id: c.id,
          name: c.name,
          email: c.email,
          phone: c.phone,
          taxId: c.taxId,
          address: c.address,
          notes: c.notes,
        }))}
      />
    </section>
  );
}