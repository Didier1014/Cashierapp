"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { prisma } from "@/lib/prisma"

const saleItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
  price: z.number().positive(),
  cost: z.number().positive(),
})

const saleSchema = z.object({
  date: z.string().optional(),
  client: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(saleItemSchema).min(1),
})

export type SaleInput = z.infer<typeof saleSchema>

export async function getSales() {
  return prisma.sale.findMany({
    include: {
      items: { include: { product: true } },
    },
    orderBy: { date: "desc" },
  })
}

export async function getSaleById(id: string) {
  return prisma.sale.findUnique({
    where: { id },
    include: { items: { include: { product: true } } },
  })
}

export async function createSale(data: SaleInput) {
  const parsed = saleSchema.parse(data)

  const total = parsed.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const cost = parsed.items.reduce((sum, item) => sum + item.cost * item.quantity, 0)
  const profit = total - cost

  const sale = await prisma.sale.create({
    data: {
      date: parsed.date ? new Date(parsed.date) : new Date(),
      client: parsed.client,
      notes: parsed.notes,
      total,
      profit,
      items: {
        create: parsed.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
          cost: item.cost,
        })),
      },
    },
    include: { items: { include: { product: true } } },
  })

  await prisma.cashFlow.create({
    data: {
      type: "income",
      description: `Venda #${sale.id.slice(-6)}${parsed.client ? ` - ${parsed.client}` : ""}`,
      amount: total,
      category: "Vendas",
      date: parsed.date ? new Date(parsed.date) : new Date(),
    },
  })

  revalidatePath("/")
  revalidatePath("/vendas")
  revalidatePath("/fluxo-caixa")
  return sale
}

export async function deleteSale(id: string) {
  await prisma.saleItem.deleteMany({ where: { saleId: id } })
  await prisma.sale.delete({ where: { id } })
  revalidatePath("/")
  revalidatePath("/vendas")
}

export async function getSalesSummary() {
  const sales = await prisma.sale.findMany()
  const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0)
  const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0)
  const totalCost = totalRevenue - totalProfit
  return { totalRevenue, totalProfit, totalCost, count: sales.length }
}

export async function getMonthlySales() {
  const sales = await prisma.sale.findMany({
    orderBy: { date: "asc" },
  })

  const grouped: Record<string, { revenue: number; profit: number }> = {}

  for (const sale of sales) {
    const key = new Intl.DateTimeFormat("pt-BR", { month: "short", year: "2-digit" }).format(sale.date)
    if (!grouped[key]) grouped[key] = { revenue: 0, profit: 0 }
    grouped[key].revenue += sale.total
    grouped[key].profit += sale.profit
  }

  return Object.entries(grouped).map(([month, data]) => ({
    month,
    ...data,
  }))
}
