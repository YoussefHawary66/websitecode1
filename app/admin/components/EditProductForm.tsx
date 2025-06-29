"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { supabase } from "@/lib/supabase"
import { Product } from "@/lib/types"
import { useRouter } from "next/navigation"
import { X, Plus, Upload, CheckCircle, AlertTriangle } from "lucide-react"
import Link from "next/link"

interface EditProductFormProps {
  product: Product
}

export function EditProductForm({ product }: EditProductFormProps) {
  const router = useRouter()
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error" | "offline">("idle")
  const [message, setMessage] = useState("")
  const [formData, setFormData] = useState<Omit<Product, 'created_at' | 'updated_at'>>({
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    original_price: product.original_price || undefined,
    category: product.category,
    images: product.images || [],
    sizes: product.sizes || [],
    colors: product.colors || [],
    in_stock: product.in_stock,
    stock_count: product.stock_count,
    rating: product.rating,
    review_count: product.review_count,
    tags: product.tags || [],
  })

  const [newSize, setNewSize] = useState("")
  const [newColor, setNewColor] = useState("")
  const [newTag, setNewTag] = useState("")

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value
    }))
  }
  
  const handleSwitchChange = (checked: boolean) => {
    setFormData(prev => ({ ...prev, in_stock: checked }))
  }

  const addSize = () => {
    if (newSize && !formData.sizes.includes(newSize)) {
      setFormData(prev => ({ ...prev, sizes: [...prev.sizes, newSize] }))
      setNewSize("")
    }
  }

  const removeSize = (sizeToRemove: string) => {
    setFormData(prev => ({ ...prev, sizes: prev.sizes.filter(size => size !== sizeToRemove) }))
  }

  const addColor = () => {
    if (newColor && !formData.colors.includes(newColor)) {
      setFormData(prev => ({ ...prev, colors: [...prev.colors, newColor] }))
      setNewColor("")
    }
  }

  const removeColor = (colorToRemove: string) => {
    setFormData(prev => ({ ...prev, colors: prev.colors.filter(color => color !== colorToRemove) }))
  }
  
  const addTag = () => {
    if (newTag && !formData.tags.includes(newTag)) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, newTag] }))
      setNewTag("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(tag => tag !== tagToRemove) }))
  }
  
  const saveChangesLocally = () => {
    try {
      let localProducts = JSON.parse(localStorage.getItem('localProducts') || '[]') as Product[]
      const updatedProduct: Product = { 
        ...formData, 
        id: product.id, 
        created_at: product.created_at,
        updated_at: new Date().toISOString() 
      }
      
      const existingIndex = localProducts.findIndex(p => p.id === product.id)
      if (existingIndex > -1) {
        localProducts[existingIndex] = updatedProduct
      } else {
        localProducts.push(updatedProduct)
      }
      
      localStorage.setItem('localProducts', JSON.stringify(localProducts))
      setStatus("offline")
      setMessage("Connection to database failed. Changes saved locally and will sync when connection is restored.")
    } catch (localStorageError) {
      console.error("Failed to save changes locally:", localStorageError);
      setStatus("error");
      setMessage("A critical error occurred while trying to save changes locally.");
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus("loading")
    
    try {
      const { error } = await supabase
        .from("products")
        .update({
          name: formData.name,
          description: formData.description,
          price: formData.price,
          original_price: formData.original_price || null,
          category: formData.category,
          sizes: formData.sizes,
          colors: formData.colors,
          in_stock: formData.in_stock,
          stock_count: formData.stock_count,
          tags: formData.tags,
          updated_at: new Date().toISOString()
        })
        .eq("id", product.id)
      
      if (error) {
        if (error.message.includes("Failed to fetch")) {
          console.error("Supabase connection error:", error);
          saveChangesLocally();
          return;
        }
        throw new Error(`Error updating product: ${error.message}`)
      }

      setStatus("success")
      setMessage("Product updated successfully!")
      
      setTimeout(() => {
        router.refresh()
        setStatus("idle")
      }, 2000)
      
    } catch (error: any) {
      if (error.message.includes("Failed to fetch")) {
        console.error("Supabase connection error (thrown):", error);
        saveChangesLocally();
        return;
      }
      setStatus("error")
      setMessage(error.message || "An unexpected error occurred")
      console.error("Error updating product:", error)
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Edit Product</CardTitle>
        <CardDescription>
          Update product information for <span className="font-semibold">{product.name}</span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        {status === 'success' && (
          <Alert variant="default" className="mb-4 bg-green-50 border-green-200 text-green-800">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
        {status === 'error' && (
          <Alert variant="destructive" className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
        {status === 'offline' && (
          <Alert variant="default" className="mb-4 bg-yellow-50 border-yellow-200 text-yellow-800">
             <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Left Column: Main Details */}
            <div className="md:col-span-2 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" name="description" value={formData.description} onChange={handleChange} required rows={5} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price</Label>
                  <Input id="price" name="price" type="number" step="0.01" value={formData.price} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="original_price">Original Price (Optional)</Label>
                  <Input id="original_price" name="original_price" type="number" step="0.01" value={formData.original_price || ''} onChange={handleChange} />
                </div>
              </div>
            </div>

            {/* Right Column: Metadata & Image */}
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>Product Image</Label>
                <div className="p-4 border rounded-md bg-gray-50">
                   <img src={formData.images[0] || '/placeholder.svg'} alt={formData.name} className="w-full h-auto rounded-md object-cover mb-4" />
                   <Link href={`/admin/product-image/${product.id}`} passHref>
                     <Button variant="outline" className="w-full">
                       <Upload className="mr-2 h-4 w-4" /> Change Image
                     </Button>
                   </Link>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input id="category" name="category" value={formData.category} onChange={handleChange} required />
              </div>
              
              <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm">
                <div className="space-y-0.5">
                  <Label>In Stock</Label>
                  <p className="text-xs text-muted-foreground">Is this product available for purchase?</p>
                </div>
                <Switch checked={formData.in_stock} onCheckedChange={handleSwitchChange} />
              </div>

               <div className="space-y-2">
                <Label htmlFor="stock_count">Stock Count</Label>
                <Input id="stock_count" name="stock_count" type="number" value={formData.stock_count} onChange={handleChange} required />
              </div>
            </div>
          </div>
          
          {/* Sizes, Colors, Tags */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <Label>Sizes</Label>
              <div className="flex items-center gap-2 mt-2">
                <Input value={newSize} onChange={(e) => setNewSize(e.target.value)} placeholder="Add a size" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSize())} />
                <Button type="button" onClick={addSize}><Plus className="h-4 w-4" /></Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.sizes.map(size => (
                  <Badge key={size} variant="secondary">
                    {size}
                    <button type="button" onClick={() => removeSize(size)} className="ml-2 rounded-full outline-none hover:bg-gray-300">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
            
            <div>
              <Label>Colors</Label>
              <div className="flex items-center gap-2 mt-2">
                <Input value={newColor} onChange={(e) => setNewColor(e.target.value)} placeholder="Add a color" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())} />
                <Button type="button" onClick={addColor}><Plus className="h-4 w-4" /></Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.colors.map(color => (
                  <Badge key={color} variant="secondary" className="flex items-center">
                     <span className="h-3 w-3 rounded-full mr-2" style={{ backgroundColor: color }}></span>
                    {color}
                    <button type="button" onClick={() => removeColor(color)} className="ml-2 rounded-full outline-none hover:bg-gray-300">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
            
            <div>
              <Label>Tags</Label>
               <div className="flex items-center gap-2 mt-2">
                <Input value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder="Add a tag" onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())} />
                <Button type="button" onClick={addTag}><Plus className="h-4 w-4" /></Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.map(tag => (
                  <Badge key={tag} variant="outline">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="ml-2 rounded-full outline-none hover:bg-gray-300">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => router.push('/admin/products')}>Cancel</Button>
            <Button type="submit" disabled={status === 'loading'}>
              {status === 'loading' ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
} 