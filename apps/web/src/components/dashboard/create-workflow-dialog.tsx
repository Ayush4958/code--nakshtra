'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { fetchApi } from '@/lib/api-client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface CreateWorkflowDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreateWorkflowDialog({ open, onClose, onCreated }: CreateWorkflowDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Workflow name is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await fetchApi('/api/workflows', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
        }),
      });
      setName('');
      setDescription('');
      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create workflow');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-foreground font-heading">Create Workflow</DialogTitle>
          <DialogDescription className="text-muted-foreground font-sans">
            Set up a new automated sequence for your AI agents.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-foreground font-sans text-sm">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="e.g., Customer Onboarding"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-secondary/50 border-border text-foreground font-sans"
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-foreground font-sans text-sm">
              Description <span className="text-muted-foreground font-normal">(Optional)</span>
            </Label>
            <Input
              id="description"
              placeholder="What does this workflow do?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-secondary/50 border-border text-foreground font-sans"
              disabled={loading}
            />
          </div>

          {error && <p className="text-sm text-destructive font-sans">{error}</p>}

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="border-border text-foreground hover:bg-secondary cursor-pointer font-sans"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer font-sans"
            >
              {loading ? 'Creating...' : 'Create Workflow'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
