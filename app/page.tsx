import Hero from "./components/Hero"
import FeaturedProducts from "./components/FeaturedProducts"
import Newsletter from "./components/Newsletter"
import TrustBadges from "./components/TrustBadges"

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <FeaturedProducts />
      <TrustBadges />
      <Newsletter />
    </main>
  )
}
