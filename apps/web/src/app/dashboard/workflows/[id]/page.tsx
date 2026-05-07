'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { fetchApi } from '@/lib/api-client';
import { WorkflowBuilder } from '@/components/dashboard/workflow-builder';

interface Workflow {
  id: string;
  name: string;
  status: string;
  steps: any;
}

export default function WorkflowEditorPage() {
  const params = useParams();
  const router = useRouter();
  const workflowId = params.id as string;

  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadWorkflow() {
      try {
        const data = await fetchApi<{ workflow: Workflow }>(`/api/workflows/${workflowId}`);
        setWorkflow(data.workflow);
      } catch (err) {
        setError('Workflow not found');
      } finally {
        setLoading(false);
      }
    }
    loadWorkflow();
  }, [workflowId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-10rem)]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !workflow) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-10rem)] gap-4">
        <p className="text-muted-foreground font-sans">{error || 'Workflow not found'}</p>
        <Button onClick={() => router.push('/dashboard/workflows')} variant="outline" className="cursor-pointer">
          ← Back to Workflows
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push('/dashboard/workflows')}
          className="text-muted-foreground hover:text-foreground cursor-pointer"
        >
          ←
        </Button>
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">{workflow.name}</h1>
          <p className="text-sm text-muted-foreground font-sans">
            Visual editor for your workflow sequence.
          </p>
        </div>
      </div>

      {/* Editor */}
      <WorkflowBuilder
        workflowId={workflow.id}
        initialData={Array.isArray(workflow.steps) && workflow.steps.length === 0 ? undefined : workflow.steps}
      />
    </div>
  );
}
