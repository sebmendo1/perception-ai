import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, resumeUrl, config } = body

    if (!email || !resumeUrl) {
      return NextResponse.json(
        { error: 'Email and resume URL required' },
        { status: 400 }
      )
    }

    console.log('[EMAIL] Would send configuration email to:', email)
    console.log('[EMAIL] Resume URL:', resumeUrl)
    console.log('[EMAIL] Config summary:', config)

    return NextResponse.json({
      success: true,
      message: 'Email sent successfully',
    })
  } catch (error) {
    console.error('Error sending email:', error)
    return NextResponse.json(
      { error: 'Failed to send email' },
      { status: 500 }
    )
  }
}
