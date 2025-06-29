# Gmail App Password Troubleshooting

If you're experiencing issues with the Gmail App Password, follow these troubleshooting steps:

## Error: "Username and Password not accepted"

This is the most common error when using Gmail App Passwords. Here's how to fix it:

### 1. Verify the App Password

- Make sure you've copied the entire 16-character app password correctly
- There should be no spaces in the password
- The password should be entered exactly as Google provided it
- App passwords are case-sensitive

### 2. Check the Email Address

- Ensure you're using the same email address that generated the app password
- In the code, check that `youssefmohamed.ym448@gmail.com` is the correct email address
- If you're using a different email address, update it in the code

### 3. Regenerate the App Password

- Go to your [Google Account Security settings](https://myaccount.google.com/security)
- Find "App passwords" under the 2-Step Verification section
- Delete the existing app password for this application
- Generate a new app password
- Update the `.env.gmail` file with the new password

### 4. Check 2-Step Verification

- Make sure 2-Step Verification is still enabled on your account
- App passwords only work when 2-Step Verification is enabled

### 5. Check for Account Restrictions

- Some Google Workspace accounts have restrictions on app passwords
- Check with your administrator if you're using a work or school account
- Try using a personal Gmail account instead

### 6. Check for Security Alerts

- Log in to your Gmail account and check for any security alerts
- Google might have blocked the login attempt as suspicious
- Approve any pending security alerts

## Testing the Connection

Use the test script to verify your connection:

```bash
node test-email.js
```

If you see "SMTP connection verified successfully", your configuration is correct.

## Manual Testing

You can also test your Gmail credentials manually:

1. Open [Gmail](https://mail.google.com) in your browser
2. Log out if you're already logged in
3. Try logging in with your email and regular password (not the app password)
4. If you can't log in to Gmail normally, there may be an issue with your account

## Last Resort: Use a Different Email Provider

If you continue to have issues with Gmail, consider using a different email provider:

- [SendGrid](https://sendgrid.com/) (offers a free tier)
- [Mailgun](https://www.mailgun.com/) (offers a free tier)
- [Amazon SES](https://aws.amazon.com/ses/) (very low cost)

These services often provide more reliable email delivery for applications. 