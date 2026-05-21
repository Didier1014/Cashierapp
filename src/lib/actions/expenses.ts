"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { prisma } from "@/lib/prisma"

const expenseSchema = z.object({
  description: z.string().min(1, "Descrição é obrigatória"),
  amount: z.coerce.number().positive("Valor deve ser positivo"),
  category: z.string().min(1, "Categoria é obrigatória"),
  date: z.string().optional(),
  isRecurring: z.boolean().optional(),
  notes: z.string().optional(),
})

export type ExpenseInput = z.infer<typeof expenseSchema>

export async function getExpenses() {
  return prisma.expense.findMany({
    orderBy: { date: "desc" },
  })
}

export async function createExpense(data: ExpenseInput) {
  const parsed = expenseSchema.parse(data)

  const expense = await prisma.expense.create({
    data: {
      description: parsed.description,
      amount: parsed.amount,
      category: parsed.category,
      date: parsed.date ? new Date(parsed.date) : new Date(),
      isRecurring: parsed.isRecurring ?? false,
      notes: parsed.notes,
    },
  })

  await prisma.cashFlow.create({
    data: {
      type: "expense",
      description: parsed.description,
      amount: parsed.amount,
      category: parsed.category,
      date: parsed.date ? new Date(parsed.date) : new Date(),
    },
  })

  revalidatePath("/")
  revalidatePath("/gastos")
  revalidatePath("/fluxo-caixa")
  revalidatePath("/relatorios")
  return expense
}

export async function deleteExpense(id: string) {
  await prisma.expense.delete({ where: { id } })
  revalidatePath("/")
  revalidatePath("/gastos")
  revalidatePath("/fluxo-caixa")
}

export async function getExpensesSummary() {
  const expenses = await prisma.expense.findMany()
  const total = expenses.reduce((sum, e) => sum + e.amount, 0)

  const byCategory: Record<string, number> = {}
  for (const e of expenses) {
    byCategory[e.category] = (byCategory[e.category] ?? 0) + e.amount
  }

  return { total, count: expenses.length, byCategory }
}
