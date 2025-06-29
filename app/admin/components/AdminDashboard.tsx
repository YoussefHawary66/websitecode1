"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DollarSign, Package, ShoppingCart, TrendingUp, Edit, Trash2, Image, PlusCircle, LayoutDashboard, ListOrdered, Tag, BarChart } from "lucide-react"
import ProductUpload from "./ProductUpload"
import AnalyticsDashboard from "./AnalyticsDashboard"
import Link from "next/link"
import type { Product, Order } from "@/lib/types"
import { getAllProducts, deleteProduct, getAllOrders } from "@/lib/data"
import { useToast } from "@/components/ui/use-toast"
import { OrdersTable } from "./OrdersTable"

export default function AdminDashboard() {
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("products")
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        if (activeTab === 'products') {
          const fetchedProducts = await getAllProducts()
          setProducts(fetchedProducts)
        }
        if (activeTab === 'orders') {
          const fetchedOrders = await getAllOrders()
          setOrders(fetchedOrders)
        }
      } catch (error) {
        console.error("Failed to fetch data:", error)
        toast({
          title: "Error",
          description: "Could not fetch data.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [activeTab, toast])
  
  const handleDelete = async (productId: string) => {
    if (window.confirm("Are you sure you want to delete this product? This action cannot be undone.")) {
      const success = await deleteProduct(productId);
      if (success) {
        setProducts(prev => prev.filter(p => p.id !== productId));
        toast({
          title: "Product Deleted",
          description: "The product has been successfully removed.",
        })
      } else {
        toast({
          title: "Deletion Failed",
          description: "The product could not be deleted.",
          variant: "destructive",
        })
      }
    }
  }

  const analytics = {
    totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
    totalOrders: orders.length,
    totalProducts: products.length,
    conversionRate: 0 
  }

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-gray-100/40 lg:block dark:bg-gray-800/40">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-[60px] items-center border-b px-6">
            <Link className="flex items-center gap-2 font-semibold" href="/">
              <Package className="h-6 w-6" />
              <span>LOKI Store</span>
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-2">
            <Tabs value={activeTab} onValueChange={setActiveTab} orientation="vertical" className="h-full">
                <TabsList className="grid w-full bg-transparent p-0">
                    <TabsTrigger value="overview" className="justify-start gap-3 rounded-none border-b px-6 py-4 text-base font-medium text-muted-foreground transition-colors hover:bg-gray-200/70 hover:text-primary data-[state=active]:bg-gray-200 data-[state=active]:text-primary">
                        <LayoutDashboard className="h-5 w-5"/> Overview
                    </TabsTrigger>
                    <TabsTrigger value="orders" className="justify-start gap-3 rounded-none border-b px-6 py-4 text-base font-medium text-muted-foreground transition-colors hover:bg-gray-200/70 hover:text-primary data-[state=active]:bg-gray-200 data-[state=active]:text-primary">
                        <ListOrdered className="h-5 w-5"/> Orders
                    </TabsTrigger>
                    <TabsTrigger value="products" className="justify-start gap-3 rounded-none border-b px-6 py-4 text-base font-medium text-muted-foreground transition-colors hover:bg-gray-200/70 hover:text-primary data-[state=active]:bg-gray-200 data-[state=active]:text-primary">
                        <Tag className="h-5 w-5"/> Products
                    </TabsTrigger>
                    <TabsTrigger value="analytics" className="justify-start gap-3 rounded-none border-b px-6 py-4 text-base font-medium text-muted-foreground transition-colors hover:bg-gray-200/70 hover:text-primary data-[state=active]:bg-gray-200 data-[state=active]:text-primary">
                        <BarChart className="h-5 w-5"/> Analytics
                    </TabsTrigger>
                </TabsList>
            </Tabs>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsContent value="overview" className="space-y-6">
                    <h1 className="text-2xl font-bold">Overview</h1>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                          </CardHeader>
                          <CardContent>
                            <div className="text-2xl font-bold">EGP{analytics.totalRevenue.toLocaleString()}</div>
                            <p className="text-xs text-muted-foreground">From all processed orders</p>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                          </CardHeader>
                          <CardContent>
                            <div className="text-2xl font-bold">{analytics.totalOrders}</div>
                            <p className="text-xs text-muted-foreground">{orders.filter(o => o.status === 'pending').length} pending orders</p>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                          </CardHeader>
                          <CardContent>
                            <div className="text-2xl font-bold">{analytics.totalProducts}</div>
                            <p className="text-xs text-muted-foreground">{products.filter(p => p.in_stock).length} products in stock</p>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">New Customers</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                          </CardHeader>
                          <CardContent>
                            <div className="text-2xl font-bold">...</div>
                            <p className="text-xs text-muted-foreground">Analytics coming soon</p>
                          </CardContent>
                        </Card>
                    </div>
                </TabsContent>
                
                <TabsContent value="orders" className="space-y-6">
                    <h1 className="text-2xl font-bold">Customer Orders</h1>
                    <Card>
                        <CardContent className="pt-6">
                            {loading ? <p>Loading orders...</p> : <OrdersTable orders={orders} />}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="products" className="space-y-6">
                    <div className="flex items-center">
                        <h1 className="font-semibold text-lg md:text-2xl">Product Management</h1>
                        <Link href="/admin/products/create" className="ml-auto">
                            <Button size="sm">
                                <PlusCircle className="mr-2 h-4 w-4" /> Add Product
                            </Button>
                        </Link>
                    </div>
                    <Card>
                        <CardContent className="pt-6">
                            {loading ? (
                                <p className="text-center py-8">Loading products...</p>
                            ) : (
                                <table className="w-full text-base text-left">
                                    <thead className="bg-gray-100 text-sm text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-6 py-4">Image</th>
                                            <th className="px-6 py-4">Name</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4">Price</th>
                                            <th className="px-6 py-4">Stock</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.map((product) => (
                                            <tr key={product.id} className="border-b hover:bg-gray-50">
                                                <td className="p-4">
                                                    <img src={product.images[0] || '/placeholder.svg'} alt={product.name} className="w-16 h-16 rounded-lg object-cover"/>
                                                </td>
                                                <td className="px-6 py-4 font-medium">{product.name}</td>
                                                <td className="px-6 py-4">
                                                    <Badge variant={product.in_stock ? "default" : "destructive"}>
                                                        {product.in_stock ? "In Stock" : "Out of Stock"}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4">EGP{product.price.toFixed(2)}</td>
                                                <td className="px-6 py-4">{product.stock_count}</td>
                                                <td className="px-6 py-4">
                                                    <div className="flex justify-end space-x-2">
                                                        <Link href={`/admin/products/edit/${product.id}`}>
                                                            <Button variant="outline" size="icon">
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button variant="destructive" size="icon" onClick={() => handleDelete(product.id)}>
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="analytics">
                    <h1 className="text-2xl font-bold">Analytics</h1>
                    <AnalyticsDashboard />
                </TabsContent>
            </Tabs>
        </main>
      </div>
    </div>
  )
}
