"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AnalysisChartsProps {
  ageGroupCounts: Record<string, number>;
  hnsGradeCounts: Record<string, number>;
  haTypeCounts: Record<string, number>;
  hearingLossTypes: {
    basnedsattningLeft: number;
    basnedsattningRight: number;
    diskantnedsattningLeft: number;
    diskantnedsattningRight: number;
    flatLossLeft: number;
    flatLossRight: number;
  };
  situationalAgg0to6: Record<string, Record<string, number>>;
  situationalAgg7to18: Record<string, Record<string, number>>;
  sessions0to6Count: number;
  sessions7to18Count: number;
  frequencyOptions: string[];
}

// ── Pie chart ──────────────────────────────────────────────────────

function PieChart({
  data,
}: {
  data: { label: string; value: number }[];
}) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (data.length === 0 || total === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">
        Ingen data tillgänglig
      </p>
    );
  }

  const colors = [
    "hsl(220 70% 50%)", "hsl(160 60% 45%)", "hsl(30 80% 55%)",
    "hsl(280 65% 60%)", "hsl(340 75% 55%)", "hsl(190 80% 40%)",
    "hsl(10 70% 50%)", "hsl(120 50% 45%)"
  ];

  let cumulativePercent = 0;
  
  function getCoordinatesForPercent(percent: number) {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    // Round to 10 decimal places to prevent hydration mismatch due to precision differences
    return [parseFloat(x.toFixed(10)), parseFloat(y.toFixed(10))];
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-6">
      <div className="relative w-48 h-48">
        <svg viewBox="-1 -1 2 2" className="transform -rotate-90 w-full h-full overflow-visible drop-shadow-sm">
          {data.map((d, i) => {
            if (d.value === 0) return null;
            const slicePercent = d.value / total;
            
            if (slicePercent === 1) {
              return <circle key={d.label} r="1" cx="0" cy="0" fill={colors[i % colors.length]} />;
            }

            const [startX, startY] = getCoordinatesForPercent(cumulativePercent);
            cumulativePercent += slicePercent;
            const [endX, endY] = getCoordinatesForPercent(cumulativePercent);
            const largeArcFlag = slicePercent > 0.5 ? 1 : 0;
            const pathData = [
              `M ${startX} ${startY}`,
              `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
              `L 0 0`,
            ].join(" ");

            return (
              <path 
                key={d.label} 
                d={pathData} 
                fill={colors[i % colors.length]} 
                className="stroke-background stroke-[0.02] hover:opacity-80 transition-opacity" 
              />
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs w-full max-w-[400px]">
        {data.map((d, i) => {
          if (d.value === 0) return null;
          const pct = Math.round((d.value / total) * 100);
          return (
            <div key={d.label} className="flex items-center gap-1.5 min-w-[45%]">
              <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: colors[i % colors.length] }} />
              <span className="text-muted-foreground truncate">{d.label}</span>
              <span className="font-medium shrink-0">({pct}%)</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Situational percentage table ──────────────────────────────────────────────

const FREQ_PALETTE: Record<string, { bg: string; text: string; bar: string }> = {
  Aldrig:   { bg: "hsl(0   80% 94%)", text: "hsl(0   70% 35%)", bar: "hsl(0   70% 55%)" },
  Sällan:   { bg: "hsl(30  85% 93%)", text: "hsl(30  70% 35%)", bar: "hsl(30  75% 55%)" },
  Ibland:   { bg: "hsl(50  85% 92%)", text: "hsl(50  65% 30%)", bar: "hsl(50  75% 50%)" },
  Ofta:     { bg: "hsl(85  80% 92%)", text: "hsl(85  60% 30%)", bar: "hsl(85  70% 45%)" },
  Alltid:   { bg: "hsl(140 70% 92%)", text: "hsl(140 60% 28%)", bar: "hsl(140 60% 45%)" },
  "Vet ej": { bg: "hsl(220 30% 93%)", text: "hsl(220 20% 40%)", bar: "hsl(220 20% 60%)" },
};

function SituationalTable({
  agg,
  frequencyOptions,
}: {
  agg: Record<string, Record<string, number>>;
  frequencyOptions: string[];
}) {
  return (
    <div className="overflow-x-auto -mx-2">
      <table className="w-full min-w-[600px] text-sm border-collapse">
        <thead>
          <tr>
            <th className="text-left py-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b w-48">
              Situation
            </th>
            {frequencyOptions.map((freq) => {
              const c = FREQ_PALETTE[freq] ?? { bg: "#eee", text: "#444", bar: "#999" };
              return (
                <th
                  key={freq}
                  className="py-2 px-3 text-center text-xs font-bold uppercase tracking-wider border-b"
                  style={{ color: c.text }}
                >
                  {freq}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {Object.entries(agg).map(([sit, counts], rowIdx) => {
            // Per-situation total so percentages always sum to 100 %
            const sitTotal = frequencyOptions.reduce(
              (sum, f) => sum + (counts[f] || 0),
              0
            );
            return (
              <tr
                key={sit}
                className={rowIdx % 2 === 0 ? "bg-muted/20" : "bg-background"}
              >
                <td className="py-3 px-3 font-medium text-xs leading-snug align-middle border-b border-muted/40">
                  {sit}
                </td>
                {frequencyOptions.map((freq) => {
                  const count = counts[freq] || 0;
                  const rawPct = sitTotal > 0 ? (count / sitTotal) * 100 : 0;
                  const pct = parseFloat(rawPct.toFixed(2));
                  const c = FREQ_PALETTE[freq] ?? { bg: "#eee", text: "#444", bar: "#999" };
                  return (
                    <td
                      key={freq}
                      className="py-3 px-3 text-center align-middle border-b border-muted/40"
                    >
                      <div className="flex flex-col items-center gap-1">
                        {/* Coloured percentage badge */}
                        <span
                          className="text-sm font-bold tabular-nums leading-none px-1.5 py-0.5 rounded"
                          style={{
                            backgroundColor: pct > 0 ? c.bg : "transparent",
                            color: pct > 0 ? c.text : "hsl(0 0% 70%)",
                          }}
                        >
                          {pct > 0 ? `${Math.round(pct)}%` : "—"}
                        </span>
                        {/* Mini proportional bar */}
                        <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: pct > 0 ? c.bar : "transparent",
                            }}
                          />
                        </div>
                        {/* Raw count */}
                        <span className="text-[10px] text-muted-foreground leading-none">
                          {count > 0 ? `(${count})` : ""}
                        </span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ── Main exported component ───────────────────────────────────────────────────

export function AnalysisCharts({
  ageGroupCounts,
  hnsGradeCounts,
  haTypeCounts,
  hearingLossTypes,
  situationalAgg0to6,
  situationalAgg7to18,
  sessions0to6Count,
  sessions7to18Count,
  frequencyOptions,
}: AnalysisChartsProps) {
  const [sitTab, setSitTab] = useState<"all" | "0-6" | "7-18">("all");

  // Merge both age-group aggs for the "Alla" tab
  const allAgg = useMemo(() => {
    const merged: Record<string, Record<string, number>> = {};
    Object.entries(situationalAgg0to6).forEach(([sit, counts]) => {
      merged[sit] = { ...counts };
    });
    Object.entries(situationalAgg7to18).forEach(([sit, counts]) => {
      if (merged[sit]) {
        Object.entries(counts).forEach(([freq, count]) => {
          merged[sit][freq] = (merged[sit][freq] || 0) + count;
        });
      } else {
        merged[sit] = { ...counts };
      }
    });
    return merged;
  }, [situationalAgg0to6, situationalAgg7to18]);

  const ageData = Object.entries(ageGroupCounts).map(([k, v]) => ({ label: `${k} år`, value: v }));
  const maxAge  = Math.max(...ageData.map((d) => d.value), 1);

  const HNS_ORDER = [
    "Normal (<20)",
    "Mycket lätt (21-25 dB)",
    "Lätt (26-40 dB)",
    "Måttlig (41-60 dB)",
    "Svår (61-70 dB)",
    "Grav (71-80 dB)",
  ];
  const hnsData = Object.entries(hnsGradeCounts)
    .sort(([a], [b]) => {
      const ai = HNS_ORDER.indexOf(a);
      const bi = HNS_ORDER.indexOf(b);
      // Unknown grades fall to the end
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    })
    .map(([k, v]) => ({ label: k, value: v }));
  const maxHns = Math.max(...hnsData.map((d) => d.value), 1);

  const haData = Object.entries(haTypeCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => ({ label: k, value: v }));
  const maxHa = Math.max(...haData.map((d) => d.value), 1);

  const hlData = [
    { label: "Basnedsättning V",     value: hearingLossTypes.basnedsattningLeft },
    { label: "Basnedsättning H",     value: hearingLossTypes.basnedsattningRight },
    { label: "Diskantnedsättning V", value: hearingLossTypes.diskantnedsattningLeft },
    { label: "Diskantnedsättning H", value: hearingLossTypes.diskantnedsattningRight },
    { label: "Flat Loss V",          value: hearingLossTypes.flatLossLeft },
    { label: "Flat Loss H",          value: hearingLossTypes.flatLossRight },
  ];
  const maxHl = Math.max(...hlData.map((d) => d.value), 1);

  const currentSitAgg =
    sitTab === "all" ? allAgg :
    sitTab === "0-6" ? situationalAgg0to6 : situationalAgg7to18;
  const currentTotal =
    sitTab === "all" ? sessions0to6Count + sessions7to18Count :
    sitTab === "0-6" ? sessions0to6Count  : sessions7to18Count;

  return (
    <div className="space-y-6">
      {/* Row 1: Age groups + Hearing loss types */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="rounded-xl overflow-hidden shadow-sm border-outline-variant">
          <CardHeader className="bg-primary/5 border-b border-primary/20 px-6 py-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-5 bg-primary rounded-full"></div>
              <CardTitle className="text-base font-bold text-on-surface">Åldersgrupper</CardTitle>
            </div>
            <CardDescription className="ml-3">Fördelning per åldersgrupp</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <PieChart data={ageData} />
          </CardContent>
        </Card>

        <Card className="rounded-xl overflow-hidden shadow-sm border-outline-variant">
          <CardHeader className="bg-primary/5 border-b border-primary/20 px-6 py-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-5 bg-primary rounded-full"></div>
              <CardTitle className="text-base font-bold text-on-surface">Typ av hörselnedsättning</CardTitle>
            </div>
            <CardDescription className="ml-3">Antal sessioner per typ och sida</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <PieChart data={hlData} />
          </CardContent>
        </Card>
      </div>

      {/* Row 2: HNS Grade + HA Type */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="rounded-xl overflow-hidden shadow-sm border-outline-variant">
          <CardHeader className="bg-primary/5 border-b border-primary/20 px-6 py-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-5 bg-primary rounded-full"></div>
              <CardTitle className="text-base font-bold text-on-surface">HNS Grad</CardTitle>
            </div>
            <CardDescription className="ml-3">Kombinerat vänster + höger</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {hnsData.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Ingen data tillgänglig</p>
            ) : (
              <PieChart data={hnsData} />
            )}
          </CardContent>
        </Card>

        <Card className="rounded-xl overflow-hidden shadow-sm border-outline-variant">
          <CardHeader className="bg-primary/5 border-b border-primary/20 px-6 py-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-5 bg-primary rounded-full"></div>
              <CardTitle className="text-base font-bold text-on-surface">Hörapparattyp</CardTitle>
            </div>
            <CardDescription className="ml-3">Kombinerat vänster + höger</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {haData.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Ingen data tillgänglig</p>
            ) : (
              <PieChart data={haData} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Situational ratings — percentage table */}
      <Card className="rounded-xl overflow-hidden shadow-sm border-outline-variant">
        <CardHeader className="bg-primary/5 border-b border-primary/20 px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-5 bg-primary rounded-full"></div>
                <CardTitle className="text-base font-bold text-on-surface">Situationsbedömning</CardTitle>
              </div>
              <CardDescription className="ml-3">
                Procentuell fördelning av svar per situation
              </CardDescription>
            </div>
            <div className="flex rounded-md overflow-hidden border border-outline-variant text-sm self-start sm:self-center bg-surface">
              <button
                onClick={() => setSitTab("all")}
                className={`px-4 py-1.5 font-bold transition-colors ${
                  sitTab === "all" ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container-low"
                }`}
              >
                Alla ({sessions0to6Count + sessions7to18Count})
              </button>
              <button
                onClick={() => setSitTab("0-6")}
                className={`px-4 py-1.5 font-bold transition-colors border-l border-outline-variant ${
                  sitTab === "0-6" ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container-low"
                }`}
              >
                0–6 år ({sessions0to6Count})
              </button>
              <button
                onClick={() => setSitTab("7-18")}
                className={`px-4 py-1.5 font-bold transition-colors border-l border-outline-variant ${
                  sitTab === "7-18" ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container-low"
                }`}
              >
                7–18 år ({sessions7to18Count})
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {currentTotal === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              Inga sessioner i denna åldersgrupp
            </p>
          ) : (
            <div className="p-6">
              <SituationalTable agg={currentSitAgg} frequencyOptions={frequencyOptions} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
