import { ProductImageUpdate } from "../../components/ProductImageUpdate"
import { getProductById } from "@/lib/data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft } from "lucide-react"
import Link from "next/link"

interface ProductImagePageProps {
  params: Promise<{
    id: string
  }>
}

export default async function ProductImagePage({ params }: ProductImagePageProps) {
  const { id } = await params;
  const product = await getProductById(id)
  
  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center mb-8">
        <Link href="/admin/products">
          <Button variant="outline" size="icon" className="mr-2">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Update Product Images</h1>
      </div>
      
      <div className="grid gap-6">
        {/* Product Info */}
        {product ? (
          <Card>
            <CardHeader>
              <CardTitle>{product.name}</CardTitle>
              <CardDescription>ID: {product.id}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{product.description}</p>
              <p className="font-medium">EGP{product.price.toFixed(2)}</p>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-red-50">
            <CardHeader>
              <CardTitle>Product Not Found</CardTitle>
              <CardDescription>
                No product found with ID: {id}
              </CardDescription>
            </CardHeader>
          </Card>
        )}
        
        {/* Existing Images */}
        {product && product.images && product.images.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Current Images</CardTitle>
              <CardDescription>
                This product has {product.images.length} image(s)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {product.images.map((imageUrl, index) => (
                  <div key={index} className="aspect-square relative overflow-hidden rounded-md border">
                    <img 
                      src={imageUrl} 
                      alt={`Product image ${index + 1}`}
                      className="object-cover w-full h-full"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Image Upload Component */}
        {product && (
          <ProductImageUpdate productId={product.id} />
        )}
      </div>
    </div>
  )
} 