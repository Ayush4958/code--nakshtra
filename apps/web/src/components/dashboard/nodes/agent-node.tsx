import { Handle, Position } from '@xyflow/react';

export function AgentNode({ data }: { data: any }) {
  return (
    <div className="bg-card border-2 border-primary/50 rounded-xl min-w-[200px] shadow-lg overflow-hidden">
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-primary" />
      
      <div className="bg-primary/10 px-4 py-2 border-b border-primary/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
            <path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>
          </svg>
          <span className="text-sm font-heading font-semibold text-foreground">
            {data.agentName || 'Select Agent'}
          </span>
        </div>
      </div>
      
      <div className="p-4 space-y-2">
        <div className="text-xs font-sans text-muted-foreground">
          <span className="block mb-1">Instruction Prompt:</span>
          <p className="bg-secondary p-2 rounded-md border border-border line-clamp-2">
            {data.instruction || 'No instructions provided.'}
          </p>
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-primary" />
    </div>
  );
}

export function TriggerNode({ data }: { data: any }) {
  return (
    <div className="bg-card border-2 border-green-500/50 rounded-xl min-w-[200px] shadow-lg overflow-hidden">
      <div className="bg-green-500/10 px-4 py-2 border-b border-green-500/20 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
        </svg>
        <span className="text-sm font-heading font-semibold text-foreground">
          {data.label || 'Workflow Trigger'}
        </span>
      </div>
      <div className="p-4">
        <p className="text-xs text-muted-foreground font-sans">
          This is where the workflow begins.
        </p>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-green-500" />
    </div>
  );
}
