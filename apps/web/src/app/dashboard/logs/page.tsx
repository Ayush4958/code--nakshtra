import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function LogsPage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-heading text-foreground tracking-tight">
          Activity Logs
        </h2>
        <p className="text-muted-foreground font-sans mt-1">
          Monitor all agent and workflow activity in real-time.
        </p>
      </div>

      {/* Empty State */}
      <Card className="bg-card border-border">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/>
            </svg>
          </div>
          <h3 className="text-lg font-heading text-foreground mb-1">No activity yet</h3>
          <p className="text-sm text-muted-foreground font-sans max-w-sm">
            Logs will appear here once your agents start executing tasks. Every action is tracked with timestamps and status.
          </p>
        </CardContent>
      </Card>

      {/* Log Format Preview */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-heading text-foreground">
            Log Format Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 font-mono text-xs">
            {[
              { time: '00:00:00', level: 'INFO', msg: 'Agent initialized — Customer Support v1.0', color: 'text-primary' },
              { time: '00:00:01', level: 'INFO', msg: 'Connecting to data sources...', color: 'text-primary' },
              { time: '00:00:02', level: 'OK', msg: 'All connections established', color: 'text-green-400' },
              { time: '00:00:03', level: 'INFO', msg: 'Listening for incoming events...', color: 'text-primary' },
              { time: '00:01:15', level: 'TASK', msg: 'New ticket #1042 — Processing customer inquiry', color: 'text-blue-400' },
              { time: '00:01:16', level: 'OK', msg: 'Ticket #1042 resolved — Auto-response sent', color: 'text-green-400' },
            ].map((log, i) => (
              <div key={i} className="flex gap-3 px-3 py-1.5 rounded bg-secondary/50">
                <span className="text-muted-foreground shrink-0">{log.time}</span>
                <span className={`shrink-0 w-10 ${log.color}`}>[{log.level}]</span>
                <span className="text-foreground/80">{log.msg}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
