'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { fetchApi } from '@/lib/api-client';
import { CreateAgentDialog } from '@/components/dashboard/create-agent-dialog';

interface Agent {
  id: string;
  name: string;
  type: string;
  description: string | null;
  status: string;
  createdAt: string;
}

const TYPE_LABELS: Record<string, string> = {
  customer_support: 'Customer Support',
  inventory: 'Inventory Manager',
  custom: 'Custom Agent',
};

const STATUS_STYLES: Record<string, string> = {
  active: 'bg-green-500/15 text-green-400',
  inactive: 'bg-secondary text-muted-foreground',
  error: 'bg-destructive/15 text-destructive',
};

const AGENT_TEMPLATES = [
  { name: 'Customer Support', desc: 'Handle inquiries, tickets, and complaints autonomously', status: 'Available' },
  { name: 'Inventory Manager', desc: 'Track stock levels, predict demand, and auto-reorder', status: 'Available' },
  { name: 'Marketing Assistant', desc: 'Schedule posts, analyze engagement, and optimize campaigns', status: 'Coming Soon' },
  { name: 'Financial Analyst', desc: 'Monitor expenses, generate reports, and forecast revenue', status: 'Coming Soon' },
  { name: 'HR Coordinator', desc: 'Screen applicants, schedule interviews, and onboard hires', status: 'Coming Soon' },
  { name: 'Custom Agent', desc: 'Build a custom agent tailored to your specific needs', status: 'Available' },
];

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const router = useRouter();

  const loadAgents = useCallback(async () => {
    try {
      const data = await fetchApi<{ agents: Agent[] }>('/api/agents');
      setAgents(data.agents);
    } catch (err) {
      console.error('Failed to load agents:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAgents();
  }, [loadAgents]);

  async function handleDelete(id: string) {
    setDeleting(id);
    try {
      await fetchApi(`/api/agents/${id}`, { method: 'DELETE' });
      loadAgents();
    } catch (err) {
      console.error('Failed to delete agent:', err);
    } finally {
      setDeleting(null);
    }
  }

  async function handleToggleStatus(agent: Agent) {
    const newStatus = agent.status === 'active' ? 'inactive' : 'active';
    try {
      await fetchApi(`/api/agents/${agent.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus }),
      });
      loadAgents();
    } catch (err) {
      console.error('Failed to update agent:', err);
    }
  }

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
        <Button
          onClick={() => setDialogOpen(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-semibold cursor-pointer"
        >
          + New Agent
        </Button>
      </div>

      {/* Create Agent Dialog */}
      <CreateAgentDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreated={loadAgents}
      />

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Agent List */}
      {!loading && agents.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-heading text-foreground">
            Your Agents ({agents.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent) => (
              <Card
                key={agent.id}
                className="bg-card border-border hover:border-primary/30 transition-colors duration-200"
              >
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-sans font-semibold text-foreground truncate max-w-[160px]">
                    {agent.name}
                  </CardTitle>
                  <Badge
                    variant="secondary"
                    className={`font-sans text-xs shrink-0 ${
                      STATUS_STYLES[agent.status] || STATUS_STYLES.inactive
                    }`}
                  >
                    {agent.status}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground/60 font-sans">
                      {TYPE_LABELS[agent.type] || agent.type}
                    </p>
                    {agent.description && (
                      <p className="text-xs text-muted-foreground font-sans mt-1 line-clamp-2">
                        {agent.description}
                      </p>
                    )}
                  </div>
                  <p className="text-[10px] text-muted-foreground/40 font-sans">
                    Created {new Date(agent.createdAt).toLocaleDateString()}
                  </p>
                  {/* Actions */}
                  <div className="flex gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/dashboard/agents/${agent.id}/chat`)}
                      className="flex-1 text-xs font-sans cursor-pointer border-primary/30 text-primary hover:bg-primary/10"
                    >
                      💬 Chat
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleStatus(agent)}
                      className={`flex-1 text-xs font-sans cursor-pointer ${
                        agent.status === 'active'
                          ? 'border-green-500/30 text-green-400 hover:bg-green-500/10'
                          : 'border-border text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {agent.status === 'active' ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(agent.id)}
                      disabled={deleting === agent.id}
                      className="text-xs font-sans border-destructive/30 text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      {deleting === agent.id ? '...' : 'Delete'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && agents.length === 0 && (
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
            <Button
              onClick={() => setDialogOpen(true)}
              className="mt-6 bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-semibold cursor-pointer"
            >
              Create Your First Agent
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Agent Types Preview */}
      <div>
        <h3 className="text-lg font-heading text-foreground mb-4">Available Agent Types</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {AGENT_TEMPLATES.map((agent) => (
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
