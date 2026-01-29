import { format } from "date-fns";
import { Lock, Unlock, FileText } from "lucide-react";
import { useLogs } from "@/hooks/use-logs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

export function LogsTable() {
  const { data: logs, isLoading } = useLogs();

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-12 w-full rounded-lg bg-muted/50" />
        <Skeleton className="h-12 w-full rounded-lg bg-muted/30" />
        <Skeleton className="h-12 w-full rounded-lg bg-muted/10" />
      </div>
    );
  }

  if (!logs?.length) {
    return (
      <div className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-xl bg-muted/5">
        <p>No encryption history yet.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/5 bg-black/20 overflow-hidden backdrop-blur-sm">
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="w-[180px]">Timestamp</TableHead>
            <TableHead>Filename</TableHead>
            <TableHead>Operation</TableHead>
            <TableHead className="text-right">Size</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.map((log) => (
            <TableRow key={log.id} className="border-border/50 hover:bg-muted/10 transition-colors">
              <TableCell className="font-mono text-xs text-muted-foreground">
                {log.timestamp ? format(new Date(log.timestamp), "MMM dd, HH:mm:ss") : "-"}
              </TableCell>
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary/70" />
                  <span className="truncate max-w-[200px] md:max-w-[300px]">{log.fileName}</span>
                </div>
              </TableCell>
              <TableCell>
                <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  log.operation === "encrypt" 
                    ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" 
                    : "bg-green-500/10 text-green-400 border border-green-500/20"
                }`}>
                  {log.operation === "encrypt" ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  {log.operation.toUpperCase()}
                </div>
              </TableCell>
              <TableCell className="text-right font-mono text-xs text-muted-foreground">
                {(log.fileSize / 1024).toFixed(2)} KB
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
