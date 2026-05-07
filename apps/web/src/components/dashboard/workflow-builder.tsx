'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { AgentNode, TriggerNode } from './nodes/agent-node';
import { Button } from '@/components/ui/button';
import { fetchApi } from '@/lib/api-client';
import { RunHistoryDialog } from './run-history-dialog';

const initialNodes: Node[] = [
  {
    id: 'trigger-1',
    type: 'triggerNode',
    position: { x: 250, y: 50 },
    data: { label: 'Manual Trigger' },
  },
];

interface WorkflowBuilderProps {
  workflowId: string;
  initialData?: any;
}

export function WorkflowBuilder({ workflowId, initialData }: WorkflowBuilderProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialData?.nodes || initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialData?.edges || []);
  const [saving, setSaving] = useState(false);
  const [agents, setAgents] = useState<any[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  const nodeTypes = useMemo(() => ({ agentNode: AgentNode, triggerNode: TriggerNode }), []);

  useEffect(() => {
    // Fetch available agents to use in the workflow
    async function loadAgents() {
      try {
        const data = await fetchApi<{ agents: any[] }>('/api/agents');
        setAgents(data.agents);
      } catch (err) {
        console.error('Failed to load agents', err);
      }
    }
    loadAgents();
  }, []);

  const onConnect = useCallback((params: Connection | Edge) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const addAgentNode = (agent: any) => {
    const newNode: Node = {
      id: `agent-${Date.now()}`,
      type: 'agentNode',
      position: { x: 250, y: nodes.length * 150 + 100 },
      data: {
        agentId: agent.id,
        agentName: agent.name,
        instruction: 'Process the input data',
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const steps = {
        nodes,
        edges,
      };
      await fetchApi(`/api/workflows/${workflowId}`, {
        method: 'PUT',
        body: JSON.stringify({ steps }),
      });
      alert('Workflow saved successfully!');
    } catch (err) {
      alert('Failed to save workflow');
    } finally {
      setSaving(false);
    }
  };

  const handleRun = async () => {
    try {
      await fetchApi(`/api/workflows/${workflowId}/execute`, {
        method: 'POST',
      });
      setHistoryOpen(true);
    } catch (err) {
      alert('Failed to execute workflow');
    }
  };

  return (
    <div className="flex h-[calc(100vh-10rem)] bg-background border border-border rounded-xl overflow-hidden shadow-sm">
      {/* Sidebar Toolbar */}
      <div className="w-64 border-r border-border bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <h3 className="font-heading font-semibold text-foreground">Toolbox</h3>
          <p className="text-xs text-muted-foreground font-sans mt-1">
            Click to add nodes to canvas
          </p>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div>
            <h4 className="text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Your Agents
            </h4>
            <div className="space-y-2">
              {agents.map((agent) => (
                <div
                  key={agent.id}
                  onClick={() => addAgentNode(agent)}
                  className="p-3 rounded-lg border border-border bg-secondary/50 hover:bg-secondary hover:border-primary/50 cursor-pointer transition-colors flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                      <path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
                    </svg>
                  </div>
                  <div className="truncate">
                    <p className="text-sm font-sans font-medium text-foreground truncate">{agent.name}</p>
                    <p className="text-[10px] text-muted-foreground font-sans capitalize">{agent.type}</p>
                  </div>
                </div>
              ))}
              {agents.length === 0 && (
                <p className="text-sm text-muted-foreground font-sans italic">No agents found.</p>
              )}
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-border space-y-2">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-sans cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Workflow'}
          </Button>
          <Button
            onClick={handleRun}
            variant="outline"
            className="w-full border-green-500/50 text-green-500 hover:bg-green-500/10 font-sans cursor-pointer"
          >
            ▶ Run Now
          </Button>
          <Button
            onClick={() => setHistoryOpen(true)}
            variant="ghost"
            className="w-full text-muted-foreground hover:text-foreground font-sans cursor-pointer mt-2"
          >
            View Run History
          </Button>
        </div>
      </div>

      <RunHistoryDialog
        workflowId={workflowId}
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
      />

      {/* Canvas */}
      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          className="bg-secondary/30"
        >
          <Background color="#555" gap={16} />
          <Controls 
            className="flex flex-col overflow-hidden rounded-md border border-border shadow-md bg-card [&>button]:bg-card [&>button]:text-foreground [&>button]:border-b [&>button]:border-border hover:[&>button]:bg-secondary [&>button]:fill-foreground [&>button:last-child]:border-b-0" 
          />
          <MiniMap 
            className="bg-card border border-border rounded-md overflow-hidden" 
            maskColor="rgba(0,0,0,0.7)" 
            nodeColor="#4ade80"
          />
        </ReactFlow>
      </div>
    </div>
  );
}
