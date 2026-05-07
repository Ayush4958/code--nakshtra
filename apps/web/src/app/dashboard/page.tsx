import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { logout } from '@/app/auth/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Nav */}
      <header className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-heading text-primary tracking-tight">
            FlowPilot AI
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground font-sans">
              {user.email}
            </span>
            <form action={logout}>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="border-border text-foreground hover:bg-secondary font-sans cursor-pointer"
              >
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-heading text-foreground tracking-tight">
            Dashboard
          </h2>
          <p className="text-muted-foreground font-sans mt-1">
            Welcome to your autonomous operations hub.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Stats Cards */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-sm font-sans text-muted-foreground font-medium">
                Active Agents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-heading text-primary">0</p>
              <p className="text-xs text-muted-foreground font-sans mt-1">
                No agents configured yet
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-sm font-sans text-muted-foreground font-medium">
                Tasks Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-heading text-primary">0</p>
              <p className="text-xs text-muted-foreground font-sans mt-1">
                Start by creating your first workflow
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-sm font-sans text-muted-foreground font-medium">
                System Health
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-heading text-primary">✓</p>
              <p className="text-xs text-muted-foreground font-sans mt-1">
                All systems operational
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
