import Link from "next/link";
import { Plus, Calendar, Clock, CheckCircle, TrendingUp, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SessionsTable } from "@/components/SessionsTable";
import db from "@/lib/db";
import { startOfDay } from "date-fns";

// Force dynamic rendering to fetch fresh data
export const dynamic = 'force-dynamic';

async function getDashboardData() {
  try {
    const today = startOfDay(new Date());
    
    const [sessions, sessionsToday, totalPatients] = await Promise.all([
      db.session.findMany({
        orderBy: { createdAt: 'desc' },
        include: { patient: true },
      }),
      db.session.count({
        where: { date: { gte: today } }
      }),
      db.patient.count()
    ]);

    // Calculate session numbers per patient for display logic
    const patientCounts: Record<string, number> = {};
    const reversed = [...sessions].reverse();
    reversed.forEach(s => {
      patientCounts[s.patientId] = (patientCounts[s.patientId] || 0) + 1;
      (s as any).sessionNumber = patientCounts[s.patientId];
    });

    sessions.forEach(s => {
      (s as any).totalSessions = patientCounts[s.patientId];
    });

    return {
      sessions,
      sessionsToday,
      totalPatients
    };
  } catch (error) {
    console.error("Failed to fetch dashboard data:", error);
    return {
      sessions: [],
      sessionsToday: 0,
      totalPatients: 0
    };
  }
}

export default async function Home() {
  const { sessions, sessionsToday, totalPatients } = await getDashboardData();

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Page Header & CTA */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-bold text-on-surface mb-2">Översikt</h2>
          <p className="text-body-md text-on-surface-variant">Klinisk sammanfattning och senaste patientinteraktioner.</p>
        </div>
        <Link href="/new-session">
          <Button className="flex items-center gap-2 bg-primary text-on-primary py-2.5 px-6 rounded-md hover:bg-primary/90 transition-colors shadow-sm h-auto font-bold">
            <Plus className="w-5 h-5" />
            Starta Ny Session
          </Button>
        </Link>
      </div>

      {/* Compact Bento Grid Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1: Dagens Sessioner */}
        <div className="bg-surface border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-3">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Dagens Sessioner</span>
            <Calendar className="w-4 h-4 text-primary" />
          </div>
          <div>
            <span className="text-2xl font-bold text-on-surface">{sessionsToday}</span>
            <p className="text-[11px] text-on-surface-variant mt-1 flex items-center gap-1">
              <span className="text-[#166534] font-medium">Aktiva idag</span>
            </p>
          </div>
        </div>

        {/* Stat 2: Totala Patienter */}
        <div className="bg-surface border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-3">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Patienter</span>
            <Users className="w-4 h-4 text-secondary" />
          </div>
          <div>
            <span className="text-2xl font-bold text-on-surface">{totalPatients}</span>
            <p className="text-[11px] text-on-surface-variant mt-1 flex items-center gap-1">
              Unika registrerade
            </p>
          </div>
        </div>

        {/* Stat 3: Systemstatus */}
        <div className="bg-surface border border-outline-variant rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-3">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Systemstatus</span>
            <div className="w-2 h-2 rounded-full bg-[#166534]"></div>
          </div>
          <div>
            <span className="text-xl font-bold text-on-surface">Optimal</span>
            <p className="text-[11px] text-on-surface-variant mt-1 flex items-center gap-1">
              Senaste sync: nyss
            </p>
          </div>
        </div>

        {/* Stat 4: Snabbåtgärd (Compact version) */}
        <div className="bg-surface-container-low border border-outline-variant rounded-xl p-4 shadow-sm relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 -mr-4 -mt-4 w-20 h-20 bg-primary-container rounded-full opacity-50 blur-xl"></div>
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Snabbåtgärd</span>
              <span className="bg-primary-container/20 text-primary text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Info</span>
            </div>
            <p className="text-sm text-on-surface font-semibold leading-tight">Exportera Data</p>
          </div>
          <Link href="/analysis" className="relative z-10 w-full mt-3 bg-surface border border-outline-variant text-on-surface py-1.5 rounded text-[11px] font-bold hover:bg-surface-container-high transition-colors text-center block">
            Gå till Analys
          </Link>
        </div>
      </div>

      {/* Data Table Section - Recent Sessions Only */}
      <div className="bg-surface border border-outline-variant rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-primary/20 flex justify-between items-center bg-primary/5">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 bg-primary rounded-full"></div>
            <h3 className="text-md font-bold text-on-surface">Senaste Sessioner</h3>
          </div>
          <Link href="/history" className="text-sm font-bold text-primary hover:underline">
            Visa Alla
          </Link>
        </div>
        <SessionsTable sessions={sessions.slice(0, 5).map(s => ({ ...s, date: s.date.toISOString() }))} />
      </div>
    </div>
  );
}
