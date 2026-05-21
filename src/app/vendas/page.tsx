import { getSales } from "@/lib/actions/sales"
import { getProducts } from "@/lib/actions/products"
import { SalesClient } from "@/components/sales/sales-client"

export default async function VendasPage() {
  const [sales, products] = await Promise.all([getSales(), getProducts()])
  return <SalesClient sales={sales} products={products} />
}
