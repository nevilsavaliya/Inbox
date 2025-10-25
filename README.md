# InboxIQ - AI Email Classifier

A full-stack web application that allows users to log in using Google OAuth, fetch their last 15 emails from Gmail, and classify them into different categories using OpenAI GPT-4o.

## Features

- **Google OAuth Authentication**: Secure login with Google account
- **Gmail Integration**: Fetch the last 15 emails from user's Gmail
- **AI Classification**: Multiple AI providers for email classification:
  - **Simple Rules**: Free keyword-based classification (no API key required)
  - **Hugging Face**: Free AI classification using BART model
  - **Categories**: Important, Promotional, Social, Marketing, Spam, General
- **Local Storage**: Emails and API keys stored locally (no database required)
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Authentication**: Google OAuth 2.0
- **APIs**: Gmail API, OpenAI GPT-4o-mini
- **Icons**: Lucide React
- **Styling**: Tailwind CSS

## Prerequisites

Before running this application, you need:

1. **Google Cloud Console Setup**:
   - Create a project in [Google Cloud Console](https://console.cloud.google.com/)
   - Enable Gmail API
   - Create OAuth 2.0 credentials
   - Add `http://localhost:3000/api/auth/callback` to authorized redirect URIs
   - Add `theindianappguy@gmail.com` as a test user

2. **AI Provider Setup** (Choose one):
   - **Simple Rules**: No setup required - works immediately!
   - **Hugging Face**: Get free API key from [Hugging Face](https://huggingface.co/settings/tokens)

## Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   cd inbox-iq
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Variables**:
   Create a `.env.local` file in the root directory:
   ```env
   GOOGLE_CLIENT_ID=your_google_client_id_here
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open the application**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

1. **Authentication**:
   - Click "Sign in with Google" on the homepage
   - Authorize the application to access your Gmail

2. **Set OpenAI API Key**:
   - Click the settings icon in the header
   - Enter your OpenAI API key
   - Click "Save"

3. **Classify Emails**:
   - Click "Fetch & Classify Emails" button
   - Wait for the AI to process and classify your emails
   - View emails organized by categories

4. **View Results**:
   - Emails are grouped by their AI-assigned categories
   - Each category shows the count of emails
   - Click on any email to see details

## Google OAuth Setup Instructions

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Gmail API:
   - Go to "APIs & Services" > "Library"
   - Search for "Gmail API" and enable it
4. Create OAuth 2.0 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - Choose "Web application"
   - Add authorized redirect URI: `http://localhost:3000/api/auth/callback`
5. Add test users:
   - Go to "OAuth consent screen"
   - Add `theindianappguy@gmail.com` as a test user

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   └── callback/
│   │   │       └── route.ts          # OAuth callback handler
│   │   └── emails/
│   │       └── fetch/
│   │           └── route.ts          # Email fetching & classification
│   ├── globals.css                   # Global styles
│   ├── layout.tsx                    # Root layout
│   └── page.tsx                      # Main application page
```

## API Endpoints

- `GET /api/auth/callback` - Handles Google OAuth callback
- `POST /api/emails/fetch` - Fetches and classifies emails

## Cost Considerations

- **OpenAI API**: Uses GPT-4o-mini for cost efficiency (~$0.01-0.05 per email)
- **Gmail API**: Free tier includes 1 billion quota units per day
- **Google OAuth**: Free

## Security Features

- OAuth 2.0 for secure authentication
- API keys stored in localStorage (client-side only)
- No sensitive data stored on server
- Secure token handling

## Limitations

- Fetches only the last 15 emails (as specified in requirements)
- Requires manual OpenAI API key input
- No persistent storage (data cleared on logout)
- Gmail API requires app verification for production use

## Development Notes

- Uses Next.js App Router (latest version)
- TypeScript for type safety
- Responsive design with Tailwind CSS
- Error handling for API failures
- Loading states for better UX

## Troubleshooting

1. **OAuth Error**: Ensure redirect URI is correctly set in Google Console
2. **Gmail API Error**: Check if Gmail API is enabled in Google Console
3. **OpenAI Error**: Verify API key is valid and has sufficient credits
4. **Build Error**: Run `npm install` to ensure all dependencies are installed

## Future Enhancements

- Database integration for persistent storage
- Email search and filtering
- Bulk email operations
- Custom classification categories
- Email analytics dashboard

## License

This project is created for the MagicSlides.app internship assignment.

## Contact

For questions or issues, contact: jobs@magicslides.app
