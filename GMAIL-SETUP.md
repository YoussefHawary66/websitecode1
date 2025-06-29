# Gmail App Password Setup Instructions

To send emails from your application using Gmail, you need to create an App Password. This is a 16-character code that allows less secure applications to access your Gmail account without compromising your main password.

## Prerequisites
1. You must have 2-Step Verification enabled on your Google Account

## Steps to Create a Gmail App Password

1. **Go to your Google Account**
   - Visit [Google Account Settings](https://myaccount.google.com/)
   - Sign in with your Gmail account credentials

2. **Navigate to Security Settings**
   - Click on "Security" in the left navigation panel

3. **Access 2-Step Verification**
   - Scroll down to "Signing in to Google"
   - Click on "2-Step Verification"
   - You may need to sign in again to confirm your identity

4. **Create an App Password**
   - Scroll down to "App passwords" (near the bottom of the page)
   - Click on "App passwords"
   - Select "Mail" as the app
   - Select "Other (Custom name)" as the device
   - Enter a name like "LOKI Store App"
   - Click "Generate"

5. **Copy Your App Password**
   - Google will display a 16-character app password
   - Copy this password (it will only be shown once)

6. **Add to Environment Variables**
   - Create or edit your `.env.local` file in the project root
   - Add the following line:
     ```
     GMAIL_APP_PASSWORD=your_16_character_app_password
     ```
   - Replace `your_16_character_app_password` with the password you copied
   - Save the file

7. **Restart Your Application**
   - Restart your Next.js application for the changes to take effect

## Troubleshooting

If emails are not being sent:

1. **Check Environment Variables**
   - Make sure the GMAIL_APP_PASSWORD is correctly set in your environment
   - Verify there are no spaces or extra characters

2. **Check Console Logs**
   - Look for error messages in your server logs
   - Common issues include authentication failures or connection problems

3. **Gmail Account Settings**
   - Ensure your Gmail account doesn't have additional security restrictions
   - Check if you need to allow "less secure app access" in your Google account

4. **Network Issues**
   - Make sure your server can connect to Gmail's SMTP servers
   - Check if any firewalls are blocking outgoing SMTP connections

## Security Notes

- Never commit your app password to version control
- Consider using a dedicated Gmail account for your application
- Regularly rotate your app passwords for better security 