import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CreateFirstProjectForm } from '@/components/marquee/onboarding/create-first-project-form'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // If they already have projects, send to dashboard
  const { count } = await supabase
    .from('projects')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)

  if ((count ?? 0) > 0) redirect('/')

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <h1
            className="font-heading text-5xl font-bold text-marquee-oxblood"
            style={{ textDecoration: 'underline', textDecorationColor: 'oklch(0.73 0.11 78)', textUnderlineOffset: '8px' }}
          >
            Marquee
          </h1>
          <p className="text-xs tracking-[0.2em] uppercase text-marquee-gold">Stories, Staged.</p>
        </div>

        <div className="space-y-2">
          <h2 className="font-heading text-2xl font-semibold text-foreground">Let&apos;s set the stage.</h2>
          <p className="text-sm text-muted-foreground">
            Start with your first project. You can create more from the dashboard.
          </p>
        </div>

        <CreateFirstProjectForm />
      </div>
    </div>
  )
}
