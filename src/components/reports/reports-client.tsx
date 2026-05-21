"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatCurrency } from "@/lib/utils"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"
import { TrendingUp, ShoppingCart, Receipt, Wallet, BarChart3 } from "lucide-react"

interface SalesSummary {
  totalRevenue: number
  totalProfit: number
  totalCost: number
  count: number
}

interface ExpensesSummary {
  total: number
  count: number
  byCategory: Record<string, number>
}

interface CashFlowSummary {
  totalIncome: number
  totalExpenses: number
  balance: number
  count: number
}

interface InvestmentsSummary {
  totalInvested: number
  totalCurrentValue: number
  totalExpected: number
  count: number
}

interface MonthlySales {
  month: string
  revenue: number
  profit: number
}

interface Props {
  salesSummary: SalesSummary
  expensesSummary: ExpensesSummary
  cashFlowSummary: CashFlowSummary
  investmentsSummary: InvestmentsSummary
  monthlySales: MonthlySales[]
}

const COLORS = [
  "oklch(0.65 0.24 281.55)",
  "oklch(0.55 0.24 171.2)",
  "oklch(0.65 0.24 29.23)",
  "oklch(0.7 0.24 141.2)",
  "oklch(0.65 0.24 221.55)",
]

export function ReportsClient({
  salesSummary,
  expensesSummary,
  cashFlowSummary,
  investmentsSummary,
  monthlySales,
}: Props) {
  const marginNet =
    salesSummary.totalRevenue > 0
      ? ((salesSummary.totalProfit / salesSummary.totalRevenue) * 100).toFixed(1)
      : "0"

  const expenseChartData = Object.entries(expensesSummary.byCategory).map(
    ([name, value]) => ({ name, value })
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Relatórios</h1>
        <p className="text-sm text-muted-foreground">Análise completa do seu negócio</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="glass">
          <TabsTrigger value="overview" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Visão Geral
          </TabsTrigger>
          <TabsTrigger value="profit" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Lucratividade
          </TabsTrigger>
          <TabsTrigger value="costs" className="gap-2">
            <Receipt className="h-4 w-4" />
            Custos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="glass">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Receita Total
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-2xl font-bold text-chart-1">
                  <ShoppingCart className="h-5 w-5" />
                  {formatCurrency(salesSummary.totalRevenue)}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {salesSummary.count} vendas realizadas
                </p>
              </CardContent>
            </Card>
            <Card className="glass">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Custos Totais
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-2xl font-bold text-destructive">
                  <Receipt className="h-5 w-5" />
                  {formatCurrency(salesSummary.totalCost + expensesSummary.total)}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatCurrency(salesSummary.totalCost)} em produtos +{" "}
                  {formatCurrency(expensesSummary.total)} em despesas
                </p>
              </CardContent>
            </Card>
            <Card className="glass">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Lucro Líquido
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-2xl font-bold text-chart-2">
                  <TrendingUp className="h-5 w-5" />
                  {formatCurrency(
                    salesSummary.totalProfit - expensesSummary.total
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Margem líquida: {marginNet}%
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-base">Receita vs Lucro Mensal</CardTitle>
              <CardDescription>Acompanhamento mensal</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer >
                  <BarChart data={monthlySales}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.27 0.028 261.69 / 0.5)" />
                    <XAxis
                      dataKey="month"
                      stroke="oklch(0.65 0.028 261.69)"
                      fontSize={12}
                    />
                    <YAxis
                      stroke="oklch(0.65 0.028 261.69)"
                      fontSize={12}
                      tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      content={({ active, payload, label }) =>
                        active && payload ? (
                          <div className="glass rounded-lg border p-3 text-sm shadow-xl">
                            <p className="mb-1 font-medium">{label}</p>
                            {payload.map((p: any, i: number) => (
                              <p key={i} style={{ color: p.color }} className="text-muted-foreground">
                                {p.name}: {formatCurrency(p.value)}
                              </p>
                            ))}
                          </div>
                        ) : null
                      }
                    />
                    <Bar
                      dataKey="revenue"
                      name="Receita"
                      fill="oklch(0.65 0.24 281.55)"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="profit"
                      name="Lucro"
                      fill="oklch(0.55 0.24 171.2)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profit" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="glass">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Margem Bruta
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-chart-2">{marginNet}%</div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Lucro bruto / Receita total
                </p>
              </CardContent>
            </Card>
            <Card className="glass">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Ticket Médio
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {formatCurrency(
                    salesSummary.count > 0
                      ? salesSummary.totalRevenue / salesSummary.count
                      : 0
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Valor médio por venda
                </p>
              </CardContent>
            </Card>
            <Card className="glass">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  ROI Total
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-chart-1">
                  {investmentsSummary.totalInvested > 0
                    ? `${(
                        ((investmentsSummary.totalCurrentValue -
                          investmentsSummary.totalInvested) /
                          investmentsSummary.totalInvested) *
                        100
                      ).toFixed(1)}%`
                    : "0%"}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Retorno sobre investimentos
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="glass">
            <CardHeader>
              <CardTitle className="text-base">Evolução do Lucro</CardTitle>
              <CardDescription>Acompanhamento mensal do lucro</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer >
                  <LineChart data={monthlySales}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.27 0.028 261.69 / 0.5)" />
                    <XAxis
                      dataKey="month"
                      stroke="oklch(0.65 0.028 261.69)"
                      fontSize={12}
                    />
                    <YAxis
                      stroke="oklch(0.65 0.028 261.69)"
                      fontSize={12}
                      tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      content={({ active, payload, label }) =>
                        active && payload ? (
                          <div className="glass rounded-lg border p-3 text-sm shadow-xl">
                            <p className="mb-1 font-medium">{label}</p>
                            {payload.map((p: any, i: number) => (
                              <p key={i} style={{ color: p.color }} className="text-muted-foreground">
                                {p.name}: {formatCurrency(p.value)}
                              </p>
                            ))}
                          </div>
                        ) : null
                      }
                    />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      name="Receita"
                      stroke="oklch(0.65 0.24 281.55)"
                      strokeWidth={2}
                      dot={{ fill: "oklch(0.65 0.24 281.55)" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="profit"
                      name="Lucro"
                      stroke="oklch(0.55 0.24 171.2)"
                      strokeWidth={2}
                      dot={{ fill: "oklch(0.55 0.24 171.2)" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="costs" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-base">Custos por Categoria</CardTitle>
                <CardDescription>Distribuição das despesas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer >
                    <PieChart>
                      <Pie
                        data={expenseChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {expenseChartData.map((_, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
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
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 space-y-2">
                  {expenseChartData.map((entry, index) => {
                    const pct =
                      expensesSummary.total > 0
                        ? ((entry.value / expensesSummary.total) * 100).toFixed(1)
                        : "0"
                    return (
                      <div
                        key={entry.name}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="h-2.5 w-2.5 rounded-full"
                            style={{
                              backgroundColor: COLORS[index % COLORS.length],
                            }}
                          />
                          <span className="text-muted-foreground">{entry.name}</span>
                        </div>
                        <span className="font-medium">
                          {formatCurrency(entry.value)} ({pct}%)
                        </span>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-base">Análise de Custos</CardTitle>
                <CardDescription>Resumo financeiro completo</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-border/50 pb-2 text-sm">
                    <span className="text-muted-foreground">Receita Bruta</span>
                    <span className="font-medium text-chart-1">
                      {formatCurrency(salesSummary.totalRevenue)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-border/50 pb-2 text-sm">
                    <span className="text-muted-foreground">Custo dos Produtos</span>
                    <span className="font-medium text-destructive">
                      -{formatCurrency(salesSummary.totalCost)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-border/50 pb-2 text-sm">
                    <span className="text-muted-foreground">Lucro Bruto</span>
                    <span className="font-medium text-chart-2">
                      {formatCurrency(salesSummary.totalProfit)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-border/50 pb-2 text-sm">
                    <span className="text-muted-foreground">Despesas Operacionais</span>
                    <span className="font-medium text-destructive">
                      -{formatCurrency(expensesSummary.total)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 text-sm font-bold">
                    <span>Lucro Líquido</span>
                    <span
                      className={
                        salesSummary.totalProfit - expensesSummary.total >= 0
                          ? "text-chart-2"
                          : "text-destructive"
                      }
                    >
                      {formatCurrency(
                        salesSummary.totalProfit - expensesSummary.total
                      )}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
