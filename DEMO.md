# Demo Instructions

## Quick Start Demo

### 1. Setup (5 minutes)

1. **Get Google OAuth Credentials**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create project → Enable Gmail API → Create OAuth credentials
   - Add redirect URI: `http://localhost:3000/api/auth/callback`
   - Add test user: `theindianappguy@gmail.com`

2. **Get OpenAI API Key**:
   - Visit [OpenAI Platform](https://platform.openai.com/)
   - Create API key (new accounts get $5 free)

3. **Configure Environment**:
   ```bash
   # Copy your credentials to .env.local
   GOOGLE_CLIENT_ID=your_actual_client_id
   GOOGLE_CLIENT_SECRET=your_actual_client_secret
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_actual_client_id
   ```

### 2. Run Demo

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`

### 3. Demo Flow

1. **Authentication**: Click "Sign in with Google"
2. **API Key**: Click settings icon, enter OpenAI key
3. **Classification**: Click "Fetch & Classify Emails"
4. **Results**: View emails organized by AI categories

### 4. Expected Results

The app will classify your emails into:
- **Important**: Work emails, urgent messages
- **Promotional**: Sales, discounts, offers
- **Social**: Facebook, Twitter, personal messages
- **Marketing**: Newsletters, notifications
- **Spam**: Unwanted emails
- **General**: Everything else

### 5. Demo Features

- ✅ Google OAuth authentication
- ✅ Gmail API integration (last 15 emails)
- ✅ OpenAI GPT-4o email classification
- ✅ Responsive UI with Tailwind CSS
- ✅ Local storage for emails and API key
- ✅ Error handling and loading states
- ✅ Category-based email organization

### 6. Technical Highlights

- **Next.js 16** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** for styling
- **Gmail API** for email fetching
- **OpenAI GPT-4o-mini** for cost-efficient classification
- **No database** - uses localStorage as specified

### 7. Cost Estimate

- Gmail API: Free (1B quota units/day)
- OpenAI API: ~$0.01-0.05 per email
- Total for 15 emails: ~$0.15-0.75

### 8. Production Notes

- Add your domain to Google OAuth redirect URIs
- Deploy to Vercel/Netlify with environment variables
- Monitor OpenAI API usage and costs
- Consider implementing rate limiting for production use

This demo showcases a complete full-stack application with modern React patterns, secure authentication, and AI integration.