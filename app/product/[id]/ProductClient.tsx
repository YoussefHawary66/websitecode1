"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heart, Star, Truck, Shield, RotateCcw, Plus, Minus, Check } from "lucide-react"
import { useStore } from "@/lib/store"
import type { Product, Review } from "@/lib/types"
import { useToast } from "@/components/ui/use-toast"

interface ProductClientProps {
  product: Product
  reviews: Review[]
}

// Map color names to their CSS color values and display names
const colorMap: Record<string, { cssColor: string, displayName: string }> = {
  "black": { cssColor: "bg-black", displayName: "Black" },
  "white": { cssColor: "bg-white", displayName: "White" },
  "navy": { cssColor: "bg-blue-900", displayName: "Navy" },
  "blue": { cssColor: "bg-blue-600", displayName: "Blue" },
  "red": { cssColor: "bg-red-600", displayName: "Red" },
  "green": { cssColor: "bg-green-600", displayName: "Green" },
  "yellow": { cssColor: "bg-yellow-400", displayName: "Yellow" },
  "purple": { cssColor: "bg-purple-600", displayName: "Purple" },
  "pink": { cssColor: "bg-pink-400", displayName: "Pink" },
  "orange": { cssColor: "bg-orange-500", displayName: "Orange" },
  "brown": { cssColor: "bg-amber-800", displayName: "Brown" },
  "gray": { cssColor: "bg-gray-400", displayName: "Gray" },
  "charcoal": { cssColor: "bg-gray-700", displayName: "Charcoal" },
  "midnight": { cssColor: "bg-blue-900", displayName: "Midnight" },
  "vintage": { cssColor: "bg-amber-700", displayName: "Vintage" },
  "washed": { cssColor: "bg-blue-300", displayName: "Washed" },
  "faded": { cssColor: "bg-gray-300", displayName: "Faded" }
}

