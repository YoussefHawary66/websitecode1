import { supabase } from "./supabase"
import type { Product, Review, Order } from "./types"

// Configuration
const MOCK_ENABLED = false
const FORCE_MOCK = false; // Set to false to use real data when available
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes cache
const MAX_RETRIES = 3; // Maximum number of retries for API calls

// In-memory cache
const cache = new Map<string, { data: any, timestamp: number }>();

// Helper function for retrying API calls
async function withRetry<T>(fn: () => Promise<T>, retries = MAX_RETRIES): Promise<T> {
  let lastError: any;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      if (i < retries - 1) {
        console.log(`Attempt ${i + 1} failed for ${fn.toString()}. Retrying...`);
        // Log more detailed error information
        if (error.cause) {
          console.error("Underlying error cause:", error.cause);
        }
        await new Promise(res => setTimeout(res, 1000 * (i + 1))); // Exponential backoff
      }
    }
  }
  console.error(`All ${retries} attempts failed for ${fn.toString()}.`, lastError);
  throw lastError;
}

// Helper function for caching
function getFromCache<T>(key: string): T | null {
  const cached = cache.get(key);
  if (cached && (Date.now() - cached.timestamp < CACHE_DURATION)) {
    console.log(`CACHE HIT for key: ${key}`);
    return cached.data as T;
  }
  if (cached) {
    console.log(`CACHE STALE for key: ${key}`);
    cache.delete(key);
  } else {
    console.log(`CACHE MISS for key: ${key}`);
  }
  return null;
}

function setToCache<T>(key: string, data: T) {
  console.log(`CACHE SET for key: ${key}`);
  cache.set(key, { data, timestamp: Date.now() });
}

// Mock data to use when Supabase connection fails or in dev mode
const mockProducts: Product[] = [
  {
    id: "e1d841e7-7bcd-4ebe-95f6-5fccf0ea0501",
    name: "LOKI Baggy Sweatpants - black",
    description: "Another sweatpants variant",
    price: 44.99,
    original_price: 54.99,
    category: "sweatpants",
    images: ["https://placehold.co/600x400?text=Sport+Sweatpants"],
    sizes: ["S", "M", "L", "XL"],
    colors: ["Black", "Blue", "Red"],
    in_stock: true,
    stock_count: 50,
    rating: 4.4,
    review_count: 22,
    tags: ["sports", "lightweight"],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

// Helper function to check if we should use mock data
function shouldUseMockData(): boolean {
  return MOCK_ENABLED || FORCE_MOCK;
}

// Helper function to get product from local storage
function getProductFromLocalStorage(id: string): Product | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const localProducts = JSON.parse(localStorage.getItem('localProducts') || '[]');
    return localProducts.find((p: Product) => p.id === id) || null;
  } catch (e) {
    console.error("Error reading from localStorage:", e);
    return null;
  }
}

// Helper function to get all products from local storage
function getAllProductsFromLocalStorage(): Product[] {
  if (typeof window === 'undefined') return [];
  
  try {
    return JSON.parse(localStorage.getItem('localProducts') || '[]');
  } catch (e) {
    console.error("Error reading from localStorage:", e);
    return [];
  }
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const cacheKey = "featured-products";
  const cachedData = getFromCache<Product[]>(cacheKey);
  if (cachedData) return cachedData;

  if (shouldUseMockData()) {
    console.log("DEV MODE: Returning mock featured products.");
    return mockProducts.slice(0, 4);
  }

  try {
    const data = await withRetry(async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .limit(4)
      if (error) throw error;
      return data;
    });

    setToCache(cacheKey, data as Product[]);
    return data as Product[]
  } catch (error) {
    console.error("Exception fetching featured products:", error)
    // Return mock products on any exception
    return mockProducts;
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  const cacheKey = `product-${id}`;
  const cachedData = getFromCache<Product>(cacheKey);
  if (cachedData) return cachedData;

  // Try to get from local storage first for offline support
  const localProduct = getProductFromLocalStorage(id);
  
  if (shouldUseMockData()) {
    console.log(`DEV MODE: Returning mock product for id: ${id}`);
    const mockProduct = mockProducts.find(p => p.id === id);
    return mockProduct || localProduct || null;
  }

  try {
    const data = await withRetry(async () => {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single()
      if (error) throw error;
      return data;
    });

    setToCache(cacheKey, data as Product);
    return data as Product
  } catch (error) {
    console.error(`Exception fetching product with id ${id}:`, error)
    // Return local product if available, otherwise mock product if ID matches
    return localProduct || mockProducts.find(p => p.id === id) || null;
  }
}

