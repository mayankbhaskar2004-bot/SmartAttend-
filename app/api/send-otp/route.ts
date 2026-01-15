import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// Initialize Resend with API Key
// NOTE: In production, use process.env.RESEND_API_KEY
// Keys for different accounts
// Key 1: Account for mayankbhaskar2004@gmail.com
const KEY_MAIN = 're_FxgiawxF_6uThEEvjtzHbfSjn2Jej4Uyx';
// Key 2: Account for mayankbhaskar237@gmail.com (or potentially others)
const KEY_SECONDARY = 're_GJJVqoe8_4MPSZDXcTkCDGYpjGpZDY7KL';

export async function POST(request: Request) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Handle Aliases: For Resend Free Tier, we must send to the exact verified email.
        const deliveryEmail = email.replace(/\+[^@]+/, '');

        // Select API Key based on recipient
        let apiKey = KEY_MAIN;
        if (deliveryEmail.includes('mayankbhaskar237')) {
            apiKey = KEY_SECONDARY;
        }

        const resend = new Resend(apiKey);

        // Send Email via Resend
        const { data, error } = await resend.emails.send({
            from: 'SmartAttend <onboarding@resend.dev>', // Use 'onboarding@resend.dev' for testing if you don't have a domain yet
            to: [deliveryEmail],
            subject: 'Your SmartAttend Login OTP',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; text-align: center;">
                    <h2 style="color: #4F46E5;">SmartAttend</h2>
                    <p style="font-size: 16px; color: #333;">Hello,</p>
                    <p style="font-size: 16px; color: #555;">Use the code below to sign in to your dashboard.</p>
                    <div style="background: #efeffd; padding: 15px; border-radius: 10px; display: inline-block; margin: 20px 0;">
                        <span style="font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #4F46E5;">${otp}</span>
                    </div>
                    <p style="font-size: 14px; color: #888;">This code will expire in 10 minutes.</p>
                </div>
            `,
        });

        if (error) {
            console.error('Resend API Error:', error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true, otp });

    } catch (error: any) {
        console.error('Error sending email:', error);
        return NextResponse.json({ error: error.message || 'Failed to send email' }, { status: 500 });
    }
}
