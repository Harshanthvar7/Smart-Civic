import { createClient } from '@/lib/supabase/server'
import { logout } from '@/lib/actions/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { SubmitForm } from './SubmitForm'
import { SupportButton } from './SupportButton'
import { AnimatedCard } from '@/components/ui/animated-card'

export default async function CitizenDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch all complaints
  const { data: complaints } = await supabase
    .from('complaints')
    .select('*, users!citizen_id(full_name)')
    .order('created_at', { ascending: false })
    
  // Fetch supports to know which ones the user has supported
  const { data: mySupports } = await supabase
    .from('complaint_supports')
    .select('complaint_id')
    .eq('citizen_id', user.id)
    
  const supportedIds = new Set(mySupports?.map(s => s.complaint_id))
  
  const myComplaints = complaints?.filter(c => c.citizen_id === user.id) || []
  const communityComplaints = complaints?.filter(c => c.citizen_id !== user.id) || []

  // Status color mapping for Badges
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'resolved': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div className="min-h-screen bg-transparent p-4 md:p-8 animate-in fade-in duration-700">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="backdrop-blur-[12px] bg-white/10 rounded-xl shadow-[0_0_30px_rgba(0,0,0,0.3)] border border-white/10 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-md">Citizen Dashboard</h1>
            <p className="mt-1 text-slate-200 drop-shadow">Welcome back, {user?.email}</p>
          </div>
          <form action={logout} className="relative z-10">
            <Button type="submit" variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_25px_rgba(255,255,255,0.3)] transition-all">Log Out</Button>
          </form>
        </div>
        
        {/* Main Content Areas */}
        <Tabs defaultValue="community" className="w-full">
          <TabsList className="grid w-full mb-8 max-w-md grid-cols-3 bg-white/10 backdrop-blur-[12px] border border-white/10 p-1 rounded-xl shadow-lg">
            <TabsTrigger value="community" className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-slate-300 data-[state=active]:shadow-lg rounded-lg">Community Board</TabsTrigger>
            <TabsTrigger value="submit" className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-slate-300 data-[state=active]:shadow-lg rounded-lg hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] transition-all">Report Issue</TabsTrigger>
            <TabsTrigger value="my-issues" className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-slate-300 data-[state=active]:shadow-lg rounded-lg">My Reports</TabsTrigger>
          </TabsList>
          
          <TabsContent value="community" className="space-y-6">
            <h2 className="text-2xl font-semibold tracking-tight text-white drop-shadow-md">Local Community Issues</h2>
            <p className="text-slate-300 drop-shadow">Review and support issues reported by others in your city. More support means higher priority!</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {communityComplaints.length === 0 ? (
                <div className="col-span-full border-2 border-dashed border-white/20 bg-white/5 backdrop-blur-[12px] rounded-xl p-12 text-center text-slate-300 shadow-xl">
                  No community issues reported yet.
                </div>
              ) : (
                communityComplaints.map((complaint, idx) => (
                  <AnimatedCard key={complaint.id} index={idx}>
                    <Card className="flex flex-col h-full bg-white/10 backdrop-blur-[12px] border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] hover:border-white/30 transition-all">
                      <CardHeader className="pb-3 border-b border-white/10">
                        <div className="flex justify-between items-start mb-2">
                         <Badge variant="outline" className="uppercase font-semibold tracking-wider text-[10px] text-white border-white/30 bg-white/5">
                           {complaint.zone} Zone
                         </Badge>
                         <Badge variant="outline" className={`${getStatusColor(complaint.status)} uppercase text-[10px] shadow-sm flex items-center gap-1.5`}>
                           <div className={`w-1.5 h-1.5 rounded-full shadow-inner ${complaint.status === 'pending' ? 'bg-yellow-400' : complaint.status === 'in_progress' ? 'bg-blue-400' : complaint.status === 'resolved' ? 'bg-green-400' : 'bg-slate-400'}`} />
                           {complaint.status.replace('_', ' ')}
                         </Badge>
                      </div>
                      <CardTitle className="text-lg leading-tight text-white">{complaint.title}</CardTitle>
                      <CardDescription className="text-xs text-slate-300">
                        Reported by {complaint.users?.full_name || 'Anonymous'} • {new Date(complaint.created_at).toLocaleDateString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 text-sm text-slate-200 line-clamp-3 pt-4">
                      {complaint.description}
                    </CardContent>
                    <CardFooter className="pt-4 border-t border-white/10 mt-auto flex justify-between items-center bg-white/5">
                      <Badge variant="secondary" className="bg-white/20 text-white font-medium hover:bg-white/30">{complaint.category}</Badge>
                      <SupportButton 
                        complaintId={complaint.id} 
                        initialCount={complaint.support_count} 
                        hasSupported={supportedIds.has(complaint.id)} 
                      />
                    </CardFooter>
                  </Card>
                  </AnimatedCard>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="submit">
            <Card className="max-w-2xl bg-white/10 backdrop-blur-[12px] border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
              <CardHeader className="border-b border-white/10">
                <CardTitle className="text-white">Submit a New Grievance</CardTitle>
                <CardDescription className="text-slate-300">Provide details about the issue to alert local authorities.</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <SubmitForm />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="my-issues" className="space-y-6">
            <h2 className="text-2xl font-semibold tracking-tight text-white drop-shadow-md">My Submitted Issues</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myComplaints.length === 0 ? (
                <div className="col-span-full border-2 border-dashed border-white/20 bg-white/5 backdrop-blur-[12px] rounded-xl p-12 text-center text-slate-300 shadow-xl">
                  You haven't reported any issues yet.
                </div>
              ) : (
                myComplaints.map((complaint, idx) => (
                  <AnimatedCard key={complaint.id} index={idx}>
                    <Card className="flex flex-col h-full bg-white/10 backdrop-blur-[12px] border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] hover:border-white/30 transition-all">
                      <CardHeader className="pb-3 border-b border-white/10">
                        <div className="flex justify-between items-start mb-2">
                         <Badge variant="outline" className="uppercase font-semibold tracking-wider text-[10px] text-white border-white/30 bg-white/5">
                           {complaint.zone} Zone
                         </Badge>
                         <Badge className={`${getStatusColor(complaint.status)} uppercase text-[10px] shadow-sm flex items-center gap-1.5`}>
                           <div className={`w-1.5 h-1.5 rounded-full shadow-inner ${complaint.status === 'pending' ? 'bg-yellow-400' : complaint.status === 'in_progress' ? 'bg-blue-400' : complaint.status === 'resolved' ? 'bg-green-400' : 'bg-slate-400'}`} />
                           {complaint.status.replace('_', ' ')}
                         </Badge>
                      </div>
                      <CardTitle className="text-lg leading-tight text-white">{complaint.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 text-sm text-slate-200 line-clamp-3 pt-4">
                      {complaint.description}
                    </CardContent>
                    <CardFooter className="pt-4 border-t border-white/10 mt-auto flex justify-between items-center bg-white/5">
                      <span className="text-xs text-slate-300 font-medium">{new Date(complaint.created_at).toLocaleDateString()}</span>
                      <span className="text-sm font-semibold text-white drop-shadow-sm">{complaint.support_count} Supporters</span>
                    </CardFooter>
                  </Card>
                  </AnimatedCard>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
