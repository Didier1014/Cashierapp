import { getSalesSummary, getMonthlySales } from "@/lib/actions/sales"
import { getExpensesSummary } from "@/lib/actions/expenses"
import { getCashFlowSummary } from "@/lib/actions/cashflow"
import { getInvestmentsSummary } from "@/lib/actions/investments"
import { ReportsClient } from "@/components/reports/reports-client"

export const dynamic = "force-dynamic"

export default async function RelatoriosPage() {
  const [salesSummary, expensesSummary, cashFlowSummary, investmentsSummary, monthlySales] =
    await Promise.all([
      getSalesSummary(),
      getExpensesSummary(),
      getCashFlowSummary(),
      getInvestmentsSummary(),
      getMonthlySales(),
    ])

  return (
    <ReportsClient
      salesSummary={salesSummary}
      expensesSummary={expensesSummary}
      cashFlowSummary={cashFlowSummary}
      investmentsSummary={investmentsSummary}
      monthlySales={monthlySales}
    />
  )
}
