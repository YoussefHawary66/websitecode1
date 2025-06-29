import { NextResponse } from 'next/server';
import { Resend } from 'resend';

export async function POST(req: Request) {
  console.log('--- SEND-EMAIL API ROUTE TRIGGERED ---');
  try {
    const { to, subject, text, html } = await req.json();

    console.log(`Request received to send email to: ${to}`);

    if (!to || !subject || (!text && !html)) {
      console.error('Validation Failed: Missing required fields.');
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.error('CRITICAL: RESEND_API_KEY environment variable not found!');
      return NextResponse.json({ error: 'Email service is not configured.' }, { status: 500 });
    }
    
    console.log('Resend API Key found.');

    const resend = new Resend(apiKey);

    console.log('Sending email with Resend...');
    const { data, error } = await resend.emails.send({
      from: 'LOKI Store <onboarding@resend.dev>',
      to,
      subject,
      text,
      html,
    });

    if (error) {
      console.error('!!! Resend API returned an error !!!');
      console.error(JSON.stringify(error, null, 2));
      return NextResponse.json({ error: 'Failed to send email via Resend.', details: error }, { status: 500 });
    }

    console.log('✅ Email sent successfully via Resend!');
    console.log('Resend response data:', JSON.stringify(data, null, 2));
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    console.error('!!! An unexpected error occurred in the send-email API route !!!');
    console.error(JSON.stringify(error, null, 2));
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 });
  }
}