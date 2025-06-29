import { Shield, Truck, RotateCcw, Award } from "lucide-react"

const badges = [
  {
    icon: Shield,
    title: "Secure Payment",
    description: "SSL encrypted checkout",
  },
  {
    icon: Truck,
    title: "Free Shipping",
    description: "On orders over $100",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    description: "30-day return policy",
  },
  {
    icon: Award,
    title: "Premium Quality",
    description: "Guaranteed satisfaction",
  },
]

export default function TrustBadges() {
  return (
    <section className="py-16 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {badges.map((badge, index) => (
            <div key={index} className="text-center text-white">
              <badge.icon className="h-8 w-8 mx-auto mb-4 text-red-500" />
              <h3 className="font-bold text-lg mb-2">{badge.title}</h3>
              <p className="text-gray-400 text-sm">{badge.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
