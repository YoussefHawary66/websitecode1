import { getAllProducts } from "@/lib/data"
import ProductsClient from "./ProductsClient"

export default async function ProductsPage() {
  const products = await getAllProducts()

  return <ProductsClient products={products} />
}
