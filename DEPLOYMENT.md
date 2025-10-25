# Deployment Guide

## Environment Setup

### 1. Google Cloud Console Setup

1. **Create a Google Cloud Project**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select an existing one
   - Note your project ID

2. **Enable Gmail API**:
   - Navigate to "APIs & Services" > "Library"
   - Search for "Gmail API"
   - Click on it and press "Enable"

3. **Create OAuth 2.0 Credentials**:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - If prompted, configure the OAuth consent screen first
   - Choose "Web application" as the application type
   - Add authorized redirect URIs:
     - For development: `http://localhost:3000/api/auth/callback`
     - For production: `https://yourdomain.com/api/auth/callback`
   - Copy the Client ID and Client Secret

4. **Configure OAuth Consent Screen**:
   - Go to "APIs & Services" > "OAuth consent screen"
   - Choose "External" user type
   - Fill in the required information:
     - App name: "InboxIQ"
     - User support email: your email
     - Developer contact information: your email
   - Add scopes:
     - `https://www.googleapis.com/auth/gmail.readonly`
     - `https://www.googleapis.com/auth/userinfo.email`
   - Add test users:
     - `theindianappguy@gmail.com` (required for assignment)
     - Your own email for testing

### 2. OpenAI Setup

1. **Get API Key**:
   - Go to [OpenAI Platform](https://platform.openai.com/)
   - Sign up or log in
   - Navigate to API Keys section
   - Create a new API key
   - Copy the key (starts with `sk-`)

2. **Add Credits**:
   - New accounts get $5 free credits
   - Add payment method if needed for additional credits

## Local Development

1. **Clone and Install**:
   ```bash
   git clone <your-repo-url>
   cd inbox-iq
   npm install
   ```

2. **Environment Variables**:
   Create `.env.local`:
   ```env
   GOOGLE_CLIENT_ID=your_google_client_id_here
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```

## Production Deployment

### Vercel (Recommended)

1. **Deploy to Vercel**:
   ```bash
   npm install -g vercel
   vercel
   ```

2. **Set Environment Variables**:
   - Go to Vercel dashboard
   - Select your project
   - Go to Settings > Environment Variables
   - Add the same variables from `.env.local`

3. **Update Google OAuth**:
   - Add your Vercel domain to authorized redirect URIs
   - Format: `https://your-app.vercel.app/api/auth/callback`

### Other Platforms

For other platforms (Netlify, Railway, etc.):
1. Build the project: `npm run build`
2. Deploy the `.next` folder
3. Set environment variables in your platform's dashboard
4. Update Google OAuth redirect URIs

## Testing

1. **Test Authentication**:
   - Visit your deployed app
   - Click "Sign in with Google"
   - Should redirect to Google OAuth
   - After authorization, should return to app

2. **Test Email Classification**:
   - Set your OpenAI API key in settings
   - Click "Fetch & Classify Emails"
   - Should fetch and classify your emails

## Troubleshooting

### Common Issues

1. **OAuth Error: redirect_uri_mismatch**:
   - Check that redirect URI in Google Console matches exactly
   - Include protocol (http/https) and port for local development

2. **Gmail API Error: Access blocked**:
   - Ensure Gmail API is enabled in Google Console
   - Check that user is added as test user

3. **OpenAI API Error: Invalid API key**:
   - Verify API key is correct and has credits
   - Check for extra spaces or characters

4. **Build Errors**:
   - Run `npm install` to ensure dependencies are installed
   - Check Node.js version compatibility

### Security Notes

- Never commit `.env.local` to version control
- Use environment variables for all sensitive data
- Regularly rotate API keys
- Monitor API usage and costs

## Production Checklist

- [ ] Google Cloud project created
- [ ] Gmail API enabled
- [ ] OAuth credentials configured
- [ ] Test user added (`theindianappguy@gmail.com`)
- [ ] OpenAI API key obtained
- [ ] Environment variables set
- [ ] Application deployed
- [ ] OAuth redirect URIs updated for production
- [ ] Authentication tested
- [ ] Email classification tested
- [ ] Error handling verified