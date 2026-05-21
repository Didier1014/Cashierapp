import { getCashFlow, getCashFlowSummary } from "@/lib/actions/cashflow"
import { CashFlowClient } from "@/components/cashflow/cashflow-client"

export const dynamic = "force-dynamic"

export default async function FluxoCaixaPage() {
  const [entries, summary] = await Promise.all([getCashFlow(), getCashFlowSummary()])
  return <CashFlowClient entries={entries} summary={summary} />
}
