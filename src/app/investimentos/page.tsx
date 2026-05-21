import { getInvestments } from "@/lib/actions/investments"
import { InvestmentsClient } from "@/components/investments/investments-client"

export default async function InvestimentosPage() {
  const investments = await getInvestments()
  return <InvestmentsClient investments={investments} />
}
