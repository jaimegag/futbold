import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { PageShell } from '@/components/layout/PageShell';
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
    <PageShell
      title="CSV Import"
      maxWidth="max-w-6xl"
      actions={<Button onClick={() => setOpen(true)}>New Import</Button>}
    >
      <p className="text-muted-foreground text-sm mb-8">
        Upload a SubTime CSV export to import player stats and match events.
      </p>

      <section>
        <h2 className="text-lg font-semibold mb-4">Import History</h2>
        <ImportHistoryTable entries={importLog} />
      </section>

      <ImportDialog open={open} onOpenChange={setOpen} />
    </PageShell>
  );
}
