import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function WorkflowsPage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-heading text-foreground tracking-tight">
            Workflows
          </h2>
          <p className="text-muted-foreground font-sans mt-1">
            Design and manage automated multi-step processes.
          </p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-semibold cursor-pointer">
          + New Workflow
        </Button>
      </div>

      {/* Empty State */}
      <Card className="bg-card border-border border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
              <rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>
            </svg>
          </div>
          <h3 className="text-lg font-heading text-foreground mb-1">No workflows yet</h3>
          <p className="text-sm text-muted-foreground font-sans max-w-sm">
            Workflows let you chain multiple agents and actions together. Build complex automations with a simple visual builder.
          </p>
          <Button className="mt-6 bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-semibold cursor-pointer">
            Create Your First Workflow
          </Button>
        </CardContent>
      </Card>

      {/* Workflow Templates */}
      <div>
        <h3 className="text-lg font-heading text-foreground mb-4">Workflow Templates</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              name: 'Customer Onboarding',
              desc: 'Automate welcome emails, account setup, and first-touch support',
              steps: 4,
            },
            {
              name: 'Order Fulfillment',
              desc: 'Process orders, update inventory, notify customers, and track shipping',
              steps: 6,
            },
            {
              name: 'Lead Qualification',
              desc: 'Score leads, send follow-ups, and route to sales representatives',
              steps: 3,
            },
            {
              name: 'Report Generation',
              desc: 'Collect data, analyze trends, generate reports, and distribute',
              steps: 5,
            },
          ].map((template) => (
            <Card key={template.name} className="bg-card border-border hover:border-primary/30 transition-colors duration-200 cursor-pointer">
              <CardHeader>
                <CardTitle className="text-sm font-sans font-semibold text-foreground">
                  {template.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground font-sans mb-3">{template.desc}</p>
                <div className="flex items-center gap-2">
                  {Array.from({ length: template.steps }).map((_, i) => (
                    <div key={i} className="flex items-center">
                      <div className="w-6 h-6 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
                        <span className="text-[10px] text-primary font-sans font-semibold">{i + 1}</span>
                      </div>
                      {i < template.steps - 1 && (
                        <div className="w-4 h-[2px] bg-border" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
