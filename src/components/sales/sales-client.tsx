"use client"

import { useState } from "react"
import { Plus, Trash2, Search, X } from "lucide-react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate, cn } from "@/lib/utils"
import { createSale, deleteSale } from "@/lib/actions/sales"
import { useRouter } from "next/navigation"

interface Product {
  id: string
  name: string
  priceCost: number
  priceSale: number
  stock: number
}

interface SaleItem {
  id: string
  quantity: number
  price: number
  cost: number
  product: Product
}

interface Sale {
  id: string
  date: Date
  client: string | null
  total: number
  profit: number
  notes: string | null
  items: SaleItem[]
}

interface Props {
  sales: Sale[]
  products: Product[]
}

export function SalesClient({ sales, products }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [selectedProducts, setSelectedProducts] = useState<
    { productId: string; quantity: number; price: number; cost: number; name: string }[]
  >([])
  const [client, setClient] = useState("")

  const filtered = sales.filter(
    (s) =>
      s.client?.toLowerCase().includes(search.toLowerCase()) ||
      s.items.some((i) => i.product.name.toLowerCase().includes(search.toLowerCase()))
  )

  function addProduct(productId: string) {
    const product = products.find((p) => p.id === productId)
    if (!product) return
    const existing = selectedProducts.find((p) => p.productId === productId)
    if (existing) {
      setSelectedProducts(
        selectedProducts.map((p) =>
          p.productId === productId ? { ...p, quantity: p.quantity + 1 } : p
        )
      )
    } else {
      setSelectedProducts([
        ...selectedProducts,
        {
          productId: product.id,
          quantity: 1,
          price: product.priceSale,
          cost: product.priceCost,
          name: product.name,
        },
      ])
    }
  }

  function removeProduct(productId: string) {
    setSelectedProducts(selectedProducts.filter((p) => p.productId !== productId))
  }

  function updateQuantity(productId: string, quantity: number) {
    setSelectedProducts(
      selectedProducts.map((p) =>
        p.productId === productId ? { ...p, quantity: Math.max(1, quantity) } : p
      )
    )
  }

  const total = selectedProducts.reduce((sum, p) => sum + p.price * p.quantity, 0)

  async function handleSubmit() {
    if (selectedProducts.length === 0) return
    await createSale({
      client: client || undefined,
      items: selectedProducts.map((p) => ({
        productId: p.productId,
        quantity: p.quantity,
        price: p.price,
        cost: p.cost,
      })),
    })
    setOpen(false)
    setSelectedProducts([])
    setClient("")
    router.refresh()
  }

  async function handleDelete(id: string) {
    await deleteSale(id)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vendas</h1>
          <p className="text-sm text-muted-foreground">Gerencie suas vendas</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="gap-2" />}>
              <Plus className="h-4 w-4" />
              Nova Venda
          </DialogTrigger>
          <DialogContent className="glass sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Nova Venda</DialogTitle>
              <DialogDescription>Registre uma nova venda</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Cliente</Label>
                <Input
                  placeholder="Nome do cliente (opcional)"
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  className="bg-secondary/50"
                />
              </div>
              <div className="space-y-2">
                <Label>Adicionar Produto</Label>
                <Select onValueChange={(v) => { if (typeof v === "string") addProduct(v) }}>
                  <SelectTrigger className="bg-secondary/50">
                    <SelectValue placeholder="Selecione um produto..." />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} - {formatCurrency(p.priceSale)} (Est: {p.stock})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedProducts.length > 0 && (
                <div className="space-y-2">
                  <Label>Itens</Label>
                  <div className="rounded-lg border bg-secondary/30 p-3">
                    {selectedProducts.map((p) => (
                      <div
                        key={p.productId}
                        className="flex items-center justify-between gap-2 py-1.5"
                      >
                        <span className="flex-1 text-sm font-medium">{p.name}</span>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={1}
                            value={p.quantity}
                            onChange={(e) => updateQuantity(p.productId, parseInt(e.target.value) || 1)}
                            className="h-8 w-16 bg-secondary/50 text-center text-xs"
                          />
                          <span className="w-20 text-right text-sm text-muted-foreground">
                            {formatCurrency(p.price * p.quantity)}
                          </span>
                          <button
                            onClick={() => removeProduct(p.productId)}
                            className="text-destructive/70 hover:text-destructive"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="mt-2 flex justify-between border-t pt-2 text-sm font-bold">
                      <span>Total</span>
                      <span>{formatCurrency(total)}</span>
                    </div>
                  </div>
                </div>
              )}
              <Button
                onClick={handleSubmit}
                className="w-full gap-2"
                disabled={selectedProducts.length === 0}
              >
                <Plus className="h-4 w-4" />
                Registrar Venda
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="glass">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Histórico de Vendas</CardTitle>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar vendas..."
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
                <TableHead>Cliente</TableHead>
                <TableHead>Produtos</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Lucro</TableHead>
                <TableHead className="w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                    Nenhuma venda encontrada
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((sale) => (
                  <TableRow key={sale.id} className="border-border/50">
                    <TableCell className="text-sm">{formatDate(sale.date)}</TableCell>
                    <TableCell>{sale.client || "—"}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {sale.items.map((item) => (
                          <Badge key={item.id} variant="secondary" className="text-xs">
                            {item.product.name} x{item.quantity}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{formatCurrency(sale.total)}</TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "font-medium",
                          sale.profit >= 0 ? "text-chart-2" : "text-destructive"
                        )}
                      >
                        {formatCurrency(sale.profit)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(sale.id)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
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
