import { getSalesSummary, getMonthlySales } from "@/lib/actions/sales"
import { getExpensesSummary } from "@/lib/actions/expenses"
import { getCashFlowSummary } from "@/lib/actions/cashflow"
import { getInvestmentsSummary } from "@/lib/actions/investments"
import { DashboardClient } from "@/components/dashboard/dashboard-client"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const [salesSummary, expensesSummary, cashFlowSummary, investmentsSummary, monthlySales] =
    await Promise.all([
      getSalesSummary(),
      getExpensesSummary(),
      getCashFlowSummary(),
      getInvestmentsSummary(),
      getMonthlySales(),
    ])

  return (
    <DashboardClient
      salesSummary={salesSummary}
      expensesSummary={expensesSummary}
      cashFlowSummary={cashFlowSummary}
      investmentsSummary={investmentsSummary}
      monthlySales={monthlySales}
    />
  )
}
