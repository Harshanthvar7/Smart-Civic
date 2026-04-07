import { login } from '@/lib/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams
  const message = params.message as string | undefined
  const error = params.error as string | undefined

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    redirect('/')
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-transparent p-4 animate-in fade-in duration-700">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center border-b border-white/10 pb-6 mb-4">
          <CardTitle className="text-2xl font-bold text-white drop-shadow-md">Welcome Back</CardTitle>
          <CardDescription className="text-slate-300 drop-shadow">Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={login} className="space-y-5">
            <div className="space-y-1.5 text-left">
              <Label htmlFor="email" className="text-slate-200">Email</Label>
              <Input id="email" name="email" type="email" placeholder="m@example.com" required className="bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus-visible:ring-teal-500/50" />
            </div>
            <div className="space-y-1.5 text-left">
              <Label htmlFor="password" className="text-slate-200">Password</Label>
              <Input id="password" name="password" type="password" required className="bg-white/10 border-white/20 text-white focus-visible:ring-teal-500/50" />
            </div>
            {error && (
              <p className="text-sm text-red-400 font-medium text-center drop-shadow">{error}</p>
            )}
            {message && (
              <p className="text-sm text-emerald-400 font-medium text-center drop-shadow">{message}</p>
            )}
            <Button type="submit" className="w-full font-semibold mt-2">
              Login
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center border-t border-white/10 bg-white/5 p-5 mt-2 rounded-b-xl transition-all">
          <p className="text-sm text-slate-300">
            Don't have an account?{' '}
            <Link href="/register" className="text-teal-300 hover:text-teal-200 font-semibold hover:underline drop-shadow-sm ml-1">
              Sign up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
