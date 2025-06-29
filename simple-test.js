console.log('Starting simple test');

// Load environment variables
const fs = require('fs');
const path = require('path');

// Read the .env.gmail file directly
const envPath = path.join(__dirname, '.env.gmail');
console.log('Checking file:', envPath);
console.log('File exists:', fs.existsSync(envPath));

if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  console.log('File content (first line):', content.split('\n')[0]);
  
  // Parse the file manually
  const lines = content.split('\n');
  for (const line of lines) {
    if (line.trim() && !line.startsWith('#')) {
      const [key, value] = line.split('=');
      if (key.trim() === 'GMAIL_APP_PASSWORD') {
        console.log('Found GMAIL_APP_PASSWORD in file');
        // Set it manually in the environment
        process.env.GMAIL_APP_PASSWORD = value.trim();
      }
    }
  }
}

console.log('GMAIL_APP_PASSWORD in env:', process.env.GMAIL_APP_PASSWORD ? 'Yes' : 'No');
console.log('Test complete'); 