export default function ProductClient({ product, reviews }: ProductClientProps) {
  const { addToCart, addToWishlist, removeFromWishlist, wishlist } = useStore()
  const { toast } = useToast()

  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState<string | null>(product.sizes?.[0] || null)
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [availableColors, setAvailableColors] = useState<string[]>([])

  const isInWishlist = wishlist.some(item => item.id === product.id)

  // Process colors to ensure we only show available ones
  useEffect(() => {
    if (product.colors && product.colors.length > 0) {
      // Filter out any empty color values
      const validColors = product.colors.filter(color => color.trim() !== '')
      setAvailableColors(validColors)
      
      // Set the first available color as selected if none is selected
      if (validColors.length > 0 && !selectedColor) {
        setSelectedColor(validColors[0])
      }
    }
  }, [product.colors, selectedColor])

  const handleAddToCart = () => {
    if (!selectedSize && product.sizes?.length) {
      toast({
        title: "Please select a size",
        description: "You need to select a size before adding to cart",
        variant: "destructive"
      })
      return
    }
    
    if (!selectedColor && availableColors.length) {
      toast({
        title: "Please select a color",
        description: "You need to select a color before adding to cart",
        variant: "destructive"
      })
      return
    }
    
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/placeholder.svg",
      size: selectedSize,
      color: selectedColor,
      quantity
    })
    
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart`,
    })
  }

  const handleWishlist = () => {
    if (isInWishlist) {
      removeFromWishlist(product.id)
      toast({
        title: "Removed from wishlist",
        description: `${product.name} has been removed from your wishlist`,
      })
    } else {
      addToWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0] || "/placeholder.svg",
      })
      toast({
        title: "Added to wishlist",
        description: `${product.name} has been added to your wishlist`,
      })
    }
  }

  // Get color display info
  const getColorInfo = (colorName: string) => {
    const lowerColor = colorName.toLowerCase();
    
    // Try to find an exact match
    for (const [key, value] of Object.entries(colorMap)) {
      if (lowerColor.includes(key)) {
        return value;
      }
    }
    
    // Default fallback
    return { cssColor: "bg-gray-400", displayName: colorName };
  };

  const isFreeShipping = product.price * quantity >= 999;
  const amountToFreeShipping = 999 - (product.price * quantity);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Free shipping alert */}
      <div className="mb-6 p-3 rounded-lg text-center transition-colors duration-300 ease-in-out border" 
           style={{
             backgroundColor: isFreeShipping ? 'rgba(220, 252, 231, 0.8)' : 'rgba(254, 243, 199, 0.8)', 
             color: isFreeShipping ? 'rgb(22, 101, 52)' : 'rgb(146, 64, 14)',
             borderColor: isFreeShipping ? 'rgb(134, 239, 172)' : 'rgb(252, 211, 77)'
           }}>
        <Truck className="inline-block mr-2 h-5 w-5" />
        {isFreeShipping 
          ? "Your order qualifies for FREE SHIPPING!" 
          : `Add EGP${amountToFreeShipping.toFixed(2)} more to qualify for FREE SHIPPING`
        }
      </div>

      <div className="grid lg:grid-cols-2 gap-12">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="aspect-square relative overflow-hidden rounded-2xl bg-gray-100">
            <Image
              src={product.images[selectedImage] || "/placeholder.svg"}
              alt={product.name}
              fill
              className="object-cover"
            />
            {product.original_price && (
              <Badge className="absolute top-4 left-4 bg-red-500 text-white font-bold">
                SAVE EGP{product.original_price - product.price}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-4 gap-4">
            {product.images.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`aspect-square relative overflow-hidden rounded-lg border-2 transition-all ${
                  selectedImage === index ? "border-red-500" : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <Image
                  src={image || "/placeholder.svg"}
                  alt={`${product.name} ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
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
              <span className="text-sm text-gray-600 ml-2">
                {product.rating} ({product.review_count} reviews)
              </span>
            </div>

            <h1 className="text-3xl font-black text-gray-900 mb-4">{product.name}</h1>

            <div className="flex items-center space-x-4 mb-6">
              <span className="text-3xl font-black text-gray-900">EGP{product.price}</span>
              {product.original_price && (
                <span className="text-xl text-gray-500 line-through">EGP{product.original_price}</span>
              )}
            </div>
          </div>

          <p className="text-gray-600 leading-relaxed">{product.description}</p>

          {/* Size Selection */}
          {product.sizes && product.sizes.length > 0 && (
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-3">SIZE</label>
              <div className="grid grid-cols-6 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-3 px-4 border rounded-lg font-medium transition-all ${
                      selectedSize === size
                        ? "border-red-500 bg-red-50 text-red-600"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color Selection - Only show if colors are available */}
          {availableColors.length > 0 && (
            <div>
              <label className="block text-sm font-bold text-gray-900 mb-3">
                COLOR: {selectedColor && getColorInfo(selectedColor).displayName}
              </label>
              <div className="flex flex-wrap gap-3">
                {availableColors.map((color) => {
                  const colorInfo = getColorInfo(color);
                  return (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-12 h-12 rounded-full border-4 transition-all flex items-center justify-center ${
                        selectedColor === color ? "border-red-500 scale-110" : "border-gray-300"
                      }`}
                      title={colorInfo.displayName}
                    >
                      <span className={`w-9 h-9 rounded-full ${colorInfo.cssColor}`}>
                        {selectedColor === color && (
                          <Check className={`h-5 w-5 mx-auto my-2 ${color.toLowerCase().includes('white') ? 'text-black' : 'text-white'}`} />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-3">QUANTITY</label>
            <div className="flex items-center space-x-3">
              <Button variant="outline" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-12 text-center font-medium">{quantity}</span>
              <Button variant="outline" size="icon" onClick={() => setQuantity(quantity + 1)}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Add to Cart */}
          <div className="flex space-x-4">
            <Button
              size="lg"
              className="flex-1 bg-black hover:bg-gray-800 text-white font-bold py-4"
              disabled={(!selectedSize && product.sizes?.length > 0) || (!selectedColor && availableColors.length > 0) || !product.in_stock}
              onClick={handleAddToCart}
            >
              {!product.in_stock ? "OUT OF STOCK" : "ADD TO BAG"}
            </Button>
            <Button variant="outline" size="lg" onClick={handleWishlist} className="px-6">
              <Heart className={`h-5 w-5 ${isInWishlist ? "fill-red-500 text-red-500" : ""}`} />
            </Button>
          </div>

          {/* Trust Badges */}
          <div className="grid grid-cols-3 gap-4 py-6 border-t border-gray-200">
            <div className="text-center">
              <Truck className="h-6 w-6 mx-auto mb-2 text-gray-600" />
              <p className="text-sm font-medium">Free Shipping</p>
              <p className="text-xs text-gray-500">On orders over 999 EGP</p>
            </div>
            <div className="text-center">
              <RotateCcw className="h-6 w-6 mx-auto mb-2 text-gray-600" />
              <p className="text-sm font-medium">Easy Returns</p>
              <p className="text-xs text-gray-500">30-day return policy</p>
            </div>
            <div className="text-center">
              <Shield className="h-6 w-6 mx-auto mb-2 text-gray-600" />
              <p className="text-sm font-medium">Secure Payment</p>
              <p className="text-xs text-gray-500">SSL encrypted</p>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <div className="mt-16">
        <Tabs defaultValue="details" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">DETAILS</TabsTrigger>
            <TabsTrigger value="reviews">REVIEWS ({reviews.length})</TabsTrigger>
            <TabsTrigger value="size-guide">SIZE GUIDE</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="mt-8">
            <div className="prose max-w-none">
              <h3 className="text-xl font-bold mb-4">Product Details</h3>
              <p className="mb-6">{product.description}</p>

              <h4 className="text-lg font-bold mb-3">Features</h4>
              <ul className="space-y-2">
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                  Premium quality materials
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                  Comfortable fit for all-day wear
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                  Machine washable
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                  Signature LOKI branding
                </li>
              </ul>

              <div className="mt-6">
                <h4 className="text-lg font-bold mb-3">Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="reviews" className="mt-8">
            <div className="space-y-6">
              {reviews.length > 0 ? (
                reviews.map((review) => (
                  <div key={review.id} className="border-b border-gray-200 pb-6">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <span className="font-medium">{review.userName}</span>
                        <div className="flex items-center ml-3">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-sm text-gray-500">{review.created_at}</span>
                    </div>
                    <p className="text-gray-600">{review.comment}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No reviews yet. Be the first to review this product!</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="size-guide" className="mt-8">
            <div className="overflow-x-auto">
              <h3 className="text-xl font-bold mb-4">Size Guide</h3>
              {product.category === "shirts" ? (
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 px-4 py-2 text-left">Size</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Chest (inches)</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Length (inches)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-300 px-4 py-2">XS</td>
                      <td className="border border-gray-300 px-4 py-2">34-36</td>
                      <td className="border border-gray-300 px-4 py-2">26</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-2">S</td>
                      <td className="border border-gray-300 px-4 py-2">36-38</td>
                      <td className="border border-gray-300 px-4 py-2">27</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-2">M</td>
                      <td className="border border-gray-300 px-4 py-2">38-40</td>
                      <td className="border border-gray-300 px-4 py-2">28</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-2">L</td>
                      <td className="border border-gray-300 px-4 py-2">40-42</td>
                      <td className="border border-gray-300 px-4 py-2">29</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-2">XL</td>
                      <td className="border border-gray-300 px-4 py-2">42-44</td>
                      <td className="border border-gray-300 px-4 py-2">30</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-2">XXL</td>
                      <td className="border border-gray-300 px-4 py-2">44-46</td>
                      <td className="border border-gray-300 px-4 py-2">31</td>
                    </tr>
                  </tbody>
                </table>
              ) : (
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 px-4 py-2 text-left">Size</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Waist (inches)</th>
                      <th className="border border-gray-300 px-4 py-2 text-left">Length (inches)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-300 px-4 py-2">XS</td>
                      <td className="border border-gray-300 px-4 py-2">26-28</td>
                      <td className="border border-gray-300 px-4 py-2">30</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-2">S</td>
                      <td className="border border-gray-300 px-4 py-2">28-30</td>
                      <td className="border border-gray-300 px-4 py-2">31</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-2">M</td>
                      <td className="border border-gray-300 px-4 py-2">30-32</td>
                      <td className="border border-gray-300 px-4 py-2">32</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-2">L</td>
                      <td className="border border-gray-300 px-4 py-2">32-34</td>
                      <td className="border border-gray-300 px-4 py-2">33</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-2">XL</td>
                      <td className="border border-gray-300 px-4 py-2">34-36</td>
                      <td className="border border-gray-300 px-4 py-2">34</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-4 py-2">XXL</td>
                      <td className="border border-gray-300 px-4 py-2">36-38</td>
                      <td className="border border-gray-300 px-4 py-2">35</td>
                    </tr>
                  </tbody>
                </table>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
