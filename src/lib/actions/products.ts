"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { prisma } from "@/lib/prisma"

const productSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  priceCost: z.coerce.number().positive("Preço de custo deve ser positivo"),
  priceSale: z.coerce.number().positive("Preço de venda deve ser positivo"),
  stock: z.coerce.number().int().min(0, "Estoque não pode ser negativo").optional(),
})

export type ProductInput = z.infer<typeof productSchema>

export async function getProducts() {
  return prisma.product.findMany({
    orderBy: { name: "asc" },
  })
}

export async function createProduct(data: ProductInput) {
  const parsed = productSchema.parse(data)
  const product = await prisma.product.create({
    data: {
      name: parsed.name,
      priceCost: parsed.priceCost,
      priceSale: parsed.priceSale,
      stock: parsed.stock ?? 0,
    },
  })
  revalidatePath("/")
  revalidatePath("/vendas")
  return product
}
