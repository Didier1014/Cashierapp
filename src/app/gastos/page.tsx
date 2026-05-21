import { getExpenses } from "@/lib/actions/expenses"
import { ExpensesClient } from "@/components/expenses/expenses-client"

export const dynamic = "force-dynamic"

export default async function GastosPage() {
  const [expenses] = await Promise.all([getExpenses()])
  return <ExpensesClient expenses={expenses} />
}
