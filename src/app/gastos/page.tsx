import { getExpenses } from "@/lib/actions/expenses"
import { getProducts } from "@/lib/actions/products"
import { ExpensesClient } from "@/components/expenses/expenses-client"

export default async function GastosPage() {
  const [expenses] = await Promise.all([getExpenses()])
  return <ExpensesClient expenses={expenses} />
}
