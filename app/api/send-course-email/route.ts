import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
    }

    // Log the enrollment
    const event = {
      timestamp: new Date().toISOString(),
      event: 'course_enrolled',
      email,
      url: request.url,
    }
    console.log(JSON.stringify(event))

    // TODO: In production, integrate with email service:
    // - SendGrid: https://sendgrid.com/
    // - Mailgun: https://www.mailgun.com/
    // - AWS SES: https://aws.amazon.com/ses/
    // - Resend: https://resend.com/
    // Send email with:
    // - PDF download link
    // - Course access instructions
    // - 10 module links

    // For now, simulate successful send
    return NextResponse.json({ ok: true, message: 'Course email would be sent' }, { status: 200 })
  } catch (error) {
    console.error('Course email error:', error)
    return NextResponse.json({ error: 'Failed to process enrollment' }, { status: 500 })
  }
}
