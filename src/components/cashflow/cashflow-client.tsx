"use client"

import { useState } from "react"
import { Search, ArrowUpRight, ArrowDownLeft } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate, cn } from "@/lib/utils"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

interface CashFlowEntry {
  id: string
  type: string
  description: string
  amount: number
  category: string
  date: Date
}

interface Summary {
  totalIncome: number
  totalExpenses: number
  balance: number
  count: number
}

interface Props {
  entries: CashFlowEntry[]
  summary: Summary
}

export function CashFlowClient({ entries, summary }: Props) {
  const [search, setSearch] = useState("")

  const filtered = entries.filter(
    (e) =>
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase())
  )

  const chartData = [
    { name: "Entradas", value: summary.totalIncome, fill: "oklch(0.55 0.24 171.2)" },
    { name: "Saídas", value: summary.totalExpenses, fill: "oklch(0.65 0.24 29.23)" },
    { name: "Saldo", value: summary.balance, fill: summary.balance >= 0 ? "oklch(0.65 0.24 281.55)" : "oklch(0.65 0.24 29.23)" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Fluxo de Caixa</h1>
        <p className="text-sm text-muted-foreground">Acompanhe todas as movimentações financeiras</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="glass">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total de Entradas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-2xl font-bold text-chart-2">
              <ArrowUpRight className="h-5 w-5" />
              {formatCurrency(summary.totalIncome)}
            </div>
          </CardContent>
        </Card>
        <Card className="glass">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total de Saídas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-2xl font-bold text-destructive">
              <ArrowDownLeft className="h-5 w-5" />
              {formatCurrency(summary.totalExpenses)}
            </div>
          </CardContent>
        </Card>
        <Card className="glass">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Saldo Atual</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={cn("text-2xl font-bold", summary.balance >= 0 ? "text-chart-2" : "text-destructive")}>
              {formatCurrency(summary.balance)}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass">
        <CardHeader>
          <CardTitle className="text-base">Resumo Financeiro</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[200px]">
            <ResponsiveContainer >
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.27 0.028 261.69 / 0.5)" />
                <XAxis dataKey="name" stroke="oklch(0.65 0.028 261.69)" fontSize={12} />
                <YAxis
                  stroke="oklch(0.65 0.028 261.69)"
                  fontSize={12}
                  tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  content={({ active, payload }) =>
                    active && payload && payload[0] ? (
                      <div className="glass rounded-lg border p-3 text-sm shadow-xl">
                        <p className="font-medium">{payload[0].name}</p>
                        <p className="text-muted-foreground">
                          {formatCurrency(payload[0].value as number)}
                        </p>
                      </div>
                    ) : null
                  }
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="glass">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Movimentações</CardTitle>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-64 bg-secondary/50 pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-border/50">
                <TableHead>Data</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Valor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                    Nenhuma movimentação encontrada
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((entry) => (
                  <TableRow key={entry.id} className="border-border/50">
                    <TableCell className="text-sm">{formatDate(entry.date)}</TableCell>
                    <TableCell>
                      {entry.type === "income" ? (
                        <Badge className="bg-chart-2/20 text-chart-2 hover:bg-chart-2/30">
                          <ArrowUpRight className="mr-1 h-3 w-3" />
                          Entrada
                        </Badge>
                      ) : (
                        <Badge className="bg-destructive/20 text-destructive hover:bg-destructive/30">
                          <ArrowDownLeft className="mr-1 h-3 w-3" />
                          Saída
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{entry.description}</TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground">{entry.category}</span>
                    </TableCell>
                    <TableCell
                      className={cn("font-medium", entry.type === "income" ? "text-chart-2" : "text-destructive")}
                    >
                      {entry.type === "income" ? "+" : "-"}
                      {formatCurrency(entry.amount)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
