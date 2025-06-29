import { notFound } from "next/navigation"
import { getProductById, getReviewsByProductId } from "@/lib/data"
import ProductClient from "./ProductClient"

interface ProductPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id)
  const reviews = await getReviewsByProductId(id)

  if (!product) {
    notFound()
  }

  return <ProductClient product={product} reviews={reviews} />
}
