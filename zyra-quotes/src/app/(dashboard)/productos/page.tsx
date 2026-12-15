import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/session";
import { listProducts } from "@/modules/products/service";
import { ProductsManager } from "./products-manager";

export default async function ProductosPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const products = await listProducts(user.companyId);

  return (
    <section>
      <h1>Productos y servicios</h1>
      <ProductsManager
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description,
          unitPrice: p.unitPrice.toString(),
          taxPercent: p.taxPercent.toString(),
          active: p.active,
        }))}
      />
    </section>
  );
}