export async function getReviewsByProductId(productId: string): Promise<Review[]> {
  const cacheKey = `reviews-${productId}`;
  const cachedData = getFromCache<Review[]>(cacheKey);
  if (cachedData) return cachedData;

  if (shouldUseMockData()) {
    console.log(`DEV MODE: Returning empty reviews for product: ${productId}`);
    return [];
  }

  try {
    const data = await withRetry(async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*, users (name)")
        .eq("product_id", productId)
      if (error) throw error;
      return data;
    });

    // The user name is nested in the users table, so we need to flatten it
    const reviews = data.map((review: any) => ({
      ...review,
      userName: review.users.name,
    })) as Review[]

    setToCache(cacheKey, reviews);
    return reviews;
  } catch (error) {
    console.error(`Exception fetching reviews for product with id ${productId}:`, error)
    return []
  }
}

export async function getAllProducts(): Promise<Product[]> {
  const cacheKey = "all-products";
  const cachedData = getFromCache<Product[]>(cacheKey);
  if (cachedData) return cachedData;

  // Try to get from local storage first for offline support
  const localProducts = getAllProductsFromLocalStorage();
  
  if (shouldUseMockData()) {
    console.log("DEV MODE: Returning all mock products.");
    
    // Merge local products with mock products, prioritizing local versions
    if (localProducts.length > 0) {
      const mergedProducts = [...mockProducts];
      
      localProducts.forEach(localProduct => {
        const index = mergedProducts.findIndex(p => p.id === localProduct.id);
        if (index >= 0) {
          mergedProducts[index] = localProduct;
        } else {
          mergedProducts.push(localProduct);
        }
      });
      
      return mergedProducts;
    }
    
    return mockProducts;
  }

  try {
    const data = await withRetry(async () => {
      const { data, error } = await supabase.from("products").select("*")
      if (error) throw error;
      return data;
    });

    if (!data) {
      console.error("Error fetching all products: data is null")
      // Return mock products when connection fails
      return mockProducts
    }
    
    setToCache(cacheKey, data as Product[]);
    return data as Product[]
  } catch (error) {
    console.error("Exception fetching all products:", error)
    
    // Merge local products with mock products if available
    if (localProducts.length > 0) {
      const mergedProducts = [...mockProducts];
      
      localProducts.forEach(localProduct => {
        const index = mergedProducts.findIndex(p => p.id === localProduct.id);
        if (index >= 0) {
          mergedProducts[index] = localProduct;
        } else {
          mergedProducts.push(localProduct);
        }
      });
      
      return mergedProducts;
    }
    
    // Return mock products on any exception
    return mockProducts
  }
}

