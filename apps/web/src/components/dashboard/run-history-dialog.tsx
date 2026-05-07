'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { fetchApi } from '@/lib/api-client';

interface WorkflowRun {
  id: string;
  status: string;
  logs: any[];
  startedAt: string;
  completedAt: string | null;
}

interface RunHistoryDialogProps {
  workflowId: string;
  open: boolean;
  onClose: () => void;
}

export function RunHistoryDialog({ workflowId, open, onClose }: RunHistoryDialogProps) {
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRun, setSelectedRun] = useState<WorkflowRun | null>(null);

  useEffect(() => {
    if (open) {
      loadRuns();
    } else {
      setSelectedRun(null);
    }
  }, [open, workflowId]);

  // Poll for updates if viewing a running execution
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (selectedRun && selectedRun.status === 'running') {
      interval = setInterval(async () => {
        try {
          const data = await fetchApi<{ run: WorkflowRun }>(`/api/workflows/runs/${selectedRun.id}`);
          setSelectedRun(data.run);
          // Also update the item in the list
          setRuns(prev => prev.map(r => r.id === data.run.id ? data.run : r));
        } catch (e) {
          console.error(e);
        }
      }, 2000); // poll every 2 seconds
    }
    return () => clearInterval(interval);
  }, [selectedRun]);

  async function loadRuns() {
    setLoading(true);
    try {
      const data = await fetchApi<{ runs: WorkflowRun[] }>(`/api/workflows/${workflowId}/runs`);
      setRuns(data.runs);
    } catch (err) {
      console.error('Failed to load runs', err);
    } finally {
      setLoading(false);
    }
  }

  function formatDate(iso: string) {
    const d = new Date(iso);
    return d.toLocaleString();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] bg-card border-border h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-foreground font-heading">
            {selectedRun ? 'Execution Details' : 'Run History'}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto mt-4">
          {loading && !runs.length ? (
            <div className="flex justify-center p-8">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : selectedRun ? (
            <div className="space-y-4 h-full flex flex-col">
              <div className="flex items-center gap-4 border-b border-border pb-4">
                <button
                  onClick={() => setSelectedRun(null)}
                  className="text-muted-foreground hover:text-foreground text-sm font-sans"
                >
                  ← Back to list
                </button>
                <Badge
                  className={
                    selectedRun.status === 'completed'
                      ? 'bg-green-500/15 text-green-400'
                      : selectedRun.status === 'failed'
                      ? 'bg-destructive/15 text-destructive'
                      : 'bg-blue-500/15 text-blue-400 animate-pulse'
                  }
                >
                  {selectedRun.status}
                </Badge>
                <span className="text-xs text-muted-foreground font-sans">
                  Started: {formatDate(selectedRun.startedAt)}
                </span>
              </div>
              <div className="bg-secondary/50 rounded-lg p-4 font-mono text-sm flex-1 overflow-y-auto border border-border">
                {selectedRun.logs.length === 0 ? (
                  <p className="text-muted-foreground italic">Waiting for logs...</p>
                ) : (
                  selectedRun.logs.map((log: any, idx: number) => (
                    <div key={idx} className="mb-2 pb-2 border-b border-border/50 last:border-0 text-foreground">
                      <span className="text-muted-foreground text-xs block mb-1">
                        [{new Date(parseFloat(log.timestamp) * 1000).toISOString().split('T')[1].slice(0, 8)}]
                      </span>
                      <span className="whitespace-pre-wrap leading-relaxed">{log.message}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : runs.length === 0 ? (
            <div className="text-center text-muted-foreground font-sans p-8">
              No executions found for this workflow.
            </div>
          ) : (
            <div className="space-y-2">
              {runs.map((run) => (
                <div
                  key={run.id}
                  onClick={() => setSelectedRun(run)}
                  className="flex items-center justify-between p-4 rounded-lg border border-border bg-secondary/30 hover:bg-secondary cursor-pointer transition-colors"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-sans font-medium text-foreground">
                      Run {run.id.split('-')[0]}
                    </span>
                    <span className="text-xs text-muted-foreground font-sans">
                      {formatDate(run.startedAt)}
                    </span>
                  </div>
                  <Badge
                    className={
                      run.status === 'completed'
                        ? 'bg-green-500/15 text-green-400'
                        : run.status === 'failed'
                        ? 'bg-destructive/15 text-destructive'
                        : 'bg-blue-500/15 text-blue-400'
                    }
                  >
                    {run.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
