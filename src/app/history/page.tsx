import { SessionsTable } from "@/components/SessionsTable";
import db from "@/lib/db";

// Force dynamic rendering to fetch fresh data
export const dynamic = 'force-dynamic';

async function getSessions() {
  try {
    const sessions = await db.session.findMany({
      orderBy: { createdAt: 'desc' },
      include: { patient: true },
    });

    const patientCounts: Record<string, number> = {};
    const reversed = [...sessions].reverse();
    reversed.forEach(s => {
      patientCounts[s.patientId] = (patientCounts[s.patientId] || 0) + 1;
      (s as any).sessionNumber = patientCounts[s.patientId];
    });

    sessions.forEach(s => {
      (s as any).totalSessions = patientCounts[s.patientId];
    });

    return sessions;
  } catch (error) {
    console.error("Failed to fetch sessions:", error);
    return [];
  }
}

export default async function HistoryPage() {
  const sessions = await getSessions();

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h2 className="text-4xl font-bold text-on-surface mb-2">Historik</h2>
        <p className="text-body-md text-on-surface-variant">Fullständig lista över alla tidigare registrerade sessioner.</p>
      </div>

      <div className="bg-surface border border-outline-variant rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-primary/20 flex justify-between items-center bg-primary/5">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 bg-primary rounded-full"></div>
            <h3 className="text-md font-bold text-on-surface">Alla Sessioner</h3>
          </div>
          <div className="flex gap-2 text-primary font-medium text-sm">
            Totalt {sessions.length} sessioner
          </div>
        </div>
        <SessionsTable sessions={sessions.map(s => ({ ...s, date: s.date.toISOString() }))} />
      </div>
    </div>
  );
}
