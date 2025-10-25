'use client';

import { useState, useEffect } from 'react';
import { Mail, Settings, LogOut, Loader2, AlertCircle } from 'lucide-react';

interface Email {
  id: string;
  subject: string;
  from: string;
  snippet: string;
  date: string;
  category?: string;
}

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiKey, setAiKey] = useState('');
  const [aiProvider, setAiProvider] = useState<'huggingface' | 'simple'>('simple');
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('google_access_token');
    const savedKey = localStorage.getItem('ai_key');
    const savedProvider = localStorage.getItem('ai_provider') as 'huggingface' | 'simple';

    if (token) {
      setIsAuthenticated(true);
    }
    if (savedKey) {
      setAiKey(savedKey);
    }
    if (savedProvider) {
      setAiProvider(savedProvider);
    }

    // Load emails from localStorage
    const savedEmails = localStorage.getItem('classified_emails');
    if (savedEmails) {
      setEmails(JSON.parse(savedEmails));
    }
  }, []);

  const handleGoogleLogin = (forceReauth = false) => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const redirectUri = `${window.location.origin}/api/auth/callback`;
    const scope = 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/userinfo.email';

    if (!clientId) {
      setError('Google Client ID not configured');
      return;
    }

    // Clear existing token if forcing re-authentication
    if (forceReauth) {
      localStorage.removeItem('google_access_token');
      localStorage.removeItem('classified_emails');
    }

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: scope,
      access_type: 'offline',
      prompt: 'consent', // Always force consent screen to show permissions
      include_granted_scopes: 'true'
    });

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    console.log('OAuth URL:', authUrl);

    window.location.href = authUrl;
  };

  const handleLogout = () => {
    localStorage.removeItem('google_access_token');
    localStorage.removeItem('ai_key');
    localStorage.removeItem('ai_provider');
    localStorage.removeItem('classified_emails');
    setIsAuthenticated(false);
    setEmails([]);
    setAiKey('');
  };

  const saveAISettings = () => {
    if (aiProvider === 'huggingface' && !aiKey.trim()) {
      setError('Please enter a valid Hugging Face API key');
      return;
    }
    if (aiKey.trim()) {
      localStorage.setItem('ai_key', aiKey);
    }
    localStorage.setItem('ai_provider', aiProvider);
    setShowSettings(false);
    setError('');
  };

  const fetchAndClassifyEmails = async () => {
    const accessToken = localStorage.getItem('google_access_token');

    if (!accessToken) {
      setError('Please sign in with Google first');
      return;
    }

    if (aiProvider === 'huggingface' && !aiKey) {
      setError('Please set your Hugging Face API key first');
      setShowSettings(true);
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('Fetching emails with provider:', aiProvider);

      const response = await fetch('/api/emails/fetch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          accessToken: accessToken,
          huggingfaceKey: aiKey,
          useSimpleClassification: aiProvider === 'simple',
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: Failed to fetch emails`);
      }

      const classifiedEmails = await response.json();
      setEmails(classifiedEmails);
      localStorage.setItem('classified_emails', JSON.stringify(classifiedEmails));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(`Error: ${errorMessage}`);
      console.error('Fetch emails error:', err);

      // If it's a Gmail permissions error, suggest re-authentication
      if (errorMessage.includes('Gmail API access denied') || errorMessage.includes('403')) {
        setError(`${errorMessage} Click "Re-authenticate" below to grant Gmail permissions.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const groupedEmails = emails.reduce((acc, email) => {
    const category = email.category || 'General';
    if (!acc[category]) acc[category] = [];
    acc[category].push(email);
    return acc;
  }, {} as Record<string, Email[]>);

  const categoryColors = {
    Important: 'bg-red-100 text-red-800 border-red-200',
    Promotional: 'bg-green-100 text-green-800 border-green-200',
    Social: 'bg-blue-100 text-blue-800 border-blue-200',
    Marketing: 'bg-purple-100 text-purple-800 border-purple-200',
    Spam: 'bg-gray-100 text-gray-800 border-gray-200',
    General: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <Mail className="w-16 h-16 text-blue-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">InboxIQ</h1>
            <p className="text-gray-600">AI-powered email classification for your Gmail</p>
          </div>

          <button
            onClick={() => handleGoogleLogin(false)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Mail className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">InboxIQ</h1>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium text-gray-700 min-w-[120px]">AI Provider:</label>
                <select
                  value={aiProvider}
                  onChange={(e) => setAiProvider(e.target.value as 'huggingface' | 'simple')}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="simple">Simple Rules (Free)</option>
                  <option value="huggingface">Hugging Face (Free)</option>
                </select>
              </div>

              {aiProvider === 'huggingface' && (
                <div className="flex items-center gap-4">
                  <label className="text-sm font-medium text-gray-700 min-w-[120px]">HF API Key:</label>
                  <input
                    type="password"
                    value={aiKey}
                    onChange={(e) => setAiKey(e.target.value)}
                    placeholder="hf_..."
                    className="flex-1 max-w-md px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <a
                    href="https://huggingface.co/settings/tokens"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 text-sm"
                  >
                    Get Free Key
                  </a>
                </div>
              )}

              {aiProvider === 'simple' && (
                <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                  <strong>Simple Rules:</strong> Uses keyword-based classification. No API key required.
                  Works offline and is completely free!
                </div>
              )}

              <div className="flex justify-end">
                <button
                  onClick={saveAISettings}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span className="text-red-700">{error}</span>
            </div>

            {(error.includes('Gmail API access denied') || error.includes('403')) && (
              <button
                onClick={() => handleGoogleLogin(true)}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
              >
                Re-authenticate with Gmail Permissions
              </button>
            )}
          </div>
        )}

        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Your Emails</h2>
            <p className="text-gray-600 mt-1">
              {emails.length > 0 ? `${emails.length} emails classified` : 'No emails loaded yet'}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              AI Provider: <span className="font-medium">{aiProvider === 'simple' ? 'Simple Rules' : 'Hugging Face'}</span>
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                const token = localStorage.getItem('google_access_token');
                if (!token) {
                  setError('No access token found. Please sign in with Google first.');
                  return;
                }
                console.log('Access token exists:', token.substring(0, 20) + '...');
                fetchAndClassifyEmails();
              }}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Classifying...
                </>
              ) : (
                'Fetch & Classify Emails'
              )}
            </button>

            {!localStorage.getItem('google_access_token') && (
              <button
                onClick={() => handleGoogleLogin(false)}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Sign in with Google
              </button>
            )}
          </div>
        </div>

        {/* Email Categories */}
        {Object.keys(groupedEmails).length > 0 && (
          <div className="grid gap-6">
            {Object.entries(groupedEmails).map(([category, categoryEmails]) => (
              <div key={category} className="bg-white rounded-xl shadow-sm border">
                <div className={`px-6 py-4 border-b ${categoryColors[category as keyof typeof categoryColors] || categoryColors.General}`}>
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    {category}
                    <span className="text-sm font-normal">({categoryEmails.length})</span>
                  </h3>
                </div>

                <div className="divide-y">
                  {categoryEmails.map((email) => (
                    <div key={email.id} className="p-6 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-gray-900 line-clamp-1">{email.subject}</h4>
                        <span className="text-sm text-gray-500 ml-4 whitespace-nowrap">{email.date}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">From: {email.from}</p>
                      <p className="text-gray-700 line-clamp-2">{email.snippet}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {emails.length === 0 && !loading && (
          <div className="text-center py-12">
            <Mail className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No emails yet</h3>
            <p className="text-gray-600 mb-4">Click "Fetch & Classify Emails" to get started</p>

            {!localStorage.getItem('google_access_token') && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 max-w-md mx-auto">
                <p className="text-yellow-800 text-sm">
                  <strong>Note:</strong> Make sure you've completed the Google sign-in process first.
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
