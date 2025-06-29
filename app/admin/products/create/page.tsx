import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import ProductUpload from "@/app/admin/components/ProductUpload"

export const metadata = {
  title: "Add New Product",
  description: "Create a new product for your store",
}

export default function CreateProductPage() {
  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center mb-8">
        <Link href="/admin/products">
          <Button variant="ghost" className="flex items-center gap-2 mr-4">
            <ArrowLeft size={18} />
            Back to Products
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Add New Product</h1>
          <p className="text-muted-foreground mt-2">
            Create a new product for your store
          </p>
        </div>
      </div>
      
      <ProductUpload />
    </div>
  )
} 