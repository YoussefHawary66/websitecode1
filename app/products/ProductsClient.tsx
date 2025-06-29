"use client"

import { useState, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Heart, Star } from "lucide-react"
import { useStore } from "@/lib/store"
import type { Product, WishlistItem, CartItem } from "@/lib/types"

export default function ProductsClient({ products }: { products: Product[] }) {
  const searchParams = useSearchParams()
  const category = searchParams.get("category")

  const [sortBy, setSortBy] = useState("featured")
  const [priceRange, setPriceRange] = useState("all")

  const { addToCart, addToWishlist, removeFromWishlist, wishlist } = useStore()

  const filteredProducts = useMemo(() => {
    let filtered = products

    // Filter by category
    if (category) {
      filtered = filtered.filter((product) => product.category === category)
    }

    // Filter by price range
    if (priceRange !== "all") {
      const [min, max] = priceRange.split("-").map(Number)
      filtered = filtered.filter((product) => {
        if (max) {
          return product.price >= min && product.price <= max
        }
        return product.price >= min
      })
    }

    // Sort products
    switch (sortBy) {
      case "price-low":
        filtered.sort((a, b) => a.price - b.price)
        break
      case "price-high":
        filtered.sort((a, b) => b.price - a.price)
        break
      case "rating":
        filtered.sort((a, b) => b.rating - a.rating)
        break
      case "newest":
        filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        break
      default:
        // Keep original order for 'featured'
        break
    }

    return filtered
  }, [products, category, sortBy, priceRange])

  const handleWishlistToggle = (product: Product) => {
    const isInWishlist = wishlist.some(item => item.id === product.id)
    
    if (isInWishlist) {
      removeFromWishlist(product.id)
    } else {
      addToWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0] || "/placeholder.svg",
      })
    }
  }

  const handleAddToCart = (product: Product) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/placeholder.svg",
      size: product.sizes?.[0] || null,
      color: product.colors?.[0] || null,
      quantity: 1
    })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 mb-4">
          {category ? `${category.charAt(0).toUpperCase() + category.slice(1)}` : "All Products"}
        </h1>
        <p className="text-gray-600">Discover the LOKI collection - {filteredProducts.length} products available</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="featured">Featured</SelectItem>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="price-low">Price: Low to High</SelectItem>
            <SelectItem value="price-high">Price: High to Low</SelectItem>
            <SelectItem value="rating">Highest Rated</SelectItem>
          </SelectContent>
        </Select>

        <Select value={priceRange} onValueChange={setPriceRange}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Price range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Prices</SelectItem>
            <SelectItem value="0-50">Under EGP50</SelectItem>
            <SelectItem value="50-75">EGP50 - EGP75</SelectItem>
            <SelectItem value="75-100">EGP75 - EGP100</SelectItem>
            <SelectItem value="100">EGP100+</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Products Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="group relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
          >
            <div className="relative aspect-[4/5] overflow-hidden">
              <Link href={`/product/${product.id}`}>
                <Image
                  src={product.images[0] || "/placeholder.svg"}
                  alt={product.name}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-700"
                />
              </Link>

              {product.original_price && (
                <Badge className="absolute top-4 left-4 bg-red-500 text-white font-bold">
                  SAVE EGP{product.original_price - product.price}
                </Badge>
              )}

              {!product.in_stock && (
                <Badge className="absolute top-4 right-4 bg-gray-500 text-white font-bold">OUT OF STOCK</Badge>
              )}

              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleWishlistToggle(product)}
                className="absolute top-4 right-4 bg-white/80 hover:bg-white text-gray-800 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Heart
                  className={`h-5 w-5 ${
                    wishlist.some(item => item.id === product.id) ? "fill-red-500 text-red-500" : "text-gray-600"
                  }`}
                />
              </Button>

              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <Button
                onClick={() => handleAddToCart(product)}
                disabled={!product.in_stock}
                className="absolute bottom-4 left-4 right-4 bg-black hover:bg-gray-800 text-white font-bold opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0 disabled:opacity-50"
              >
                {product.in_stock ? "ADD TO BAG" : "OUT OF STOCK"}
              </Button>
            </div>

            <div className="p-6">
              <div className="flex items-center mb-2">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600 ml-2">({product.review_count})</span>
              </div>

              <Link href={`/product/${product.id}`}>
                <h3 className="text-lg font-bold text-gray-900 mb-2 hover:text-red-600 transition-colors line-clamp-2">
                  {product.name}
                </h3>
              </Link>

              <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-xl font-black text-gray-900">EGP{product.price}</span>
                  {product.original_price && (
                    <span className="text-sm text-gray-500 line-through">EGP{product.original_price}</span>
                  )}
                </div>
                <div className="flex space-x-1">
                  {product.colors.slice(0, 3).map((color, index) => (
                    <div
                      key={index}
                      className={`w-4 h-4 rounded-full border border-gray-300 ${
                        color.toLowerCase().includes("black")
                          ? "bg-black"
                          : color.toLowerCase().includes("white")
                            ? "bg-white"
                            : color.toLowerCase().includes("gray") || color.toLowerCase().includes("charcoal")
                              ? "bg-gray-400"
                              : color.toLowerCase().includes("navy") || color.toLowerCase().includes("midnight")
                                ? "bg-blue-900"
                                : color.toLowerCase().includes("green")
                                  ? "bg-green-700"
                                  : color.toLowerCase().includes("vintage")
                                    ? "bg-amber-800"
                                    : color.toLowerCase().includes("washed")
                                      ? "bg-blue-300"
                                      : color.toLowerCase().includes("faded")
                                        ? "bg-gray-300"
                                        : "bg-gray-400"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
          <Button
            className="mt-4"
            onClick={() => {
              setPriceRange("all")
              setSortBy("featured")
            }}
          >
            Reset Filters
          </Button>
        </div>
      )}
    </div>
  )
} 