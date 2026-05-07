import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-heading text-foreground tracking-tight">
          Dashboard
        </h2>
        <p className="text-muted-foreground font-sans mt-1">
          Welcome to your autonomous operations hub.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-border hover:border-primary/30 transition-colors duration-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-sans text-muted-foreground font-medium">
              Active Agents
            </CardTitle>
            <Badge variant="secondary" className="bg-primary/15 text-primary font-sans text-xs">
              Live
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-heading text-foreground">0</p>
            <p className="text-xs text-muted-foreground font-sans mt-1">
              No agents configured yet
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:border-primary/30 transition-colors duration-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-sans text-muted-foreground font-medium">
              Tasks Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-heading text-foreground">0</p>
            <p className="text-xs text-muted-foreground font-sans mt-1">
              +0 from last week
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:border-primary/30 transition-colors duration-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-sans text-muted-foreground font-medium">
              Active Workflows
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-heading text-foreground">0</p>
            <p className="text-xs text-muted-foreground font-sans mt-1">
              Create your first workflow
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border hover:border-primary/30 transition-colors duration-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-sans text-muted-foreground font-medium">
              System Health
            </CardTitle>
            <Badge variant="secondary" className="bg-green-500/15 text-green-400 font-sans text-xs">
              Operational
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-heading text-foreground">✓</p>
            <p className="text-xs text-muted-foreground font-sans mt-1">
              All systems nominal
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-heading text-foreground">
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                </svg>
              </div>
              <p className="text-sm text-muted-foreground font-sans">
                No recent activity
              </p>
              <p className="text-xs text-muted-foreground/60 font-sans mt-1">
                Activity will appear here once agents start running
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg font-heading text-foreground">
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <button className="w-full flex items-center gap-3 rounded-lg border border-border p-3 text-left hover:border-primary/30 hover:bg-primary/5 transition-all duration-200 cursor-pointer">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
                </svg>
              </div>
              <div>
                <p className="text-sm font-sans font-medium text-foreground">Create New Agent</p>
                <p className="text-xs text-muted-foreground font-sans">Deploy an autonomous AI agent</p>
              </div>
            </button>

            <button className="w-full flex items-center gap-3 rounded-lg border border-border p-3 text-left hover:border-primary/30 hover:bg-primary/5 transition-all duration-200 cursor-pointer">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>
                </svg>
              </div>
              <div>
                <p className="text-sm font-sans font-medium text-foreground">Build Workflow</p>
                <p className="text-xs text-muted-foreground font-sans">Automate multi-step processes</p>
              </div>
            </button>

            <button className="w-full flex items-center gap-3 rounded-lg border border-border p-3 text-left hover:border-primary/30 hover:bg-primary/5 transition-all duration-200 cursor-pointer">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div>
                <p className="text-sm font-sans font-medium text-foreground">View Logs</p>
                <p className="text-xs text-muted-foreground font-sans">Monitor agent activity</p>
              </div>
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
