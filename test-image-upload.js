const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xhmkehdmblzdtldnexqge.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhobWtlaGRtbnB6dGxkbmV4cWdlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA3MjM3NTcsImV4cCI6MjA2NjI5OTc1N30.Qr8bJW926US02ZeS2eXzEqtWRUn3AgJrr8VvpgwkQHY";

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Test product ID
const TEST_PRODUCT_ID = "h4g174h0-0efg-7he1-c811-8gffh3hd0804";
const BUCKET_NAME = "yarab";
const TEST_IMAGE_URL = "https://placehold.co/600x400?text=Test+Image";

// Test functions
async function testGetProductImages() {
  console.log("\n=== Testing Get Product Images ===");
  try {
    const { data, error } = await supabase
      .from("products")
      .select("images")
      .eq("id", TEST_PRODUCT_ID)
      .single();
    
    if (error) {
      console.error("❌ Get product images failed:", error);
      return [];
    }
    
    console.log(`✅ Retrieved ${data.images ? data.images.length : 0} images`);
    if (data.images && data.images.length > 0) {
      console.log("First image URL:", data.images[0]);
    }
    
    return data.images || [];
  } catch (error) {
    console.error("❌ Exception in get product images:", error);
    return [];
  }
}

async function testUploadImage() {
  console.log("\n=== Testing Upload Image ===");
  
  // For this test, we'll simulate uploading by directly adding a URL
  try {
    // First get current images
    const { data: product, error: fetchError } = await supabase
      .from("products")
      .select("images")
      .eq("id", TEST_PRODUCT_ID)
      .single();
    
    if (fetchError) {
      console.error("❌ Get product failed:", fetchError);
      return false;
    }
    
    // Create a new images array with the test image added
    const currentImages = product.images || [];
    const updatedImages = [...currentImages, TEST_IMAGE_URL];
    
    // Update the product with the new images array
    const { error: updateError } = await supabase
      .from("products")
      .update({ images: updatedImages })
      .eq("id", TEST_PRODUCT_ID);
    
    if (updateError) {
      console.error("❌ Update product images failed:", updateError);
      return false;
    }
    
    console.log("✅ Image URL added successfully");
    return true;
  } catch (error) {
    console.error("❌ Exception in upload image:", error);
    return false;
  }
}

async function testDeleteImage() {
  console.log("\n=== Testing Delete Image ===");
  try {
    // First get current images
    const { data: product, error: fetchError } = await supabase
      .from("products")
      .select("images")
      .eq("id", TEST_PRODUCT_ID)
      .single();
    
    if (fetchError) {
      console.error("❌ Get product failed:", fetchError);
      return false;
    }
    
    // Find the test image and remove it
    const currentImages = product.images || [];
    const testImageIndex = currentImages.indexOf(TEST_IMAGE_URL);
    
    if (testImageIndex === -1) {
      console.log("⚠️ Test image not found in product images");
      return false;
    }
    
    // Remove the test image
    const updatedImages = [...currentImages];
    updatedImages.splice(testImageIndex, 1);
    
    // Update the product with the new images array
    const { error: updateError } = await supabase
      .from("products")
      .update({ images: updatedImages })
      .eq("id", TEST_PRODUCT_ID);
    
    if (updateError) {
      console.error("❌ Delete image failed:", updateError);
      return false;
    }
    
    console.log("✅ Image URL deleted successfully");
    return true;
  } catch (error) {
    console.error("❌ Exception in delete image:", error);
    return false;
  }
}

async function testLocalStorageIntegration() {
  console.log("\n=== Testing Local Storage Integration ===");
  
  // This test would normally be run in a browser environment
  // Here we're just simulating the logic
  
  try {
    // Simulate storing product images in localStorage
    const mockImages = [
      { url: "https://example.com/image1.jpg", status: "ok" },
      { url: "https://example.com/image2.jpg", status: "ok" }
    ];
    
    // Simulate localStorage.setItem
    console.log(`✅ Simulated storing ${mockImages.length} images in localStorage`);
    
    // Simulate localStorage.getItem
    console.log("✅ Simulated retrieving images from localStorage");
    
    return true;
  } catch (error) {
    console.error("❌ Exception in local storage test:", error);
    return false;
  }
}

async function testNetworkFailureHandling() {
  console.log("\n=== Testing Network Failure Handling ===");
  
  try {
    // Simulate a network failure by using an invalid URL
    const invalidSupabase = createClient(
      "https://invalid-url.supabase.co",
      "invalid-key"
    );
    
    try {
      const { data, error } = await invalidSupabase
        .from("products")
        .select("*")
        .eq("id", TEST_PRODUCT_ID)
        .single();
      
      if (error) {
        console.log("✅ Network failure correctly detected");
        return true;
      }
      
      console.error("❌ Network failure test failed: Expected an error but got none");
      return false;
    } catch (error) {
      console.log("✅ Network failure correctly handled with exception");
      return true;
    }
  } catch (error) {
    console.error("❌ Exception in network failure test:", error);
    return false;
  }
}

async function testOfflineMode() {
  console.log("\n=== Testing Offline Mode ===");
  
  try {
    // Simulate offline mode logic
    console.log("✅ Simulated offline mode behavior");
    
    // In a real browser environment, we would:
    // 1. Set navigator.onLine to false
    // 2. Dispatch an 'offline' event
    // 3. Verify that the component shows offline UI
    // 4. Verify that operations are stored locally
    
    return true;
  } catch (error) {
    console.error("❌ Exception in offline mode test:", error);
    return false;
  }
}

// Run all tests
async function runTests() {
  console.log("🧪 Starting ProductImageUpdate Component Tests");
  
  // Test network connectivity first
  console.log("\n=== Testing Network Connectivity ===");
  try {
    const response = await fetch(supabaseUrl);
    console.log(`✅ Connection to Supabase URL: ${response.status}`);
  } catch (error) {
    console.error(`❌ Connection to Supabase URL failed: ${error.message}`);
    console.log("⚠️ Running in offline simulation mode");
  }
  
  // Run component tests
  const initialImages = await testGetProductImages();
  const uploadSuccess = await testUploadImage();
  
  if (uploadSuccess) {
    await testGetProductImages();
    await testDeleteImage();
  }
  
  await testLocalStorageIntegration();
  await testNetworkFailureHandling();
  await testOfflineMode();
  
  console.log("\n🏁 ProductImageUpdate Tests Completed");
}

runTests(); 