export async function updateProductImage(productId: string, imageUrl: string): Promise<boolean> {
  // Invalidate relevant caches
  cache.delete(`product-${productId}`);
  cache.delete("all-products");
  cache.delete("featured-products");

  if (shouldUseMockData()) {
    console.log(`DEV MODE: Mock updating image for product ${productId}`);
    
    // Update the mock product in localStorage for offline support
    if (typeof window !== 'undefined') {
      try {
        const localProducts = JSON.parse(localStorage.getItem('localProducts') || '[]');
        const productIndex = localProducts.findIndex((p: Product) => p.id === productId);
        
        if (productIndex >= 0) {
          const updatedImages = localProducts[productIndex].images ? 
            [...localProducts[productIndex].images, imageUrl] : 
            [imageUrl];
          
          localProducts[productIndex] = {
            ...localProducts[productIndex],
            images: updatedImages,
            updated_at: new Date().toISOString()
          };
        } else {
          // Find in mock products
          const mockProduct = mockProducts.find(p => p.id === productId);
          if (mockProduct) {
            const updatedProduct = { 
              ...mockProduct, 
              images: [...mockProduct.images, imageUrl],
              updated_at: new Date().toISOString()
            };
            localProducts.push(updatedProduct);
          }
        }
        
        localStorage.setItem('localProducts', JSON.stringify(localProducts));
      } catch (e) {
        console.error("Error updating local storage:", e);
      }
    }
    
    return true;
  }

  try {
    const result = await withRetry(async () => {
      // First get the current product to access its images array
      const { data: product, error: fetchError } = await supabase
        .from("products")
        .select("images")
        .eq("id", productId)
        .single()
      
      if (fetchError) throw fetchError;
      
      // Create a new images array with the new image added
      const updatedImages = product.images ? [...product.images, imageUrl] : [imageUrl]
      
      // Update the product with the new images array
      const { error: updateError } = await supabase
        .from("products")
        .update({ images: updatedImages })
        .eq("id", productId)
      
      if (updateError) throw updateError;
      
      return true;
    });
    return result;
  } catch (error) {
    console.error(`Exception updating product with id ${productId}:`, error)
    
    // Try to update locally if any exception occurs
    if (typeof window !== 'undefined') {
      try {
        const localProducts = JSON.parse(localStorage.getItem('localProducts') || '[]');
        const productIndex = localProducts.findIndex((p: Product) => p.id === productId);
        
        if (productIndex >= 0) {
          const updatedImages = localProducts[productIndex].images ? 
            [...localProducts[productIndex].images, imageUrl] : 
            [imageUrl];
          
          localProducts[productIndex] = {
            ...localProducts[productIndex],
            images: updatedImages,
            updated_at: new Date().toISOString()
          };
          
          localStorage.setItem('localProducts', JSON.stringify(localProducts));
          return true;
        } else {
          // This block is for when the product is not in local storage
          // We can't assume we have the full product object here
          // We could fetch it, but that might fail too.
          // For now, we will just log an error.
          console.error("Product not found in local storage for offline update.");
        }
      } catch (e) {
        console.error("Error updating local storage:", e);
      }
    }
    
    return false;
  }
}

