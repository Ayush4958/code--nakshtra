'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { fetchApi } from '@/lib/api-client';
import { CreateWorkflowDialog } from '@/components/dashboard/create-workflow-dialog';

interface Workflow {
  id: string;
  name: string;
  description: string | null;
  trigger: string;
  status: string;
  createdAt: string;
}

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const router = useRouter();

  const loadWorkflows = useCallback(async () => {
    try {
      const data = await fetchApi<{ workflows: Workflow[] }>('/api/workflows');
      setWorkflows(data.workflows);
    } catch (error) {
      console.error('Failed to load workflows:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWorkflows();
  }, [loadWorkflows]);

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this workflow?')) return;
    
    setDeleting(id);
    try {
      await fetchApi(`/api/workflows/${id}`, { method: 'DELETE' });
      setWorkflows((prev) => prev.filter((w) => w.id !== id));
    } catch (error) {
      console.error('Failed to delete workflow:', error);
      alert('Failed to delete workflow');
    } finally {
      setDeleting(null);
    }
  }

  async function handleToggleStatus(workflow: Workflow) {
    const newStatus = workflow.status === 'active' ? 'draft' : 'active';
    try {
      const data = await fetchApi<{ workflow: Workflow }>(`/api/workflows/${workflow.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      setWorkflows((prev) => prev.map((w) => (w.id === workflow.id ? data.workflow : w)));
    } catch (error) {
      console.error('Failed to toggle status:', error);
      alert('Failed to update workflow status');
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Workflows</h1>
          <p className="text-muted-foreground font-sans mt-1">
            Automate tasks and connect multiple agents together.
          </p>
        </div>
        <Button
          onClick={() => setDialogOpen(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90 font-sans cursor-pointer font-semibold"
        >
          + New Workflow
        </Button>
      </div>

      <CreateWorkflowDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreated={loadWorkflows}
      />

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : workflows.length === 0 ? (
        <Card className="bg-secondary/50 border-dashed border-border flex flex-col items-center justify-center h-64">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <h3 className="text-xl font-heading font-semibold text-foreground mb-2">No workflows found</h3>
          <p className="text-muted-foreground font-sans max-w-md text-center mb-6">
            Create your first workflow to automate sequences with your AI agents.
          </p>
          <Button
            onClick={() => setDialogOpen(true)}
            variant="outline"
            className="border-primary/50 text-primary hover:bg-primary/10 cursor-pointer font-sans"
          >
            Create Workflow
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workflows.map((workflow) => (
            <Card
              key={workflow.id}
              className="bg-card border-border hover:border-primary/30 transition-colors duration-200 flex flex-col"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-sans font-semibold text-foreground truncate max-w-[160px]">
                  {workflow.name}
                </CardTitle>
                <Badge
                  variant="secondary"
                  className={`font-sans text-xs shrink-0 ${
                    workflow.status === 'active'
                      ? 'bg-green-500/15 text-green-400'
                      : 'bg-secondary text-muted-foreground'
                  }`}
                >
                  {workflow.status}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4 flex-1 flex flex-col">
                <div className="flex-1">
                  <Badge variant="outline" className="text-[10px] font-sans border-border text-muted-foreground mb-2">
                    Trigger: {workflow.trigger}
                  </Badge>
                  {workflow.description && (
                    <p className="text-sm text-muted-foreground font-sans line-clamp-3">
                      {workflow.description}
                    </p>
                  )}
                </div>
                
                {/* Actions */}
                <div className="flex gap-2 pt-2 border-t border-border/50">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push(`/dashboard/workflows/${workflow.id}`)}
                    className="flex-1 text-xs font-sans cursor-pointer border-primary/30 text-primary hover:bg-primary/10"
                  >
                    Edit Flow
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleStatus(workflow)}
                    className={`flex-1 text-xs font-sans cursor-pointer ${
                      workflow.status === 'active'
                        ? 'border-border text-muted-foreground hover:text-foreground'
                        : 'border-green-500/30 text-green-400 hover:bg-green-500/10'
                    }`}
                  >
                    {workflow.status === 'active' ? 'Draft' : 'Activate'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(workflow.id)}
                    disabled={deleting === workflow.id}
                    className="text-xs font-sans border-destructive/30 text-destructive hover:bg-destructive/10 cursor-pointer"
                  >
                    {deleting === workflow.id ? '...' : 'Delete'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
