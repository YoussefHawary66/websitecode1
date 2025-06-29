"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function Newsletter() {
  const [email, setEmail] = useState("")
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [isMounted, setIsMounted] = useState(false)

  // Add useEffect to handle client-side mounting
  useEffect(() => {
    setIsMounted(true)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle newsletter subscription
    setIsSubscribed(true)
    setEmail("")
  }

  // Don't render the form until client-side hydration is complete
  if (!isMounted) {
    return (
      <section className="py-20 bg-gradient-to-r from-gray-900 to-black text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-black mb-4">JOIN THE REBELLION</h2>
          <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
            Be the first to know about new drops, exclusive releases, and insider access to the LOKI community.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <div className="h-10 bg-white rounded-md flex-1"></div>
            <div className="h-10 bg-red-600 rounded-md w-24"></div>
          </div>
          <p className="text-gray-400 text-sm mt-4">No spam, just the rebellion. Unsubscribe anytime.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="py-20 bg-gradient-to-r from-gray-900 to-black text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-4xl font-black mb-4">JOIN THE REBELLION</h2>
        <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
          Be the first to know about new drops, exclusive releases, and insider access to the LOKI community.
        </p>

        {isSubscribed ? (
          <div className="bg-green-600 text-white p-4 rounded-lg max-w-md mx-auto">
            <p className="font-medium">Welcome to the LOKI family! 🔥</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-white text-black border-0 flex-1"
              required
            />
            <Button type="submit" className="bg-red-600 hover:bg-red-700 text-white font-bold px-8">
              SUBSCRIBE
            </Button>
          </form>
        )}

        <p className="text-gray-400 text-sm mt-4">No spam, just the rebellion. Unsubscribe anytime.</p>
      </div>
    </section>
  )
}
