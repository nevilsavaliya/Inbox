import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';

interface Email {
  id: string;
  subject: string;
  from: string;
  snippet: string;
  date: string;
  category?: string;
}

// Hugging Face classification function
async function classifyEmailWithHuggingFace(emailContent: string, apiKey?: string): Promise<string> {
  try {
    const categories = [
      'Important personal or work email requiring immediate attention',
      'Promotional sales, discounts, marketing campaigns',
      'Social networks, friends, family communications',
      'Marketing newsletters, notifications, marketing content',
      'Spam unwanted or unsolicited emails',
      'General other emails'
    ];

    const response = await fetch(
      'https://api-inference.huggingface.co/models/facebook/bart-large-mnli',
      {
        method: 'POST',
        headers: {
          'Authorization': apiKey ? `Bearer ${apiKey}` : '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: emailContent,
          parameters: {
            candidate_labels: categories,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Hugging Face API error: ${response.status}`);
    }

    const result = await response.json();
    
    // Map the result back to our categories
    const topLabel = result.labels[0];
    if (topLabel.includes('Important')) return 'Important';
    if (topLabel.includes('Promotional')) return 'Promotional';
    if (topLabel.includes('Social')) return 'Social';
    if (topLabel.includes('Marketing')) return 'Marketing';
    if (topLabel.includes('Spam')) return 'Spam';
    return 'General';
    
  } catch (error) {
    console.error('Hugging Face classification error:', error);
    return 'General';
  }
}

// Simple rule-based classification as fallback
function classifyEmailSimple(email: Email): string {
  const subject = email.subject.toLowerCase();
  const from = email.from.toLowerCase();
  const content = email.snippet.toLowerCase();
  
  // Check for spam indicators
  if (subject.includes('urgent') && subject.includes('money') ||
      subject.includes('winner') || subject.includes('lottery') ||
      from.includes('noreply') && subject.includes('claim')) {
    return 'Spam';
  }
  
  // Check for promotional
  if (subject.includes('sale') || subject.includes('discount') ||
      subject.includes('offer') || subject.includes('deal') ||
      subject.includes('%') || subject.includes('free')) {
    return 'Promotional';
  }
  
  // Check for social
  if (from.includes('facebook') || from.includes('twitter') ||
      from.includes('instagram') || from.includes('linkedin') ||
      from.includes('social') || subject.includes('friend')) {
    return 'Social';
  }
  
  // Check for marketing/newsletters
  if (subject.includes('newsletter') || subject.includes('update') ||
      subject.includes('news') || from.includes('newsletter') ||
      content.includes('unsubscribe')) {
    return 'Marketing';
  }
  
  // Check for important (work/personal)
  if (subject.includes('urgent') || subject.includes('important') ||
      subject.includes('meeting') || subject.includes('deadline') ||
      !from.includes('noreply') && !from.includes('no-reply')) {
    return 'Important';
  }
  
  return 'General';
}

export async function POST(request: NextRequest) {
  try {
    const { accessToken, huggingfaceKey, useSimpleClassification } = await request.json();

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Missing access token. Please sign in with Google first.' },
        { status: 400 }
      );
    }

    console.log('Received access token:', accessToken.substring(0, 20) + '...');
    
    // Check what scopes this token has
    try {
      const tokenInfo = await fetch(`https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=${accessToken}`);
      const tokenData = await tokenInfo.json();
      console.log('Token scopes:', tokenData.scope);
    } catch (e) {
      console.log('Could not check token scopes');
    }

    // Initialize Gmail API
    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: accessToken });
    
    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

    // Test the token by getting user profile first
    try {
      const profile = await gmail.users.getProfile({ userId: 'me' });
      console.log('Gmail API access successful for user:', profile.data.emailAddress);
    } catch (authError: any) {
      console.error('Gmail API authentication failed:', authError);
      
      if (authError.code === 403) {
        return NextResponse.json(
          { error: 'Gmail API access denied. Please sign in again and grant Gmail permissions.' },
          { status: 403 }
        );
      }
      
      return NextResponse.json(
        { error: 'Invalid or expired Google access token. Please sign in again.' },
        { status: 401 }
      );
    }

    // Fetch last 15 emails
    const response = await gmail.users.messages.list({
      userId: 'me',
      maxResults: 15,
    });

    if (!response.data.messages) {
      return NextResponse.json([]);
    }

    // Get detailed email data
    const emails: Email[] = [];
    
    for (const message of response.data.messages) {
      try {
        const emailData = await gmail.users.messages.get({
          userId: 'me',
          id: message.id!,
          format: 'full',
        });

        const headers = emailData.data.payload?.headers || [];
        const subject = headers.find(h => h.name === 'Subject')?.value || 'No Subject';
        const from = headers.find(h => h.name === 'From')?.value || 'Unknown Sender';
        const date = headers.find(h => h.name === 'Date')?.value || '';
        
        // Format date
        const formattedDate = date ? new Date(date).toLocaleDateString() : '';
        
        emails.push({
          id: message.id!,
          subject,
          from,
          snippet: emailData.data.snippet || '',
          date: formattedDate,
        });
      } catch (error) {
        console.error(`Error fetching email ${message.id}:`, error);
      }
    }

    // Classify emails
    const classifiedEmails: Email[] = [];

    for (const email of emails) {
      try {
        let category: string;
        
        if (useSimpleClassification) {
          // Use simple rule-based classification (always works)
          category = classifyEmailSimple(email);
        } else {
          // Try Hugging Face classification first
          const emailContent = `Subject: ${email.subject}\nFrom: ${email.from}\nContent: ${email.snippet}`;
          category = await classifyEmailWithHuggingFace(emailContent, huggingfaceKey);
        }

        classifiedEmails.push({
          ...email,
          category,
        });
      } catch (error) {
        console.error(`Error classifying email ${email.id}:`, error);
        // Fallback to simple classification
        classifiedEmails.push({
          ...email,
          category: classifyEmailSimple(email),
        });
      }
    }

    return NextResponse.json(classifiedEmails);
  } catch (error) {
    console.error('Email fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch and classify emails' },
      { status: 500 }
    );
  }
}