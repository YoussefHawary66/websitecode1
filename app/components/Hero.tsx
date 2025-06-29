"use client"

import React, { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"
import { getAllProducts } from "@/lib/data"
import { Product } from "@/lib/types"

// Fallback slides in case no products are available
const fallbackSlides = [
  {
    id: "fallback-1",
    title: "UNLEASH YOUR REBELLION",
    subtitle: "New Collection",
    description: "Premium streetwear for those who dare to be different",
    image: "/placeholder.svg?height=800&width=1200",
    cta: "SHOP NOW",
    ctaLink: "/products",
  },
]

export default function Hero() {
  const [activeSlide, setActiveSlide] = useState(0)
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right')
  const [heroSlides, setHeroSlides] = useState<any[]>(fallbackSlides)
  const [loading, setLoading] = useState(true)

  // Fetch products and create slides
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        const products = await getAllProducts()
        
        if (products && products.length > 0) {
          // Create slides from products
          const productSlides = products.map((product: Product) => {
            // Get first image or use fallback
            const image = product.images && product.images.length > 0 
              ? product.images[0] 
              : "/placeholder.svg?height=800&width=1200"
            
            // Create slide content based on product category
            let subtitle = "LOKI ESSENTIALS"
            let description = "Iconic pieces that define your unique aesthetic"
            
            if (product.category === "shirts") {
              subtitle = "SIGNATURE COLLECTION"
              description = "Premium quality shirts with iconic LOKI branding"
            } else if (product.category === "sweatpants") {
              subtitle = "COMFORT COLLECTION"
              description = "Where comfort meets cutting-edge street fashion"
            }
            
            return {
              id: product.id,
              title: product.name.toUpperCase(),
              subtitle,
              description,
              image,
              cta: "SHOP NOW",
              ctaLink: `/product/${product.id}`,
              product
            }
          })
          
          setHeroSlides(productSlides)
        }
      } catch (error) {
        console.error("Error fetching products for hero slides:", error)
        // Keep fallback slides on error
      } finally {
        setLoading(false)
      }
    }
    
    fetchProducts()
    
    // Refresh slides every 5 minutes to catch new products
    const refreshInterval = setInterval(fetchProducts, 5 * 60 * 1000)
    
    return () => clearInterval(refreshInterval)
  }, [])

  // Auto-rotate slides
  useEffect(() => {
    if (heroSlides.length <= 1) return
    
    const interval = setInterval(() => {
      setSlideDirection('right')
      setActiveSlide(prev => (prev + 1) % heroSlides.length)
    }, 5000)
    
    return () => clearInterval(interval)
  }, [heroSlides.length])

  const nextSlide = () => {
    if (heroSlides.length <= 1) return
    setSlideDirection('right')
    setActiveSlide(prev => (prev + 1) % heroSlides.length)
  }

  const prevSlide = () => {
    if (heroSlides.length <= 1) return
    setSlideDirection('left')
    setActiveSlide(prev => (prev - 1 + heroSlides.length) % heroSlides.length)
  }

  return (
    <div className="relative h-screen min-h-[600px] text-white overflow-hidden">
      {/* Announcement Bar */}
      <div className="absolute top-0 left-0 w-full bg-black py-2 z-20 overflow-hidden">
        <div className="marquee">
          <span className="mx-8 text-sm font-semibold tracking-wider">✦ FREE SHIPPING ON ORDERS OVER 999 EGP</span>
          <span className="mx-8 text-sm font-semibold tracking-wider">✦ LOKI ESSENTIALS - SIGNATURE STYLES</span>
          <span className="mx-8 text-sm font-semibold tracking-wider">✦ NEW COLLECTION DROP - SHOP NOW</span>
          <span className="mx-8 text-sm font-semibold tracking-wider">✦ FREE SHIPPING ON ORDERS OVER 999 EGP</span>
          <span className="mx-8 text-sm font-semibold tracking-wider">✦ LOKI ESSENTIALS - SIGNATURE STYLES</span>
          <span className="mx-8 text-sm font-semibold tracking-wider">✦ NEW COLLECTION DROP - SHOP NOW</span>
        </div>
      </div>
      
      {/* Background Slideshow */}
      <div className="absolute inset-0 w-full h-full">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          heroSlides.map((slide, index) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                activeSlide === index ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            >
              <div className="relative h-full">
                {/* Background image with blur effect */}
                <div className="absolute inset-0 overflow-hidden">
                  <Image
                    src={slide.image || "/placeholder.svg"}
                    alt={slide.title}
                    fill
                    className="object-cover blur-[8px] scale-110 brightness-50"
                    priority={index === 0}
                  />
                </div>
                
                {/* Gradient overlay for better text readability */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40" />

                <div className="absolute inset-0 flex items-center">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                    <div className="max-w-2xl">
                      <p className="text-red-500 font-bold text-sm tracking-wider uppercase mb-4 animate-fadeInUp">
                        {slide.subtitle}
                      </p>
                      <h1 className="text-5xl lg:text-7xl font-black text-white mb-6 leading-tight animate-fadeInUp">
                        {slide.title}
                      </h1>
                      <p className="text-gray-300 text-xl mb-8 leading-relaxed animate-fadeInUp">{slide.description}</p>
                      <Link href={slide.ctaLink}>
                        <Button
                          size="lg"
                          className="bg-red-600 hover:bg-red-700 text-white font-bold px-12 py-6 text-lg transition-all duration-300 transform hover:scale-105 animate-fadeInUp"
                        >
                          {slide.cta}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}

        {/* Navigation Arrows - Only show if more than one slide */}
        {heroSlides.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-2 bg-black/30 rounded-full hover:bg-black/50 transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-2 bg-black/30 rounded-full hover:bg-black/50 transition-colors"
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}

        {/* Slide Indicators - Only show if more than one slide */}
        {heroSlides.length > 1 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex space-x-3">
            {heroSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  setSlideDirection(index > activeSlide ? 'right' : 'left')
                  setActiveSlide(index)
                }}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  activeSlide === index ? 'bg-red-500 scale-125' : 'bg-white/50 hover:bg-white/75'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
