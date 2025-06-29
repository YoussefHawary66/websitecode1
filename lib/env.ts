import fs from 'fs';
import path from 'path';

// Load environment variables from .env.gmail if it exists
const envGmailPath = path.join(process.cwd(), '.env.gmail');

// Function to load environment variables from a file
function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) {
    console.warn(`Warning: Environment file ${filePath} not found`);
    return false;
  }

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    for (const line of lines) {
      if (line.trim() && !line.startsWith('#')) {
        const [key, value] = line.split('=');
        if (key && value) {
          process.env[key.trim()] = value.trim();
        }
      }
    }
    
    console.log(`Loaded environment variables from ${filePath}`);
    return true;
  } catch (error) {
    console.error(`Error loading environment file ${filePath}:`, error);
    return false;
  }
}

// Load environment variables
loadEnvFile(envGmailPath);

// Export environment variables for use in the application
export const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;

// Validate that required environment variables are set
export function validateEnvVars() {
  if (!GMAIL_APP_PASSWORD) {
    console.warn('Warning: GMAIL_APP_PASSWORD is not set. Email functionality may not work correctly.');
    return false;
  }
  return true;
} 