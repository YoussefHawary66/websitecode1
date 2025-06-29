import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Heart, Star } from "lucide-react"
import { getFeaturedProducts } from "@/lib/data"
import ProductGrid from "./ProductGrid" // We will create this component next

export default async function FeaturedProducts() {
  const products = await getFeaturedProducts()

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-gray-900 mb-4">
            FEATURED COLLECTION
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Discover our signature pieces that define the LOKI aesthetic
          </p>
        </div>

        <ProductGrid products={products} />

        <div className="text-center mt-12">
          <Link href="/products">
            <Button size="lg" variant="outline" className="font-bold px-8">
              VIEW ALL PRODUCTS
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}
