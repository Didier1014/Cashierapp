"use client"

import { TrendingUp, ShoppingCart, Receipt, Wallet, BarChart3, DollarSign } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
import { formatCurrency, cn } from "@/lib/utils"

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

function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue,
}: {
  title: string
  value: string
  subtitle?: string
  icon: React.ElementType
  trend?: "up" | "down"
  trendValue?: string
}) {
  return (
    <Card className="glass card-glow group relative overflow-hidden transition-all duration-300 hover:border-primary/30">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="rounded-lg bg-primary/10 p-2 text-primary transition-colors group-hover:bg-primary/20">
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
        {subtitle && (
          <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        )}
        {trend && (
          <div className="mt-2 flex items-center gap-1 text-xs">
            <span
              className={cn(
                trend === "up" ? "text-chart-2" : "text-destructive"
              )}
            >
              {trend === "up" ? "↑" : "↓"} {trendValue}
            </span>
            <span className="text-muted-foreground">vs mês anterior</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload) return null
  return (
    <div className="glass rounded-lg border p-3 text-sm shadow-xl">
      <p className="mb-1 font-medium text-foreground">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} style={{ color: entry.color }} className="text-muted-foreground">
          {entry.name}: {formatCurrency(entry.value)}
        </p>
      ))}
    </div>
  )
}

export function DashboardClient({
  salesSummary,
  expensesSummary,
  cashFlowSummary,
  investmentsSummary,
  monthlySales,
}: Props) {
  const expenseChartData = Object.entries(expensesSummary.byCategory).map(
    ([name, value]) => ({ name, value })
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Visão geral do seu negócio
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-1.5 text-sm text-primary">
          <DollarSign className="h-4 w-4" />
          <span className="font-medium">Saldo: {formatCurrency(cashFlowSummary.balance)}</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Receita Total"
          value={formatCurrency(salesSummary.totalRevenue)}
          subtitle={`${salesSummary.count} vendas realizadas`}
          icon={ShoppingCart}
          trend="up"
          trendValue="+12.5%"
        />
        <KpiCard
          title="Lucro Total"
          value={formatCurrency(salesSummary.totalProfit)}
          subtitle={`Margem: ${salesSummary.totalRevenue > 0 ? ((salesSummary.totalProfit / salesSummary.totalRevenue) * 100).toFixed(1) : 0}%`}
          icon={TrendingUp}
          trend="up"
          trendValue="+8.3%"
        />
        <KpiCard
          title="Gastos"
          value={formatCurrency(expensesSummary.total)}
          subtitle={`${expensesSummary.count} despesas registradas`}
          icon={Receipt}
          trend="down"
          trendValue="+5.2%"
        />
        <KpiCard
          title="Investido"
          value={formatCurrency(investmentsSummary.totalInvested)}
          subtitle={`${investmentsSummary.count} investimentos`}
          icon={Wallet}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base">Receita vs Lucro</CardTitle>
            <CardDescription>Evolução mensal</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] min-w-0">
              <ResponsiveContainer>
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
                  <Tooltip content={<CustomTooltip />} />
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

        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-base">Gastos por Categoria</CardTitle>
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
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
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
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              {expenseChartData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <div
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  {entry.name}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Fluxo de Caixa Mensal</CardTitle>
            <CardDescription>Entradas vs Saídas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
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
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Receita"
                    stroke="oklch(0.65 0.24 281.55)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="profit"
                    name="Lucro"
                    stroke="oklch(0.55 0.24 171.2)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
