import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  // Simple protection for production to prevent unauthorized execution
  const authHeader = request.headers.get('authorization')
  if (process.env.NODE_ENV === 'production' && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized - Invalid CRON_SECRET', { status: 401 })
  }

  // A standalone Supabase client is fine here because RPC execution bypasses RLS via SECURITY DEFINER.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  const supabase = createClient(supabaseUrl, supabaseAnonKey)

  // Trigger the backend SQL function to dynamically calculate escalations and priorities
  const { error } = await supabase.rpc('evaluate_complaints')

  if (error) {
    console.error('Error executing evaluation cron job:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }

  return NextResponse.json({ 
    success: true, 
    message: 'Smart civic evaluation complete. Priorities and escalations have been dynamically adjusted.' 
  })
}
