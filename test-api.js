const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xhmkehdmblzdtldnexqge.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhobWtlaGRtbnB6dGxkbmV4cWdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA3MjM3NTcsImV4cCI6MjA2NjI5OTc1N30.Qr8bJW926US02ZeS2eXzEqtWRUn3AgJrr8VvpgwkQHY";

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Mock product for testing
const testProduct = {
  name: "Test Product",
  description: "A test product for API testing",
  price: 19.99,
  original_price: 29.99,
  category: "shirts",
  images: ["https://placehold.co/600x400?text=Test+Product"],
  sizes: ["S", "M", "L"],
  colors: ["Black", "White"],
  in_stock: true,
  stock_count: 50,
  rating: 0,
  review_count: 0,
  tags: ["test", "api"]
};

// Test functions
async function testCreateProduct() {
  console.log("\n=== Testing Create Product ===");
  try {
    const { data, error } = await supabase
      .from("products")
      .insert(testProduct)
      .select()
      .single();
    
    if (error) {
      console.error("❌ Create product failed:", error);
      return null;
    }
    
    console.log("✅ Product created successfully:", data.id);
    return data;
  } catch (error) {
    console.error("❌ Exception in create product:", error);
    return null;
  }
}

async function testGetAllProducts() {
  console.log("\n=== Testing Get All Products ===");
  try {
    const { data, error } = await supabase.from("products").select("*");
    
    if (error) {
      console.error("❌ Get all products failed:", error);
      return;
    }
    
    console.log(`✅ Retrieved ${data.length} products`);
    console.log("First product:", data[0].name);
  } catch (error) {
    console.error("❌ Exception in get all products:", error);
  }
}

async function testGetProductById(id) {
  console.log(`\n=== Testing Get Product By ID (${id}) ===`);
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single();
    
    if (error) {
      console.error("❌ Get product by ID failed:", error);
      return;
    }
    
    console.log("✅ Product retrieved successfully:", data.name);
  } catch (error) {
    console.error("❌ Exception in get product by ID:", error);
  }
}

async function testUpdateProduct(id) {
  console.log(`\n=== Testing Update Product (${id}) ===`);
  try {
    const updateData = {
      description: "Updated description for testing",
      price: 24.99,
      updated_at: new Date().toISOString()
    };
    
    const { data, error } = await supabase
      .from("products")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();
    
    if (error) {
      console.error("❌ Update product failed:", error);
      return;
    }
    
    console.log("✅ Product updated successfully:", data.description);
  } catch (error) {
    console.error("❌ Exception in update product:", error);
  }
}

async function testUpdateProductImage(id) {
  console.log(`\n=== Testing Update Product Image (${id}) ===`);
  try {
    // First get the current product to access its images array
    const { data: product, error: fetchError } = await supabase
      .from("products")
      .select("images")
      .eq("id", id)
      .single();
    
    if (fetchError) {
      console.error(`❌ Error fetching product:`, fetchError);
      return;
    }
    
    // Create a new images array with the new image added
    const newImageUrl = "https://placehold.co/600x400?text=New+Test+Image";
    const updatedImages = product.images ? [...product.images, newImageUrl] : [newImageUrl];
    
    // Update the product with the new images array
    const { error: updateError } = await supabase
      .from("products")
      .update({ images: updatedImages })
      .eq("id", id);
    
    if (updateError) {
      console.error(`❌ Error updating product image:`, updateError);
      return;
    }
    
    console.log("✅ Product image updated successfully");
    console.log("New image URL:", newImageUrl);
  } catch (error) {
    console.error("❌ Exception in update product image:", error);
  }
}

async function testDeleteProduct(id) {
  console.log(`\n=== Testing Delete Product (${id}) ===`);
  try {
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);
    
    if (error) {
      console.error("❌ Delete product failed:", error);
      return;
    }
    
    console.log("✅ Product deleted successfully");
  } catch (error) {
    console.error("❌ Exception in delete product:", error);
  }
}

async function testNetworkConnectivity() {
  console.log("\n=== Testing Network Connectivity ===");
  try {
    const response = await fetch(supabaseUrl);
    console.log(`✅ Connection to Supabase URL successful: ${response.status}`);
  } catch (error) {
    console.error(`❌ Connection to Supabase URL failed: ${error.message}`);
  }
}

// Run all tests
async function runTests() {
  console.log("🧪 Starting API Tests");
  
  // Test network connectivity first
  await testNetworkConnectivity();
  
  // Test CRUD operations
  const createdProduct = await testCreateProduct();
  await testGetAllProducts();
  
  if (createdProduct) {
    const productId = createdProduct.id;
    await testGetProductById(productId);
    await testUpdateProduct(productId);
    await testUpdateProductImage(productId);
    await testDeleteProduct(productId);
  } else {
    console.log("⚠️ Skipping product-specific tests due to creation failure");
  }
  
  console.log("\n🏁 API Tests Completed");
}

runTests(); 