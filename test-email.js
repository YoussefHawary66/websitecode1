// Test script for email functionality
console.log('Starting email test...');

// Load environment variables manually
const fs = require('fs');
const path = require('path');

// Read the .env.gmail file directly
const envPath = path.join(__dirname, '.env.gmail');
console.log('Loading environment from:', envPath);

if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  
  // Parse the file manually
  const lines = content.split('\n');
  for (const line of lines) {
    if (line.trim() && !line.startsWith('#')) {
      const [key, value] = line.split('=');
      if (key && value) {
        process.env[key.trim()] = value.trim();
        if (key.trim() === 'GMAIL_APP_PASSWORD') {
          console.log('✅ Found GMAIL_APP_PASSWORD in file');
        }
      }
    }
  }
}

const nodemailer = require('nodemailer');

async function testEmail() {
  console.log('Testing email functionality...');
  
  // Check if app password is set
  const appPassword = process.env.GMAIL_APP_PASSWORD;
  console.log('App password loaded:', appPassword ? 'Yes' : 'No');
  
  if (!appPassword) {
    console.error('❌ Error: GMAIL_APP_PASSWORD environment variable is not set');
    console.log('Please make sure you have created a .env.gmail file with your app password');
    return;
  }

  console.log('Creating email transporter...');
  
  // Create a transporter with Gmail
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'youssefmohamed.ym448@gmail.com',
      pass: appPassword,
    },
    debug: true // Enable debug output
  });

  // Verify transporter configuration
  try {
    console.log('Verifying SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection verified successfully');
  } catch (verifyError) {
    console.error('❌ SMTP verification failed:', verifyError);
    return;
  }

  // Send a test email
  try {
    console.log('Sending test email...');
    const info = await transporter.sendMail({
      from: 'LOKI Store <youssefmohamed.ym448@gmail.com>',
      to: 'youssefmohamed.ym448@gmail.com', // Sending to yourself for testing
      subject: 'Test Email from LOKI Store',
      text: 'This is a test email to verify that the email functionality is working correctly.',
    });
    
    console.log('✅ Email sent successfully!');
    console.log('Message ID:', info.messageId);
  } catch (error) {
    console.error('❌ Failed to send email:', error);
  }
}

// Run the test
testEmail()
  .then(() => console.log('Test completed'))
  .catch(error => {
    console.error('Unhandled error in test:', error);
  }); 