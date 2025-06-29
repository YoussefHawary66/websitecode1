// Simple script to check if environment variables are loaded
console.log('Checking environment variables...');

// Try to load from .env.gmail file
require('dotenv').config({ path: '.env.gmail' });

// Check if the variable exists
console.log('GMAIL_APP_PASSWORD exists:', process.env.GMAIL_APP_PASSWORD ? 'Yes' : 'No');

// Print the first few characters if it exists (for security)
if (process.env.GMAIL_APP_PASSWORD) {
  const password = process.env.GMAIL_APP_PASSWORD;
  console.log('First few characters:', password.substring(0, 3) + '*'.repeat(password.length - 3));
  console.log('Length:', password.length);
} else {
  console.log('No password found in environment variables');
}

// List all environment variables (without values for security)
console.log('\nAll environment variables:');
Object.keys(process.env).forEach(key => {
  console.log(`- ${key}: ${key.includes('PASSWORD') ? '[HIDDEN]' : '[VALUE]'}`);
}); 