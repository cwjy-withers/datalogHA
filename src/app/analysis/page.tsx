import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import db from "@/lib/db";
import { situationsAge0to6, situationsAge7to18, frequencyOptions } from "@/lib/schemas";
import { AnalysisPageClient } from "@/components/analysis/AnalysisPageClient";

export const dynamic = "force-dynamic";

async function getRawSessions() {
  try {
    const sessions = await db.session.findMany({
      include: { patient: true },
      orderBy: { createdAt: "desc" },
    });
    // Serialize dates for client component
    return sessions.map((s) => ({
      ...s,
      date: s.date.toISOString(),
      createdAt: s.createdAt.toISOString(),
      patient: { customId: s.patient.customId },
    }));
  } catch (error) {
    console.error("Failed to fetch sessions:", error);
    return [];
  }
}

export default async function AnalysisPage() {
  const sessions = await getRawSessions();

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="space-y-1">
        <h1 className="text-4xl font-bold tracking-tight text-on-surface">Resultatanalys</h1>
        <p className="text-body-md text-on-surface-variant">
          Aggregerad statistik från alla registrerade sessioner.
        </p>
      </div>

      <AnalysisPageClient
        sessions={sessions}
        situationsAge0to6={situationsAge0to6}
        situationsAge7to18={situationsAge7to18}
        frequencyOptions={frequencyOptions}
      />
    </div>
  );
}
