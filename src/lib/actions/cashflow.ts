"use server"

import { prisma } from "@/lib/prisma"

export async function getCashFlow() {
  return prisma.cashFlow.findMany({
    orderBy: { date: "desc" },
  })
}

export async function getCashFlowSummary() {
  const entries = await prisma.cashFlow.findMany()

  const totalIncome = entries
    .filter((e) => e.type === "income")
    .reduce((sum, e) => sum + e.amount, 0)

  const totalExpenses = entries
    .filter((e) => e.type === "expense")
    .reduce((sum, e) => sum + e.amount, 0)

  return {
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
    count: entries.length,
  }
}

export async function getMonthlyCashFlow() {
  const entries = await prisma.cashFlow.findMany({
    orderBy: { date: "asc" },
  })

  const grouped: Record<string, { income: number; expense: number }> = {}

  for (const entry of entries) {
    const key = new Intl.DateTimeFormat("pt-BR", { month: "short", year: "2-digit" }).format(entry.date)
    if (!grouped[key]) grouped[key] = { income: 0, expense: 0 }
    if (entry.type === "income") grouped[key].income += entry.amount
    else grouped[key].expense += entry.amount
  }

  return Object.entries(grouped).map(([month, data]) => ({
    month,
    ...data,
    balance: data.income - data.expense,
  }))
}
