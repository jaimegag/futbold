import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { ImportDialog } from './ImportDialog';
import { ImportHistoryTable } from './ImportHistoryTable';
import { importsApi } from '@/api/imports';
import { queryKeys } from '@/lib/queryKeys';

export function ImportPage() {
  const [open, setOpen] = useState(false);
  const { data: importLog = [] } = useQuery({
    queryKey: queryKeys.imports.log(),
    queryFn: importsApi.listLog,
  });

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">CSV Import</h1>
        <Button onClick={() => setOpen(true)}>New Import</Button>
      </div>
      <p className="text-muted-foreground text-sm mb-8">
        Upload a SubTime CSV export to import player stats and match events.
      </p>

      <section>
        <h2 className="text-lg font-semibold mb-4">Import History</h2>
        <ImportHistoryTable entries={importLog} />
      </section>

      <ImportDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
