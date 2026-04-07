import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function LandingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (user) {
    const { data: userData } = await supabase.from('users').select('role').eq('id', user.id).single()
    if (userData?.role === 'authority') redirect('/authority')
    if (userData?.role === 'citizen') redirect('/citizen')
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-transparent px-4 animate-in fade-in duration-1000">
      <div className="max-w-3xl w-full text-center space-y-8 p-10 bg-black/20 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-white drop-shadow-lg">
            Smart Civic Tracking
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto drop-shadow">
            A modern platform for routing, tracking, and prioritizing public grievances. Built to bridge the gap between citizens and authorities.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
          <Link href="/login" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-48 text-lg h-14 bg-teal-600 hover:bg-teal-500 border-teal-600 hover:shadow-[0_0_15px_rgba(13,148,136,0.4)] transition-all">
              Log In
            </Button>
          </Link>
          <Link href="/register" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="w-full sm:w-48 text-lg h-14 bg-transparent text-white border-white/20 hover:bg-white/10 hover:text-white">
              Sign Up
            </Button>
          </Link>
        </div>
      </div>
    </main>
  )
}
