"use client"

import { useState } from "react"
import Link from "next/link"
import { Search, ShoppingBag, Menu, X, User, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { useStore } from "@/lib/store"

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const { state, dispatch } = useStore()

  const cartItemCount = state.cart.reduce((total, item) => total + item.quantity, 0)
  const wishlistCount = state.wishlist.length

  return (
    <nav className="sticky top-0 z-50 bg-black/95 backdrop-blur-md border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="text-2xl font-black tracking-tight text-white">
            L<span className="text-red-500">O</span>KI
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/products" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
              ALL PRODUCTS
            </Link>
            <Link
              href="/products?category=shirts"
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
            >
              SHIRTS
            </Link>
            <Link
              href="/products?category=sweatpants"
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
            >
              SWEATPANTS
            </Link>
            <Link href="/about" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
              ABOUT
            </Link>
          </div>

          {/* Right Side Icons */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              {isSearchOpen ? (
                <div className="flex items-center">
                  <Input
                    type="text"
                    placeholder="Search products..."
                    className="w-64 pr-10 bg-gray-800 border-gray-700 text-white placeholder-gray-400"
                    autoFocus
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsSearchOpen(false)}
                    className="absolute right-2 text-gray-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsSearchOpen(true)}
                  className="text-gray-400 hover:text-white"
                >
                  <Search className="h-5 w-5" />
                </Button>
              )}
            </div>

            {/* User Account */}
            <Link href="/account">
              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white">
                <User className="h-5 w-5" />
              </Button>
            </Link>

            {/* Wishlist */}
            <Link href="/wishlist">
              <Button variant="ghost" size="icon" className="relative text-gray-400 hover:text-white">
                <Heart className="h-5 w-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Button>
            </Link>

            {/* Shopping Bag */}
            <Button
              variant="ghost"
              size="icon"
              className="relative text-gray-400 hover:text-white"
              onClick={() => dispatch({ type: "TOGGLE_CART" })}
            >
              <ShoppingBag className="h-5 w-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Button>

            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden text-gray-400 hover:text-white">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent className="bg-black border-gray-800">
                <div className="flex flex-col space-y-6 mt-8">
                  <Link href="/products" className="text-lg font-medium text-white">
                    ALL PRODUCTS
                  </Link>
                  <Link href="/products?category=shirts" className="text-lg font-medium text-white">
                    SHIRTS
                  </Link>
                  <Link href="/products?category=sweatpants" className="text-lg font-medium text-white">
                    SWEATPANTS
                  </Link>
                  <Link href="/about" className="text-lg font-medium text-white">
                    ABOUT
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  )
}
