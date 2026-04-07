import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const authHeader = request.headers.get('authorization')
  const secretParam = url.searchParams.get('secret')
  
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}` && secretParam !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Use raw supabase-js to bypass Next.js auth context in cron jobs
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { data: complaints, error } = await supabase
    .from('complaints')
    .select('*')
    .in('status', ['pending', 'in_progress'])

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  let escalatedCount = 0
  const now = new Date().getTime()
  const debugInfo = []

  for (const complaint of complaints) {
    const createdAt = new Date(complaint.created_at).getTime()
    const hoursElapsed = (now - createdAt) / (1000 * 60 * 60)
    
    const currentEscalation = complaint.escalation_level || 0
    let expectedLevel = 0

    // SLA Logic
    if (complaint.priority === 'critical') {
      expectedLevel = Math.floor(hoursElapsed / 1)
    } else if (complaint.priority === 'high') {
      expectedLevel = Math.floor(hoursElapsed / 4)
    } else if (complaint.priority === 'medium') {
      expectedLevel = Math.floor(hoursElapsed / 24)
    } else if (complaint.priority === 'low' || !complaint.priority) {
      expectedLevel = Math.floor(hoursElapsed / 48)
    }

    let updateStatus = 'skipped'
    let errorMsg = null

    if (expectedLevel > currentEscalation) {
      const { error: updateError } = await supabase
        .from('complaints')
        .update({ escalation_level: expectedLevel })
        .eq('id', complaint.id)

      if (!updateError) {
        escalatedCount++
        updateStatus = 'success'
      } else {
        console.error("Escalation failed for", complaint.id, updateError)
        updateStatus = 'failed'
        errorMsg = updateError.message
      }
    }

    debugInfo.push({
      id: complaint.id,
      title: complaint.title,
      priority: complaint.priority,
      hoursElapsed: hoursElapsed.toFixed(2),
      currentEscalation,
      expectedLevel,
      updateStatus,
      error: errorMsg
    })
  }

  return NextResponse.json({ success: true, escalated: escalatedCount, debug: debugInfo })
}
