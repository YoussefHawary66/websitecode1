"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Trash2, Upload, AlertTriangle, RotateCw, Wifi, WifiOff, RefreshCw } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { updateProductImage } from "@/lib/data"
import { useRouter } from "next/navigation"

type ImageStatus = "uploading" | "deleting" | "ok" | "failed" | "pending_sync"
type ImageRecord = { 
  url: string; 
  status: ImageStatus; 
  file?: File;
  isLocal?: boolean;
}

export function ProductImageUpdate({ productId }: { productId: string }) {
  const router = useRouter()
  const [images, setImages] = useState<ImageRecord[]>([])
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "offline" | "success">("idle")
  const [message, setMessage] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isOnline, setIsOnline] = useState(true)

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      setMessage("You are back online. You can now sync your changes.")
      setStatus("success")
    }
    
    const handleOffline = () => {
      setIsOnline(false)
      setMessage("You are currently offline. Changes will be saved locally.")
      setStatus("offline")
    }
    
    // Check initial status
    setIsOnline(navigator.onLine)
    
    // Add event listeners
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Fetch initial images
  useEffect(() => {
    const fetchImages = async () => {
      setStatus("loading")
      try {
        // Try to get from local storage first
        const localImages = getLocalImages(productId)
        
        if (!isOnline) {
          setImages(localImages)
          setStatus("offline")
          setMessage("You are offline. Showing locally saved images.")
          return
        }
        
        // Try to get from server
        const { data, error } = await supabase.from("products").select("images").eq("id", productId).single()
        
        if (error) {
          console.error("Fetch images error:", error)
          setImages(localImages)
          setStatus("offline")
          setMessage("Could not connect to server. Showing locally saved images.")
          return
        }
        
        // Merge server images with any pending local images
        const serverImages = (data?.images || []).map((url: string) => ({ url, status: "ok" as ImageStatus }))
        const pendingLocalImages = localImages.filter(img => img.status === "pending_sync")
        
        setImages([...serverImages, ...pendingLocalImages])
        setStatus("idle")
      } catch (error) {
        console.error("Fetch images error:", error)
        const localImages = getLocalImages(productId)
        setImages(localImages)
        setStatus("error")
        setMessage("Could not load product images. Showing locally saved images.")
      }
    }
    
    fetchImages()
  }, [productId, isOnline])

  // Get local images from localStorage
  const getLocalImages = (productId: string): ImageRecord[] => {
    try {
      const localImagesStr = localStorage.getItem(`product_images_${productId}`)
      if (localImagesStr) {
        return JSON.parse(localImagesStr)
      }
    } catch (e) {
      console.error("Error reading local images:", e)
    }
    return []
  }

  // Save images to localStorage
  const saveLocalImages = (images: ImageRecord[]) => {
    try {
      localStorage.setItem(`product_images_${productId}`, JSON.stringify(images))
    } catch (e) {
      console.error("Error saving local images:", e)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const localUrl = URL.createObjectURL(file)
    const newImage: ImageRecord = { 
      url: localUrl, 
      status: "uploading", 
      file,
      isLocal: true 
    }
    
    // Optimistically add to UI
    const updatedImages = [...images, newImage]
    setImages(updatedImages)
    
    // Save locally
    saveLocalImages(updatedImages)
    
    // Try to upload
    uploadImage(newImage)
  }

  const uploadImage = async (imageToUpload: ImageRecord) => {
    if (!imageToUpload.file) return

    try {
      if (!isOnline) {
        // Mark as pending sync if offline
        const updatedImages = images.map(img => 
          img.url === imageToUpload.url 
            ? { ...img, status: "pending_sync" as ImageStatus } 
            : img
        )
        setImages(updatedImages)
        saveLocalImages(updatedImages)
        setStatus("offline")
        setMessage("Image saved locally and will upload when you're back online.")
        return
      }

      // Try to upload to Supabase storage
      const fileName = `product-${productId}-${Date.now()}`
      const { error: uploadError } = await supabase.storage.from('yarab').upload(fileName, imageToUpload.file)
      
      if (uploadError) {
        throw uploadError
      }

      // Get the public URL
      const { data: publicUrlData } = supabase.storage.from('yarab').getPublicUrl(fileName)
      
      if (!publicUrlData?.publicUrl) {
        throw new Error("Failed to get public URL")
      }

      // Update the record in state with the new URL
      const updatedImages = images.map(img => 
        img.url === imageToUpload.url 
          ? { url: publicUrlData.publicUrl, status: "ok" as ImageStatus, isLocal: false } 
          : img
      )
      
      setImages(updatedImages)
      saveLocalImages(updatedImages)

      // Update the database with the new URL
      const success = await updateProductImage(productId, publicUrlData.publicUrl)
      
      if (!success) {
        throw new Error("Failed to update product in database")
      }
      
      setStatus("success")
      setMessage("Image uploaded successfully!")
      
      // Refresh after a short delay
      setTimeout(() => {
        setStatus("idle")
        setMessage("")
      }, 3000)

    } catch (error) {
      console.error("Upload failed:", error, JSON.stringify(error))
      
      // Mark as pending sync
      const updatedImages = images.map(img => 
        img.url === imageToUpload.url 
          ? { ...img, status: "pending_sync" as ImageStatus } 
          : img
      )
      
      setImages(updatedImages)
      saveLocalImages(updatedImages)
      
      setStatus("error")
      setMessage("Failed to upload to server. Image saved locally and will sync when possible.")
    }
  }

  const handleDeleteImage = async (urlToDelete: string) => {
    // Store original state for rollback
    const originalImages = [...images]
    
    // Optimistically update UI
    const updatedImages = images.map(img => 
      img.url === urlToDelete 
        ? { ...img, status: "deleting" as ImageStatus } 
        : img
    )
    
    setImages(updatedImages)
    saveLocalImages(updatedImages)

    try {
      // Filter out the deleted image
      const newImageList = images.filter(img => img.url !== urlToDelete)
      setImages(newImageList)
      saveLocalImages(newImageList)
      
      if (!isOnline) {
        setStatus("offline")
        setMessage("Image removed locally. Changes will sync when you're back online.")
        return
      }

      // Try to update the product in the database
      const productResponse = await supabase
        .from("products")
        .select("images")
        .eq("id", productId)
        .single()
      
      if (productResponse.error) {
        throw productResponse.error
      }
      
      const currentImages = productResponse.data.images || []
      const updatedDbImages = currentImages.filter((url: string) => url !== urlToDelete)
      
      const updateResponse = await supabase
        .from("products")
        .update({ images: updatedDbImages })
        .eq("id", productId)
      
      if (updateResponse.error) {
        throw updateResponse.error
      }

      // Non-critical: try to delete from storage if it's not a local blob URL
      if (!urlToDelete.startsWith('blob:')) {
        try {
          const fileName = urlToDelete.split('/').pop()
          if (fileName) {
            await supabase.storage.from('yarab').remove([fileName])
          }
        } catch (storageError) {
          console.warn("Could not delete file from storage:", storageError)
        }
      }
      
      setStatus("success")
      setMessage("Image deleted successfully!")
      
      // Reset status after a delay
      setTimeout(() => {
        setStatus("idle")
        setMessage("")
      }, 3000)
      
    } catch (error) {
      console.error("Delete failed:", error)
      
      // Rollback to original state
      setImages(originalImages)
      saveLocalImages(originalImages)
      
      setStatus("error")
      setMessage("Failed to delete image. You may be offline.")
    }
  }
  
  const handleSyncImages = async () => {
    if (!isOnline) {
      setStatus("offline")
      setMessage("You are offline. Please connect to the internet to sync.")
      return
    }
    
    setStatus("loading")
    setMessage("Syncing images...")
    
    try {
      // Get the current product images from the server
      const { data, error } = await supabase
        .from("products")
        .select("images")
        .eq("id", productId)
        .single()
      
      if (error) {
        throw error
      }
      
      const serverImages = data.images || []
      
      // Find pending images to sync
      const pendingImages = images.filter(img => img.status === "pending_sync")
      
      if (pendingImages.length === 0) {
        setStatus("success")
        setMessage("All images are already in sync!")
        setTimeout(() => {
          setStatus("idle")
          setMessage("")
        }, 3000)
        return
      }
      
      // Upload each pending image
      for (const img of pendingImages) {
        if (!img.file) continue
        
        // Upload to storage
        const fileName = `product-${productId}-${Date.now()}`
        const { error: uploadError } = await supabase.storage.from('yarab').upload(fileName, img.file)
        
        if (uploadError) {
          throw uploadError
        }
        
        // Get public URL
        const { data: publicUrlData } = supabase.storage.from('yarab').getPublicUrl(fileName)
        
        if (!publicUrlData?.publicUrl) {
          throw new Error("Failed to get public URL")
        }
        
        // Add to server images
        serverImages.push(publicUrlData.publicUrl)
      }
      
      // Update the product with all images
      const { error: updateError } = await supabase
        .from("products")
        .update({ images: serverImages })
        .eq("id", productId)
      
      if (updateError) {
        throw updateError
      }
      
      // Update local state
      const syncedImages = images.map(img => 
        img.status === "pending_sync" 
          ? { ...img, status: "ok" as ImageStatus, isLocal: false } 
          : img
      )
      
      setImages(syncedImages)
      saveLocalImages(syncedImages)
      
      setStatus("success")
      setMessage("All images synced successfully!")
      
      // Refresh the page after a delay to get fresh data
      setTimeout(() => {
        router.refresh()
      }, 2000)
      
    } catch (error) {
      console.error("Sync failed:", error)
      setStatus("error")
      setMessage("Failed to sync images. Please try again later.")
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Product Images</CardTitle>
            <CardDescription>Manage images for this product.</CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            {isOnline ? (
              <Wifi className="h-4 w-4 text-green-500" />
            ) : (
              <WifiOff className="h-4 w-4 text-yellow-500" />
            )}
            <span className={isOnline ? "text-green-500 text-sm" : "text-yellow-500 text-sm"}>
              {isOnline ? "Online" : "Offline"}
            </span>
            {!isOnline && (
              <Button variant="outline" size="sm" onClick={() => setIsOnline(navigator.onLine)}>
                <RefreshCw className="h-4 w-4 mr-1" /> Check
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {status === "loading" && <p className="text-center py-4">Loading images...</p>}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from(new Map(images.map(img => [img.url, img])).values()).map(({ url, status: imageStatus, isLocal }) => (
              <div key={url} className="aspect-square relative overflow-hidden rounded-md border group">
                <img 
                  src={url} 
                  alt="Product image" 
                  className={`object-cover w-full h-full transition-opacity ${imageStatus !== 'ok' ? 'opacity-50' : ''}`} 
                />
                {imageStatus === "ok" && (
                  <Button variant="destructive" size="icon" className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100" onClick={() => handleDeleteImage(url)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
                {imageStatus === "uploading" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                    <RotateCw className="h-6 w-6 text-white animate-spin" />
                  </div>
                )}
                {imageStatus === "deleting" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                    <Trash2 className="h-6 w-6 text-red-500" />
                  </div>
                )}
                {imageStatus === "failed" && (
                   <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900 bg-opacity-75 text-white p-2 text-center">
                     <AlertTriangle className="h-6 w-6 mb-1"/>
                     <p className="text-xs font-bold">Failed</p>
                   </div>
                )}
                {imageStatus === "pending_sync" && (
                   <div className="absolute inset-0 flex flex-col items-center justify-center bg-yellow-900 bg-opacity-75 text-white p-2 text-center">
                     <AlertTriangle className="h-6 w-6 mb-1"/>
                     <p className="text-xs font-bold">Pending Sync</p>
                   </div>
                )}
                {isLocal && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-xs text-white px-2 py-1 rounded-md">
                    Local
                  </div>
                )}
              </div>
            ))}
            <Label htmlFor="image-upload" className="aspect-square flex flex-col items-center justify-center rounded-md border-2 border-dashed cursor-pointer hover:bg-accent hover:border-solid">
              <Upload className="h-8 w-8 text-muted-foreground" />
              <span className="mt-2 text-sm text-muted-foreground">Add Image</span>
            </Label>
            <Input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} ref={fileInputRef} />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col items-stretch space-y-4">
          {status === 'error' && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}
          
          {status === 'offline' && (
            <Alert className="bg-yellow-50 border-yellow-200">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              <AlertDescription className="text-yellow-700">{message}</AlertDescription>
            </Alert>
          )}
          
          {status === 'success' && (
            <Alert variant="default" className="bg-green-50 border-green-200">
              <AlertDescription className="text-green-700">{message}</AlertDescription>
            </Alert>
          )}
          
          {images.some(img => img.status === "pending_sync") && (
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={handleSyncImages}
              disabled={!isOnline || status === "loading"}
            >
              {status === "loading" ? (
                <>
                  <RotateCw className="h-4 w-4 mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Sync Pending Images
                </>
              )}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  )
} 