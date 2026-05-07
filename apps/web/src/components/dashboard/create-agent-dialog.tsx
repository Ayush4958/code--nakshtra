'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { fetchApi } from '@/lib/api-client';

interface CreateAgentDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const AGENT_TYPES = [
  { value: 'customer_support', label: 'Customer Support' },
  { value: 'inventory', label: 'Inventory Manager' },
  { value: 'custom', label: 'Custom Agent' },
];

export function CreateAgentDialog({ open, onClose, onCreated }: CreateAgentDialogProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState('custom');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Agent name is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await fetchApi('/api/agents', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          type,
          description: description.trim() || undefined,
        }),
      });

      // Reset form
      setName('');
      setType('custom');
      setDescription('');
      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create agent');
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-md mx-4 rounded-xl border border-border bg-card p-6 shadow-2xl animate-in fade-in-0 zoom-in-95 duration-200">
        <h2 className="text-xl font-heading text-foreground mb-1">Create New Agent</h2>
        <p className="text-sm text-muted-foreground font-sans mb-6">
          Configure and deploy an autonomous AI agent.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-2">
            <Label className="font-sans text-foreground">Agent Name</Label>
            <Input
              id="agent-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Support Bot Alpha"
              className="bg-secondary border-border text-foreground placeholder:text-muted-foreground font-sans"
            />
          </div>

          {/* Type */}
          <div className="space-y-2">
            <Label className="font-sans text-foreground">Agent Type</Label>
            <div className="grid grid-cols-3 gap-2">
              {AGENT_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setType(t.value)}
                  className={`rounded-lg border px-3 py-2 text-xs font-sans transition-all duration-200 cursor-pointer ${
                    type === t.value
                      ? 'border-primary bg-primary/15 text-primary font-semibold'
                      : 'border-border bg-secondary text-muted-foreground hover:border-primary/30'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label className="font-sans text-foreground">Description (optional)</Label>
            <textarea
              id="agent-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What should this agent do?"
              rows={3}
              className="w-full rounded-md bg-secondary border border-border text-foreground placeholder:text-muted-foreground font-sans text-sm px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm text-destructive font-sans">{error}</p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-border text-muted-foreground hover:text-foreground font-sans cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 font-sans font-semibold cursor-pointer"
            >
              {loading ? 'Creating...' : 'Create Agent'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
