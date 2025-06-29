const { createClient } = require('@supabase/supabase-js')
require('dotenv').config()

// Get configuration from environment variables or set directly
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xhmkehdmblzdtldnexqge.supabase.co"
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhobWtlaGRtbnB6dGxkbmV4cWdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA3MjM3NTcsImV4cCI6MjA2NjI5OTc1N30.Qr8bJW926US02ZeS2eXzEqtWRUn3AgJrr8VvpgwkQHY"

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Configuration
const PRODUCT_ID = "e1d841e7-7bcd-4ebe-95f6-5fccf0ea0501"
const BUCKET_NAME = "yarab"
const FILE_NAME = process.argv[2] // Pass the file name as the first argument

async function connectImageToProduct() {
  if (!FILE_NAME) {
    console.error("Error: Please provide the file name as an argument")
    console.log("Usage: node connect-product-image.js your-image-file-name.jpg")
    process.exit(1)
  }

  try {
    // 1. First, check if the file exists in the bucket
    const { data: fileData, error: fileError } = await supabase
      .storage
      .from(BUCKET_NAME)
      .list('', {
        search: FILE_NAME
      })

    if (fileError) {
      console.error("Error checking file:", fileError)
      process.exit(1)
    }

    const fileExists = fileData.some(file => file.name === FILE_NAME)
    if (!fileExists) {
      console.error(`Error: File "${FILE_NAME}" not found in bucket "${BUCKET_NAME}"`)
      process.exit(1)
    }

    // 2. Generate the public URL for the image
    const { data: publicUrl } = supabase
      .storage
      .from(BUCKET_NAME)
      .getPublicUrl(FILE_NAME)

    if (!publicUrl?.publicUrl) {
      console.error("Error generating public URL for file")
      process.exit(1)
    }

    // 3. First get the current product to access its images array
    const { data: product, error: fetchError } = await supabase
      .from("products")
      .select("images")
      .eq("id", PRODUCT_ID)
      .single()
    
    if (fetchError) {
      console.error(`Error fetching product with id ${PRODUCT_ID}:`, fetchError)
      process.exit(1)
    }
    
    // 4. Create a new images array with the new image added
    const updatedImages = product.images ? [...product.images, publicUrl.publicUrl] : [publicUrl.publicUrl]
    
    // 5. Update the product with the new images array
    const { error: updateError } = await supabase
      .from("products")
      .update({ images: updatedImages })
      .eq("id", PRODUCT_ID)
    
    if (updateError) {
      console.error(`Error updating product with id ${PRODUCT_ID}:`, updateError)
      process.exit(1)
    }

    console.log(`✅ Success! Image "${FILE_NAME}" connected to product with ID: ${PRODUCT_ID}`)
    console.log(`Image URL: ${publicUrl.publicUrl}`)
    
  } catch (error) {
    console.error("Unexpected error:", error)
    process.exit(1)
  }
}

// Run the function
connectImageToProduct() 