"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { prisma } from "@/lib/prisma"

const investmentSchema = z.object({
  description: z.string().min(1, "Descrição é obrigatória"),
  amount: z.coerce.number().positive("Valor deve ser positivo"),
  date: z.string().optional(),
  expectedReturn: z.coerce.number().optional(),
  currentValue: z.coerce.number().optional(),
  notes: z.string().optional(),
})

export type InvestmentInput = z.infer<typeof investmentSchema>

export async function getInvestments() {
  return prisma.investment.findMany({
    orderBy: { date: "desc" },
  })
}

export async function createInvestment(data: InvestmentInput) {
  const parsed = investmentSchema.parse(data)
  const investment = await prisma.investment.create({
    data: {
      description: parsed.description,
      amount: parsed.amount,
      date: parsed.date ? new Date(parsed.date) : new Date(),
      expectedReturn: parsed.expectedReturn,
      currentValue: parsed.currentValue,
      notes: parsed.notes,
    },
  })

  await prisma.cashFlow.create({
    data: {
      type: "expense",
      description: `Investimento: ${parsed.description}`,
      amount: parsed.amount,
      category: "Investimento",
      date: parsed.date ? new Date(parsed.date) : new Date(),
    },
  })

  revalidatePath("/")
  revalidatePath("/investimentos")
  revalidatePath("/fluxo-caixa")
  return investment
}

export async function deleteInvestment(id: string) {
  await prisma.investment.delete({ where: { id } })
  revalidatePath("/")
  revalidatePath("/investimentos")
}

export async function getInvestmentsSummary() {
  const investments = await prisma.investment.findMany()
  const totalInvested = investments.reduce((sum, i) => sum + i.amount, 0)
  const totalCurrentValue = investments.reduce(
    (sum, i) => sum + (i.currentValue ?? i.amount),
    0
  )
  const totalExpected = investments.reduce(
    (sum, i) => sum + (i.expectedReturn ?? 0),
    0
  )

  return { totalInvested, totalCurrentValue, totalExpected, count: investments.length }
}
