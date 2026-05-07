import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function AgentsPage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-heading text-foreground tracking-tight">
            Agents
          </h2>
          <p className="text-muted-foreground font-sans mt-1">
            Manage your autonomous AI agents.
          </p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-semibold cursor-pointer">
          + New Agent
        </Button>
      </div>

      {/* Empty State */}
      <Card className="bg-card border-border border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
              <path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
            </svg>
          </div>
          <h3 className="text-lg font-heading text-foreground mb-1">No agents yet</h3>
          <p className="text-sm text-muted-foreground font-sans max-w-sm">
            Create your first AI agent to start automating tasks. Agents can handle customer support, inventory management, and more.
          </p>
          <Button className="mt-6 bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-semibold cursor-pointer">
            Create Your First Agent
          </Button>
        </CardContent>
      </Card>

      {/* Agent Types Preview */}
      <div>
        <h3 className="text-lg font-heading text-foreground mb-4">Available Agent Types</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: 'Customer Support', desc: 'Handle inquiries, tickets, and complaints autonomously', status: 'Available' },
            { name: 'Inventory Manager', desc: 'Track stock levels, predict demand, and auto-reorder', status: 'Available' },
            { name: 'Marketing Assistant', desc: 'Schedule posts, analyze engagement, and optimize campaigns', status: 'Coming Soon' },
            { name: 'Financial Analyst', desc: 'Monitor expenses, generate reports, and forecast revenue', status: 'Coming Soon' },
            { name: 'HR Coordinator', desc: 'Screen applicants, schedule interviews, and onboard hires', status: 'Coming Soon' },
            { name: 'Custom Agent', desc: 'Build a custom agent tailored to your specific needs', status: 'Available' },
          ].map((agent) => (
            <Card key={agent.name} className="bg-card border-border hover:border-primary/30 transition-colors duration-200">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-sans font-semibold text-foreground">
                  {agent.name}
                </CardTitle>
                <Badge
                  variant="secondary"
                  className={`font-sans text-xs ${
                    agent.status === 'Available'
                      ? 'bg-primary/15 text-primary'
                      : 'bg-secondary text-muted-foreground'
                  }`}
                >
                  {agent.status}
                </Badge>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground font-sans">{agent.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
