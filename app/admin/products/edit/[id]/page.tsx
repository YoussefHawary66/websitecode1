import { getProductById } from "@/lib/data"
import { EditProductForm } from "@/app/admin/components/EditProductForm"
import { Button } from "@/components/ui/button"
import { ChevronLeft } from "lucide-react"
import Link from "next/link"

interface EditProductPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function EditProductPage({ params }: EditProductPageProps): Promise<JSX.Element> {
  const { id } = await params;
  const product = await getProductById(id)
  
  if (!product) {
    return (
      <div className="container mx-auto py-10">
        <div className="flex items-center mb-8">
          <Link href="/admin/products">
            <Button variant="outline" size="icon" className="mr-2">
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Product Not Found</h1>
        </div>
        <div className="bg-red-50 text-red-800 p-6 rounded-lg">
          No product found with ID: {id}
        </div>
      </div>
    )
  }
  
  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center mb-8">
        <Link href="/admin/products">
          <Button variant="outline" size="icon" className="mr-2">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Edit Product</h1>
      </div>
      
      <div className="grid gap-6">
        <EditProductForm product={product} />
      </div>
    </div>
  )
} 