"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Search, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SessionDetailSheet, type SessionDetail } from "@/components/SessionDetailSheet";
import { formatHHMM } from "@/lib/time";
import { cn } from "@/lib/utils";

interface Props {
  sessions: SessionDetail[];
}

export function SessionsTable({ sessions }: Props) {
  const [selected, setSelected] = useState<SessionDetail | null>(null);
  const [filterQuery, setFilterQuery] = useState("");

  const filteredSessions = sessions.filter((s) =>
    s.patient.customId.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="px-6 py-2 border-b border-outline-variant flex justify-between items-center bg-surface-bright">
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-outline" />
          <Input
            type="search"
            placeholder="Filtrera i listan..."
            className="pl-9 bg-surface border-outline-variant text-sm h-9"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
          />
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-surface-container-lowest border-b border-outline-variant hover:bg-transparent">
              <TableHead className="px-6 py-3 font-medium text-on-surface-variant text-xs uppercase tracking-wider">Patient ID</TableHead>
              <TableHead className="px-6 py-3 font-medium text-on-surface-variant text-xs uppercase tracking-wider">Datum</TableHead>
              <TableHead className="px-6 py-3 font-medium text-on-surface-variant text-xs uppercase tracking-wider">Session</TableHead>
              <TableHead className="px-6 py-3 font-medium text-on-surface-variant text-xs uppercase tracking-wider">HNS Grad (V/H)</TableHead>
              <TableHead className="px-6 py-3 font-medium text-on-surface-variant text-xs uppercase tracking-wider text-right">Åtgärd</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="text-sm text-on-surface divide-y divide-outline-variant">
            {filteredSessions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-on-surface-variant">
                  Inga sessioner hittades.
                </TableCell>
              </TableRow>
            ) : (
              filteredSessions.map((session) => (
                <TableRow
                  key={session.id}
                  className="cursor-pointer hover:bg-surface-container-lowest transition-colors group"
                  onClick={() => setSelected(session)}
                >
                  <td className="px-6 py-4 font-bold">{session.patient.customId}</td>
                  <td className="px-6 py-4 text-on-surface-variant">
                    {format(new Date(session.date), "yyyy-MM-dd HH:mm")}
                  </td>
                  <td className="px-6 py-4 text-on-surface-variant">
                    {session.sessionNumber ? `${session.sessionNumber} av ${session.totalSessions}` : "-"}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3 whitespace-nowrap">
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold tracking-tight shadow-sm border shrink-0",
                        session.hnsGradeLeft 
                          ? "bg-primary-container text-on-primary-container border-primary/20" 
                          : "bg-surface-variant text-on-surface-variant border-transparent"
                      )}>
                        {session.hnsGradeLeft || "-"}
                      </span>
                      <span className="text-outline-variant font-medium">/</span>
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold tracking-tight shadow-sm border shrink-0",
                        session.hnsGradeRight 
                          ? "bg-error-container text-on-error-container border-error/20" 
                          : "bg-surface-variant text-on-surface-variant border-transparent"
                      )}>
                        {session.hnsGradeRight || "-"}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-primary hover:text-primary/80 font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 justify-end ml-auto">
                      Visa Detaljer
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </td>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <SessionDetailSheet session={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
