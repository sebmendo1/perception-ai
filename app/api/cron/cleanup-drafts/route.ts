import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const supabase = supabaseAdmin

    const { data: expiredDrafts, error: selectError } = await supabase
      .from('projects')
      .select('id, save_email')
      .eq('is_claimed', false)
      .not('draft_expires_at', 'is', null)
      .lt('draft_expires_at', new Date().toISOString())

    if (selectError) {
      console.error('Error fetching expired drafts:', selectError)
      return NextResponse.json(
        { error: 'Failed to fetch expired drafts' },
        { status: 500 }
      )
    }

    if (!expiredDrafts || expiredDrafts.length === 0) {
      return NextResponse.json({
        success: true,
        deleted: 0,
        message: 'No expired drafts to clean up',
      })
    }

    const projectIds = expiredDrafts.map(p => p.id)

    const { error: deleteError } = await supabase
      .from('projects')
      .delete()
      .in('id', projectIds)

    if (deleteError) {
      console.error('Error deleting expired drafts:', deleteError)
      return NextResponse.json(
        { error: 'Failed to delete expired drafts' },
        { status: 500 }
      )
    }

    console.log(`[CLEANUP] Deleted ${expiredDrafts.length} expired draft projects`)

    return NextResponse.json({
      success: true,
      deleted: expiredDrafts.length,
      message: `Cleaned up ${expiredDrafts.length} expired drafts`,
    })
  } catch (error) {
    console.error('Error in cleanup-drafts:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
