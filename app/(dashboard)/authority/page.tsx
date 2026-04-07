import { createClient } from '@/lib/supabase/server'
import { logout } from '@/lib/actions/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatusUpdater } from './StatusUpdater'
import { AnimatedCard } from '@/components/ui/animated-card'

export default async function AuthorityDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) return null

  const { data: profile } = await supabase.from('users').select('assigned_zone').eq('id', user.id).single()

  // Auto-routing: Fetch complaints specifically for their zone!
  const { data: complaints } = await supabase
    .from('complaints')
    .select('*, users!citizen_id(full_name)')
    .eq('zone', profile?.assigned_zone)
    .order('support_count', { ascending: false }) // Prioritize by upvotes
    .order('created_at', { ascending: true })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'resolved': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getTimeElapsed = (dateString: string) => {
    const elapsed = Date.now() - new Date(dateString).getTime()
    const seconds = Math.floor(elapsed / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`
    return 'Just now'
  }

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'critical': return 'bg-red-500 hover:bg-red-600 text-white border-red-600'
      case 'high': return 'bg-orange-500 hover:bg-orange-600 text-white border-orange-600'
      case 'medium': return 'bg-yellow-500 hover:bg-yellow-600 text-white border-yellow-600'
      case 'low': 
      default: return 'bg-slate-400 hover:bg-slate-500 text-white border-slate-500'
    }
  }

  return (
    <div className="min-h-screen bg-transparent p-4 md:p-8 animate-in fade-in duration-700">
      <div className="max-w-6xl mx-auto bg-white/10 backdrop-blur-[12px] rounded-xl shadow-[0_0_30px_rgba(0,0,0,0.3)] border border-white/10 p-6 md:p-8 text-white relative overflow-hidden">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b border-white/10 pb-6 gap-4 relative z-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-md">Authority Workspace</h1>
            <p className="mt-2 text-slate-200 font-medium drop-shadow">
              Managing <span className="uppercase text-teal-300 font-bold tracking-wider">{profile?.assigned_zone}</span> Zone | {user?.email}
            </p>
          </div>
          <form action={logout}>
            <Button type="submit" variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.3)] transition-all">Log Out</Button>
          </form>
        </div>
        
        {/* Main Feed */}
        <div className="space-y-6 relative z-10">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white drop-shadow">Zone Grievances</h2>
              <p className="text-slate-300 drop-shadow">Issues reported in your designated zone. Automatically sorted by community priority.</p>
            </div>
            <Badge variant="outline" className="text-sm bg-white/10 text-white border-white/20 shadow-lg backdrop-blur-md px-4 py-1">
              {complaints?.length || 0} Total Active
            </Badge>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {!complaints || complaints.length === 0 ? (
              <div className="col-span-full border-2 border-dashed border-white/20 bg-white/5 backdrop-blur-[12px] rounded-xl p-12 text-center text-slate-300 shadow-xl">
                Excellent! No issues are reported in your zone right now.
              </div>
            ) : (
              complaints.map((complaint, idx) => (
                <AnimatedCard key={complaint.id} index={idx}>
                  <Card className={`flex flex-col h-full bg-white/10 backdrop-blur-[12px] border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] hover:border-white/30 transition-all ${
                    complaint.escalation_level > 0 ? 'border-2 border-red-500 bg-red-500/10' : ''
                  }`}>
                    <CardHeader className="pb-3 border-b border-white/10">
                    <div className="flex justify-between items-start mb-2 flex-wrap gap-2">
                       <div className="flex gap-2">
                         <Badge variant="secondary" className="font-semibold text-[10px] bg-white/20 text-white border-white/30 border hover:bg-white/30">
                           {complaint.support_count} Upvotes
                         </Badge>
                         <Badge className={`${getPriorityColor(complaint.priority)} font-semibold text-[10px] uppercase shadow-md border-0 flex items-center gap-1.5`}>
                           <div className={`w-1.5 h-1.5 rounded-full shadow-inner ${complaint.priority === 'critical' ? 'bg-red-200' : complaint.priority === 'high' ? 'bg-orange-200' : complaint.priority === 'medium' ? 'bg-yellow-200' : 'bg-slate-200'}`} />
                           {complaint.priority || 'low'} Priority
                         </Badge>
                         {/* Escalation badge moved to CardTitle */}
                       </div>
                       <Badge className={`${getStatusColor(complaint.status)} uppercase text-[10px] shadow-sm flex items-center gap-1.5`}>
                         <div className={`w-1.5 h-1.5 rounded-full shadow-inner ${complaint.status === 'pending' ? 'bg-yellow-400' : complaint.status === 'in_progress' ? 'bg-teal-400' : complaint.status === 'resolved' ? 'bg-green-400' : 'bg-slate-400'}`} />
                         {complaint.status.replace('_', ' ')}
                       </Badge>
                    </div>
                    <CardTitle className="text-xl leading-snug text-white flex items-center gap-2 flex-wrap">
                      {complaint.title}
                      {complaint.escalation_level > 0 && (
                        <Badge className="bg-red-500/80 text-white backdrop-blur-md border border-red-400 hover:bg-red-500 font-bold ml-2">
                          ESCALATED: LEVEL {complaint.escalation_level}
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-300">
                      Reported by <span className="font-medium text-white">{complaint.users?.full_name || 'Anonymous'}</span> • {getTimeElapsed(complaint.created_at)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 py-4 text-sm text-slate-200">
                    <div className="mb-2">
                      <span className="font-semibold text-xs uppercase text-slate-400 tracking-wider">Category:</span>
                      <Badge variant="secondary" className="ml-2 bg-white/20 text-white hover:bg-white/30">{complaint.category}</Badge>
                    </div>
                    <div className="mt-4 break-words">
                      {complaint.description}
                    </div>
                  </CardContent>
                  <CardFooter className="pt-4 border-t border-white/10 mt-auto flex flex-col items-start gap-3 bg-white/5">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider drop-shadow-sm">Update Status Action</span>
                    <StatusUpdater complaintId={complaint.id} currentStatus={complaint.status} />
                  </CardFooter>
                </Card>
                </AnimatedCard>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
