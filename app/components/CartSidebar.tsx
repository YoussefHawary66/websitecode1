"use client"

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { useStore } from "@/lib/store"
import Image from "next/image"
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import Link from "next/link"

export default function CartSidebar() {
  const { state, dispatch, updateQuantity, removeFromCart } = useStore()

  const removeItem = (cartItemId: string) => {
    removeFromCart(cartItemId)
  }

  const handleUpdateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId)
    } else {
      updateQuantity(cartItemId, quantity)
    }
  }

  const subtotal = state.cart.reduce((total, item) => total + item.price * item.quantity, 0)
  const shipping = subtotal >= 999 ? 0 : 80
  const total = subtotal + shipping

  return (
    <Sheet open={state.isCartOpen} onOpenChange={() => dispatch({ type: "TOGGLE_CART" })}>
      <SheetContent className="w-full sm:max-w-lg bg-white">
        <SheetHeader>
          <SheetTitle className="text-xl font-bold">Shopping Bag ({state.cart.length})</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col h-full">
          {state.cart.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <ShoppingBag className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600 mb-4">Your bag is empty</p>
                <Button onClick={() => dispatch({ type: "TOGGLE_CART" })}>
                  <Link href="/products">Continue Shopping</Link>
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto py-6">
                <div className="space-y-6">
                  {state.cart.map((item) => (
                    <div key={item.cartItemId} className="flex items-center space-x-4">
                      <div className="relative w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                        <Image src={item.image || "/placeholder.svg"} alt={item.name} fill className="object-cover" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-gray-900 truncate">{item.name}</h3>
                        <p className="text-sm text-gray-500">
                          {item.size} • {item.color}
                        </p>
                        <p className="text-sm font-medium text-gray-900">EGP{item.price}</p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleUpdateQuantity(item.cartItemId, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleUpdateQuantity(item.cartItemId, item.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-700"
                          onClick={() => removeItem(item.cartItemId)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-6">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>EGP{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? "Free" : `EGP${shipping.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between font-medium text-lg border-t pt-2">
                    <span>Total</span>
                    <span>EGP{total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button className="w-full bg-black hover:bg-gray-800 text-white">
                    <Link href="/checkout" className="w-full">
                      Checkout
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => dispatch({ type: "TOGGLE_CART" })}>
                    Continue Shopping
                  </Button>
                </div>

                {subtotal < 999 && (
                  <p className="text-xs text-gray-500 text-center mt-3">
                    Add EGP{(999 - subtotal).toFixed(2)} more for free shipping
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
