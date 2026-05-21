import { getInvestments } from "@/lib/actions/investments"
import { InvestmentsClient } from "@/components/investments/investments-client"

export const dynamic = "force-dynamic"

export default async function InvestimentosPage() {
  const investments = await getInvestments()
  return <InvestmentsClient investments={investments} />
}
