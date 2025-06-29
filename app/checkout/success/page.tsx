"use client"

import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Package, Truck, CreditCard, Banknote } from "lucide-react"
import { useEffect, useState } from "react"

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams()
  const [paymentMethod, setPaymentMethod] = useState<string>("card")
  const [orderNumber, setOrderNumber] = useState<string>("LOKI-2024-001")
  
  useEffect(() => {
    // Get payment method from URL params or localStorage
    const method = searchParams.get("method") || localStorage.getItem("paymentMethod") || "card"
    setPaymentMethod(method)
    
    // Generate a random order number
    const timestamp = new Date().getTime().toString().slice(-6)
    setOrderNumber(`LOKI-${timestamp}`)
    
    // Clear payment method from localStorage
    localStorage.removeItem("paymentMethod")
  }, [searchParams])
  
  const isCashOnDelivery = paymentMethod === "cod"

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">Order Confirmed!</CardTitle>
          <p className="text-gray-600">Thank you for your purchase from LOKI</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="font-medium text-gray-900 mb-2">Order #{orderNumber}</h3>
            <p className="text-sm text-gray-600">
              A confirmation email has been sent to your email address with order details and tracking information.
            </p>
            
            <div className="mt-4 flex items-center">
              <div className="flex items-center text-sm bg-white px-3 py-1 rounded-full border">
                {isCashOnDelivery ? (
                  <>
                    <Banknote className="h-4 w-4 text-amber-600 mr-2" />
                    <span>Cash on Delivery</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4 text-blue-600 mr-2" />
                    <span>Paid by Card</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <Package className="h-8 w-8 mx-auto mb-2 text-gray-600" />
              <h4 className="font-medium text-gray-900">Processing</h4>
              <p className="text-sm text-gray-600">1-2 business days</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Truck className="h-8 w-8 mx-auto mb-2 text-gray-600" />
              <h4 className="font-medium text-gray-900">Shipping</h4>
              <p className="text-sm text-gray-600">3-5 business days</p>
            </div>
          </div>
          
          {isCashOnDelivery && (
            <div className="bg-amber-50 text-amber-800 p-4 rounded-lg text-sm">
              <Banknote className="inline-block mr-2 h-5 w-5" />
              Please have the exact amount ready for the delivery person. We don't accept returns for cash on delivery orders.
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild className="flex-1">
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