// New function to create a product
export async function createProduct(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product | null> {
  // Invalidate relevant caches
  cache.delete("all-products");
  cache.delete("featured-products");

  if (shouldUseMockData()) {
    console.log(`DEV MODE: Mock creating new product`);
    
    const newProduct: Product = {
      ...product,
      id: `mock-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    // Store in localStorage for offline support
    if (typeof window !== 'undefined') {
      try {
        const localProducts = JSON.parse(localStorage.getItem('localProducts') || '[]');
        localProducts.push(newProduct);
        localStorage.setItem('localProducts', JSON.stringify(localProducts));
      } catch (e) {
        console.error("Error updating local storage:", e);
      }
    }
    
    return newProduct;
  }
  
  try {
    const data = await withRetry(async () => {
      const { data, error } = await supabase
        .from("products")
        .insert({
          ...product,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    });

    return data as Product;
  } catch (error) {
    console.error("Exception creating product:", error);
    
    // Create locally if any exception occurs
    if (typeof window !== 'undefined') {
      const newProduct: Product = {
        ...product,
        id: `offline-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      try {
        const localProducts = JSON.parse(localStorage.getItem('localProducts') || '[]');
        localProducts.push(newProduct);
        localStorage.setItem('localProducts', JSON.stringify(localProducts));
        return newProduct;
      } catch (e) {
        console.error("Error updating local storage:", e);
      }
    }
    
    return null;
  }
}

// New function to update a product
export async function updateProduct(id: string, updates: Partial<Product>): Promise<boolean> {
  // Invalidate relevant caches
  cache.delete(`product-${id}`);
  cache.delete("all-products");
  cache.delete("featured-products");

  if (shouldUseMockData()) {
    console.log(`DEV MODE: Mock updating product ${id}`);
    
    // Update mock product in localStorage
    if (typeof window !== 'undefined') {
      try {
        const localProducts = JSON.parse(localStorage.getItem('localProducts') || '[]');
        const productIndex = localProducts.findIndex((p: Product) => p.id === id);
        
        if (productIndex >= 0) {
          const updatedProduct = {
            ...localProducts[productIndex],
            ...updates,
            updated_at: new Date().toISOString()
          };
          localProducts[productIndex] = updatedProduct;
          localStorage.setItem('localProducts', JSON.stringify(localProducts));
        } else {
          // Find in mock products
          const mockProduct = mockProducts.find(p => p.id === id);
          if (mockProduct) {
            const updatedProduct = {
              ...mockProduct,
              ...updates,
              updated_at: new Date().toISOString()
            };
            localProducts.push(updatedProduct);
            localStorage.setItem('localProducts', JSON.stringify(localProducts));
          }
        }
      } catch (e) {
        console.error("Error updating local storage:", e);
      }
    }
    
    return true;
  }
  
  try {
    const result = await withRetry(async () => {
      const { error } = await supabase
        .from("products")
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq("id", id);
      if (error) throw error;
      return true;
    });

    return result;
  } catch (error) {
    console.error(`Exception updating product with id ${id}:`, error);
    
    // Update locally if any exception occurs
    if (typeof window !== 'undefined') {
      try {
        const localProducts = JSON.parse(localStorage.getItem('localProducts') || '[]');
        const productIndex = localProducts.findIndex((p: Product) => p.id === id);
        
        if (productIndex >= 0) {
          const updatedProduct = {
            ...localProducts[productIndex],
            ...updates,
            updated_at: new Date().toISOString()
          };
          localProducts[productIndex] = updatedProduct;
          localStorage.setItem('localProducts', JSON.stringify(localProducts));
        } else {
          // This block is for when the product is not in local storage
          // We can't assume we have the full product object here
          // We could fetch it, but that might fail too.
          // For now, we will just log an error.
          console.error("Product not found in local storage for offline update.");
        }
      } catch (e) {
        console.error("Error updating local storage:", e);
      }
    }
    
    return false;
  }
}

// New function to delete a product
export async function deleteProduct(id: string): Promise<boolean> {
  // Invalidate relevant caches
  cache.delete(`product-${id}`);
  cache.delete("all-products");
  cache.delete("featured-products");

  if (shouldUseMockData()) {
    console.log(`DEV MODE: Mock deleting product ${id}`);
    
    // Remove from localStorage
    if (typeof window !== 'undefined') {
      try {
        const localProducts = JSON.parse(localStorage.getItem('localProducts') || '[]');
        const filteredProducts = localProducts.filter((p: Product) => p.id !== id);
        localStorage.setItem('localProducts', JSON.stringify(filteredProducts));
      } catch (e) {
        console.error("Error updating local storage:", e);
      }
    }
    
    return true;
  }
  
  try {
    const result = await withRetry(async () => {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", id);
      if (error) throw error;
      return true;
    });
    return result;
  } catch (error) {
    console.error(`Exception deleting product with id ${id}:`, error);
    
    // Mark as deleted locally if any exception occurs
    if (typeof window !== 'undefined') {
      try {
        const localProducts = JSON.parse(localStorage.getItem('localProducts') || '[]');
        const filteredProducts = localProducts.filter((p: Product) => p.id !== id);
        localStorage.setItem('localProducts', JSON.stringify(filteredProducts));
        
        // Store deletion request for later sync
        const deletionRequests = JSON.parse(localStorage.getItem('deletionRequests') || '[]');
        if (!deletionRequests.includes(id)) {
          deletionRequests.push(id);
          localStorage.setItem('deletionRequests', JSON.stringify(deletionRequests));
        }
      } catch (e) {
        console.error("Error updating local storage:", e);
      }
    }
    
    return false;
  }
}

// New function to sync local changes with the server
export async function syncLocalChanges(): Promise<boolean> {
  // Invalidate all caches after sync
  cache.clear();

  if (typeof window === 'undefined') return false;
  
  try {
    const localProducts = JSON.parse(localStorage.getItem('localProducts') || '[]');
    const deletionRequests = JSON.parse(localStorage.getItem('deletionRequests') || '[]');
    
    if (localProducts.length === 0 && deletionRequests.length === 0) {
      return true; // Nothing to sync
    }
    
    // Process deletion requests first
    for (const id of deletionRequests) {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", id);
      
      if (!error) {
        // Remove from deletion requests if successful
        const updatedRequests = deletionRequests.filter((reqId: string) => reqId !== id);
        localStorage.setItem('deletionRequests', JSON.stringify(updatedRequests));
      }
    }
    
    // Process local product changes
    for (const product of localProducts) {
      // Skip products with mock IDs for now (would need to create new ones)
      if (product.id.startsWith('mock-') || product.id.startsWith('offline-')) {
        continue;
      }
      
      const { error } = await supabase
        .from("products")
        .upsert(product)
        .eq("id", product.id);
      
      if (!error) {
        // Remove from local storage if successful
        const updatedProducts = localProducts.filter((p: Product) => p.id !== product.id);
        localStorage.setItem('localProducts', JSON.stringify(updatedProducts));
      }
    }
    
    return true;
  } catch (error) {
    console.error("Error syncing local changes:", error);
    return false;
  }
}

export async function createOrder(order: Omit<Order, 'id' | 'createdAt'>): Promise<Order | null> {
  // First try to save to Supabase
  try {
    const newOrder = {
      ...order,
      createdAt: new Date().toISOString(),
    };

    console.log("Attempting to create order with data:", JSON.stringify(newOrder, null, 2));

    const { data, error } = await supabase
      .from("orders")
      .insert([newOrder])
      .select()
      .single();

    if (error) {
      console.error("Supabase returned an error during insert:", JSON.stringify(error, null, 2));
      throw error;
    }

    // Send email notification
    await sendOrderNotification(data as Order);

    return data as Order;
  } catch (error) {
    console.error("--- Exception caught in createOrder ---");
    console.error("Full error object:", error);
    console.error("Error stringified:", JSON.stringify(error, null, 2));
    
    // Store order in localStorage for offline support
    try {
      if (typeof window !== 'undefined') {
        const offlineOrders = JSON.parse(localStorage.getItem('offlineOrders') || '[]');
        const offlineOrder = {
          ...order,
          id: `offline-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        offlineOrders.push(offlineOrder);
        localStorage.setItem('offlineOrders', JSON.stringify(offlineOrders));
        return offlineOrder as Order;
      }
    } catch (e) {
      console.error("Error saving order to localStorage:", e);
    }
    
    return null;
  }
}

export async function getAllOrders(): Promise<Order[]> {
  const cacheKey = "all-orders";
  const cachedData = getFromCache<Order[]>(cacheKey);
  if (cachedData) return cachedData;

  try {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    // Get offline orders as well
    let offlineOrders: Order[] = [];
    if (typeof window !== 'undefined') {
      try {
        offlineOrders = JSON.parse(localStorage.getItem('offlineOrders') || '[]');
      } catch (e) {
        console.error("Error reading offline orders from localStorage:", e);
      }
    }

    const allOrders = [...(data as Order[]), ...offlineOrders];
    setToCache(cacheKey, allOrders);
    return allOrders;
  } catch (error) {
    console.error("Exception fetching orders. Supabase error:", JSON.stringify(error, null, 2));
    
    // Return offline orders if available
    if (typeof window !== 'undefined') {
      try {
        return JSON.parse(localStorage.getItem('offlineOrders') || '[]');
      } catch (e) {
        console.error("Error reading offline orders from localStorage:", e);
      }
    }
    
    return [];
  }
}

export async function updateOrderStatus(orderId: string, status: Order['status']): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId);

    if (error) throw error;
    
    // Clear cache
    cache.delete("all-orders");
    return true;
  } catch (error) {
    console.error(`Exception updating order status for order ${orderId}:`, error);
    return false;
  }
}

async function sendOrderNotification(order: Order): Promise<void> {
  const adminEmail = "youssefmohamed.ym448@gmail.com";
  
  try {
    // Determine the base URL for the API call
    const baseURL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const apiURL = `${baseURL}/api/send-email`;
    console.log(`Using API URL: ${apiURL}`);

    // Format the order items for plain text email
    const itemsListText = order.items.map(item => 
      `- ${item.name}\n  Size: ${item.size || 'N/A'}\n  Color: ${item.color || 'N/A'}\n  Quantity: ${item.quantity}\n  Price: EGP${item.price.toFixed(2)}\n  Subtotal: EGP${(item.price * item.quantity).toFixed(2)}`
    ).join('\n\n');
    
    // Format the order items for HTML email
    const itemsListHtml = order.items.map(item => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">
          <strong>${item.name}</strong><br>
          Size: ${item.size || 'N/A'}<br>
          Color: ${item.color || 'N/A'}
        </td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">EGP${item.price.toFixed(2)}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">EGP${(item.price * item.quantity).toFixed(2)}</td>
      </tr>
    `).join('');
    
    // Calculate shipping cost and display appropriately
    const shippingCost = order.total >= 999 ? 'Free' : 'EGP80.00';
    
    // Format payment method to be more readable
    const paymentMethod = order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Credit Card';
    
    // Create a unique order number for better customer reference
    const orderNumber = `LOKI-${Math.floor(Math.random() * 900000) + 100000}`;
    
    // Send email to admin
    const adminEmailData = {
      to: adminEmail,
      subject: `New Order #${orderNumber}`,
      text: `
NEW ORDER RECEIVED

Order Number: ${orderNumber}
Order ID: ${order.id}
Date: ${new Date(order.createdAt).toLocaleString()}
Status: ${order.status.toUpperCase()}
Total: EGP${order.total.toFixed(2)}
Payment Method: ${paymentMethod}

----- ITEMS -----
${itemsListText}

----- CUSTOMER DETAILS -----
Name: ${order.customerName}
Email: ${order.customerEmail}

----- SHIPPING INFORMATION -----
Address: ${order.shippingAddress}
City: ${order.city}
State: ${order.state}
Zip Code: ${order.zipCode}
Shipping Cost: ${shippingCost}

----- ADDITIONAL INFORMATION -----
Notes: ${order.notes || 'None'}

This order requires processing. Please update the status in the admin panel when processed.
      `,
      html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; }
    .header { background-color: #1a1a2e; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .section { margin-bottom: 20px; }
    .section-title { background-color: #f0f0f0; padding: 10px; font-weight: bold; }
    table { width: 100%; border-collapse: collapse; }
    th { background-color: #f0f0f0; text-align: left; padding: 10px; }
    .footer { background-color: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>NEW ORDER RECEIVED</h2>
    </div>
    
    <div class="content">
      <div class="section">
        <h3>Order Information</h3>
        <p>
          <strong>Order Number:</strong> ${orderNumber}<br>
          <strong>Order ID:</strong> ${order.id}<br>
          <strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}<br>
          <strong>Status:</strong> ${order.status.toUpperCase()}<br>
          <strong>Total:</strong> EGP${order.total.toFixed(2)}<br>
          <strong>Payment Method:</strong> ${paymentMethod}
        </p>
      </div>
      
      <div class="section">
        <div class="section-title">ITEMS</div>
        <table>
          <tr>
            <th>Product</th>
            <th style="text-align: center;">Qty</th>
            <th style="text-align: right;">Price</th>
            <th style="text-align: right;">Subtotal</th>
          </tr>
          ${itemsListHtml}
        </table>
      </div>
      
      <div class="section">
        <div class="section-title">CUSTOMER DETAILS</div>
        <p>
          <strong>Name:</strong> ${order.customerName}<br>
          <strong>Email:</strong> ${order.customerEmail}<br>
        </p>
      </div>
      
      <div class="section">
        <div class="section-title">SHIPPING INFORMATION</div>
        <p>
          <strong>Address:</strong> ${order.shippingAddress}<br>
          <strong>City:</strong> ${order.city}<br>
          <strong>State:</strong> ${order.state}<br>
          <strong>Zip Code:</strong> ${order.zipCode}<br>
          <strong>Shipping Cost:</strong> ${shippingCost}
        </p>
      </div>
      
      <div class="section">
        <div class="section-title">ADDITIONAL INFORMATION</div>
        <p><strong>Notes:</strong> ${order.notes || 'None'}</p>
      </div>
      
      <div class="section" style="background-color: #ffffcc; padding: 10px; border-left: 4px solid #ffcc00;">
        <p><strong>Action Required:</strong> This order requires processing. Please update the status in the admin panel when processed.</p>
      </div>
    </div>
    
    <div class="footer">
      LOKI Store Admin Dashboard
    </div>
  </div>
</body>
</html>
      `
    };

    // Send admin notification
    console.log("Sending admin notification...");
    const adminResponse = await fetch(apiURL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(adminEmailData),
    });

    if (!adminResponse.ok) {
      const errorBody = await adminResponse.text();
      console.error(`Admin email response not OK: ${adminResponse.status} ${adminResponse.statusText}`, errorBody);
      throw new Error(`Failed to send admin email: ${adminResponse.statusText} - ${errorBody}`);
    }
    console.log("Admin notification sent successfully.");
    
    // Also send confirmation email to customer
    if (order.customerEmail) {
      const customerEmailData = {
        to: order.customerEmail,
        subject: `Your LOKI Store Order #${orderNumber} Confirmation`,
        text: `
Dear ${order.customerName},

Thank you for your order with LOKI Store!

Your order #${orderNumber} has been received and is being processed.

----- ORDER SUMMARY -----
Order Number: ${orderNumber}
Date: ${new Date(order.createdAt).toLocaleString()}
Status: ${order.status.toUpperCase()}
Total: EGP${order.total.toFixed(2)}
Payment Method: ${paymentMethod}

----- ITEMS ORDERED -----
${itemsListText}

----- SHIPPING INFORMATION -----
Address: ${order.shippingAddress}
City: ${order.city}
State: ${order.state}
Zip Code: ${order.zipCode}
Shipping Cost: ${shippingCost}

----- DELIVERY TIMELINE -----
Processing: 1-2 business days
Shipping: 3-5 business days

${order.paymentMethod === 'cod' ? 'IMPORTANT: Please have the exact amount ready for the delivery person. We don\'t accept returns for cash on delivery orders.' : ''}

If you have any questions about your order, please contact our customer service team.

Thank you for shopping with LOKI Store!

Best regards,
The LOKI Store Team
        `,
        html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; }
    .header { background-color: #1a1a2e; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; }
    .section { margin-bottom: 20px; }
    .section-title { background-color: #f0f0f0; padding: 10px; font-weight: bold; }
    table { width: 100%; border-collapse: collapse; }
    th { background-color: #f0f0f0; text-align: left; padding: 10px; }
    .footer { background-color: #f0f0f0; padding: 15px; text-align: center; font-size: 12px; }
    .timeline { display: flex; justify-content: space-between; margin: 20px 0; }
    .timeline-item { text-align: center; flex: 1; }
    .timeline-icon { background-color: #1a1a2e; color: white; width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 10px; }
    .important-notice { background-color: #ffffcc; padding: 10px; border-left: 4px solid #ffcc00; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Order Confirmation</h2>
      <p>Thank you for your purchase!</p>
    </div>
    
    <div class="content">
      <p>Dear ${order.customerName},</p>
      
      <p>Thank you for your order with LOKI Store! Your order <strong>#${orderNumber}</strong> has been received and is being processed.</p>
      
      <div class="section">
        <div class="section-title">ORDER SUMMARY</div>
        <p>
          <strong>Order Number:</strong> ${orderNumber}<br>
          <strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}<br>
          <strong>Status:</strong> ${order.status.toUpperCase()}<br>
          <strong>Total:</strong> EGP${order.total.toFixed(2)}<br>
          <strong>Payment Method:</strong> ${paymentMethod}
        </p>
      </div>
      
      <div class="section">
        <div class="section-title">ITEMS ORDERED</div>
        <table>
          <tr>
            <th>Product</th>
            <th style="text-align: center;">Qty</th>
            <th style="text-align: right;">Price</th>
            <th style="text-align: right;">Subtotal</th>
          </tr>
          ${itemsListHtml}
        </table>
      </div>
      
      <div class="section">
        <div class="section-title">SHIPPING INFORMATION</div>
        <p>
          <strong>Address:</strong> ${order.shippingAddress}<br>
          <strong>City:</strong> ${order.city}<br>
          <strong>State:</strong> ${order.state}<br>
          <strong>Zip Code:</strong> ${order.zipCode}<br>
          <strong>Shipping Cost:</strong> ${shippingCost}
        </p>
      </div>
      
      <div class="section">
        <div class="section-title">DELIVERY TIMELINE</div>
        <div class="timeline">
          <div class="timeline-item">
            <div class="timeline-icon">1</div>
            <p><strong>Processing</strong><br>1-2 business days</p>
          </div>
          <div class="timeline-item">
            <div class="timeline-icon">2</div>
            <p><strong>Shipping</strong><br>3-5 business days</p>
          </div>
        </div>
      </div>
      
      ${order.paymentMethod === 'cod' ? `
      <div class="section">
        <div class="important-notice">
          <p><strong>IMPORTANT:</strong> Please have the exact amount ready for the delivery person. We don't accept returns for cash on delivery orders.</p>
        </div>
      </div>
      ` : ''}
      
      <p>If you have any questions about your order, please contact our customer service team.</p>
      
      <p>Thank you for shopping with LOKI Store!</p>
      
      <p>Best regards,<br>The LOKI Store Team</p>
    </div>
    
    <div class="footer">
      &copy; ${new Date().getFullYear()} LOKI Store. All rights reserved.
    </div>
  </div>
</body>
</html>
        `
      };

      console.log("Sending customer confirmation email...");
      const customerResponse = await fetch(apiURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(customerEmailData),
      });

      if (!customerResponse.ok) {
        const errorBody = await customerResponse.text();
        console.error(`Customer email response not OK: ${customerResponse.status} ${customerResponse.statusText}`, errorBody);
        throw new Error(`Failed to send customer email: ${customerResponse.statusText} - ${errorBody}`);
      }
      console.log("Customer confirmation email sent successfully.");
    }
    
    console.log("Order notification emails sent successfully");
  } catch (error) {
    console.error("--- Exception caught in sendOrderNotification ---");
    console.error("Failed to send order notification email:", error);
    // Don't throw error here, as we don't want to fail the order creation
  }
}
