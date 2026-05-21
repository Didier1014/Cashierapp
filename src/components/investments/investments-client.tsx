"use client"

import { useState } from "react"
import { Plus, Trash2, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate, cn } from "@/lib/utils"
import { createInvestment, deleteInvestment } from "@/lib/actions/investments"
import { useRouter } from "next/navigation"

interface Investment {
  id: string
  description: string
  amount: number
  date: Date
  expectedReturn: number | null
  currentValue: number | null
  notes: string | null
}

interface Props {
  investments: Investment[]
}

export function InvestmentsClient({ investments }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [description, setDescription] = useState("")
  const [amount, setAmount] = useState("")
  const [expectedReturn, setExpectedReturn] = useState("")
  const [notes, setNotes] = useState("")

  const totalInvested = investments.reduce((s, i) => s + i.amount, 0)
  const totalCurrent = investments.reduce((s, i) => s + (i.currentValue ?? i.amount), 0)
  const totalReturn = investments.reduce((s, i) => s + (i.expectedReturn ?? 0), 0)

  async function handleSubmit() {
    await createInvestment({
      description,
      amount: parseFloat(amount),
      expectedReturn: expectedReturn ? parseFloat(expectedReturn) : undefined,
      notes: notes || undefined,
    })
    setOpen(false)
    setDescription("")
    setAmount("")
    setExpectedReturn("")
    setNotes("")
    router.refresh()
  }

  async function handleDelete(id: string) {
    await deleteInvestment(id)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Investimentos</h1>
          <p className="text-sm text-muted-foreground">Gerencie seus investimentos e acompanhe o retorno</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="gap-2" />}>
              <Plus className="h-4 w-4" />
              Novo Investimento
          </DialogTrigger>
          <DialogContent className="glass sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Novo Investimento</DialogTitle>
              <DialogDescription>Registre um novo investimento</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Descrição</Label>
                <Input
                  placeholder="Ex: Novo equipamento"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="bg-secondary/50"
                />
              </div>
              <div className="space-y-2">
                <Label>Valor Investido</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="bg-secondary/50"
                />
              </div>
              <div className="space-y-2">
                <Label>Retorno Esperado (opcional)</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  value={expectedReturn}
                  onChange={(e) => setExpectedReturn(e.target.value)}
                  className="bg-secondary/50"
                />
              </div>
              <div className="space-y-2">
                <Label>Observações</Label>
                <Input
                  placeholder="Opcional"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="bg-secondary/50"
                />
              </div>
              <Button
                onClick={handleSubmit}
                className="w-full gap-2"
                disabled={!description || !amount}
              >
                <Plus className="h-4 w-4" />
                Registrar Investimento
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="glass">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Investido
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalInvested)}</div>
            <p className="text-xs text-muted-foreground">{investments.length} investimentos</p>
          </CardContent>
        </Card>
        <Card className="glass">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Valor Atual
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalCurrent)}</div>
            <p className="text-xs text-muted-foreground">
              {totalInvested > 0
                ? `${(((totalCurrent - totalInvested) / totalInvested) * 100).toFixed(1)}% de retorno`
                : "Sem dados"}
            </p>
          </CardContent>
        </Card>
        <Card className="glass">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Retorno Esperado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-2">{formatCurrency(totalReturn)}</div>
            <p className="text-xs text-muted-foreground">
              {totalInvested > 0
                ? `${((totalReturn / totalInvested) * 100).toFixed(1)}% de ROI esperado`
                : "Sem dados"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="glass">
        <CardHeader>
          <CardTitle className="text-base">Todos os Investimentos</CardTitle>
          <CardDescription>Histórico completo</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead>Data</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Investido</TableHead>
                <TableHead>Retorno Esperado</TableHead>
                <TableHead>ROI</TableHead>
                <TableHead className="w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {investments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    Nenhum investimento registrado
                  </TableCell>
                </TableRow>
              ) : (
                investments.map((inv) => {
                  const roi = inv.expectedReturn
                    ? ((inv.expectedReturn / inv.amount) * 100).toFixed(1)
                    : null
                  return (
                    <TableRow key={inv.id} className="border-border/50">
                      <TableCell className="text-sm">{formatDate(inv.date)}</TableCell>
                      <TableCell className="font-medium">{inv.description}</TableCell>
                      <TableCell>{formatCurrency(inv.amount)}</TableCell>
                      <TableCell>
                        {inv.expectedReturn ? formatCurrency(inv.expectedReturn) : "—"}
                      </TableCell>
                      <TableCell>
                        {roi ? (
                          <Badge
                            className={cn(
                              parseFloat(roi) > 0
                                ? "bg-chart-2/20 text-chart-2"
                                : "bg-destructive/20 text-destructive"
                            )}
                          >
                            <TrendingUp className="mr-1 h-3 w-3" />
                            {roi}%
                          </Badge>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(inv.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
