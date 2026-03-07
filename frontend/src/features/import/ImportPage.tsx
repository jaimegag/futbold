import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ImportDialog } from './ImportDialog';

export function ImportPage() {
  const [open, setOpen] = useState(false);

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">CSV Import</h1>
        <Button onClick={() => setOpen(true)}>New Import</Button>
      </div>
      <p className="text-muted-foreground text-sm">
        Upload a SubTime CSV export to import player stats and match events.
      </p>
      <ImportDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
