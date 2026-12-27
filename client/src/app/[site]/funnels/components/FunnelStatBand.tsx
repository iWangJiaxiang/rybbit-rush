"use client";

import { ArrowDownRight, Funnel, LogIn, TrendingUp } from "lucide-react";
import { useExtracted } from "next-intl";
import { StatBand, StatBandCell } from "@/components/site/StatBand";
import { percentDelta } from "@/lib/delta";
import {
  biggestDropOff,
  biggestGain,
  countMoves,
  formatRate,
  FunnelRowData,
  highestConversion,
  stepLabel,
} from "./funnelMetrics";
import { useStepTypeLabels } from "./useStepTypeLabels";

export interface FunnelStatBandProps {
  rows: FunnelRowData[];
  /** Sessions that entered at least one funnel in the selected period. */
  sessionsEntered: number | undefined;
  /** The same for the comparison period. Undefined when the comparison is off or not loaded. */
  previousSessionsEntered: number | undefined;
  usersEntered?: number;
  previousUsersEntered?: number;
  /** Whether a comparison period is selected: it decides what the third cell reports. */
  comparisonEnabled: boolean;
  isLoading: boolean;
}

/** How the saved funnels did as a set: how many, how much traffic they see, and the two extremes. */
export function FunnelStatBand({
  rows,
  sessionsEntered,
  previousSessionsEntered,
  usersEntered,
  previousUsersEntered,
  comparisonEnabled,
  isLoading,
}: FunnelStatBandProps) {
  const t = useExtracted();
  const typeLabels = useStepTypeLabels();

  const nameOf = (row: FunnelRowData, index: number) => {
    const step = row.funnel.steps[index];
    return stepLabel(step, typeLabels[step.type] ?? typeLabels.event);
  };

  // Without figures (the summary failed) or without the comparison's, a cell
  // says nothing rather than "none" or zero.
  const hasFigures = sessionsEntered !== undefined;
  const hasComparison = hasFigures && previousSessionsEntered !== undefined;

  const moves = countMoves(rows);
  const hasUserFunnels = rows.some(row => row.funnel.configuration?.scope === "identified_user");
  const hasSessionFunnels = !hasUserFunnels || rows.some(row => row.funnel.configuration?.scope !== "identified_user");
  const withEntries = rows.filter(row => (row.current?.entered ?? 0) > 0).length;

  const gain = biggestGain(rows);
  const best = highestConversion(rows);
  const bestFigures = best && {
    rate: formatRate(best.current!.conversion!),
    count: best.current!.entered.toLocaleString(),
  };
  const conversionCell: StatBandCell = comparisonEnabled
    ? {
        id: "gain",
        icon: <TrendingUp className="h-3 w-3" />,
        label: t("Biggest gain"),
        value: gain ? gain.row.funnel.name : hasComparison ? t("None") : "—",
        title: gain?.row.funnel.name,
        delta: gain?.delta,
        sub: gain
          ? t("{from} to {to} conversion", {
              from: formatRate(gain.row.previous!.conversion!),
              to: formatRate(gain.row.current!.conversion!),
            })
          : hasComparison
            ? t("No funnel converts better than before")
            : "",
      }
    : {
        id: "gain",
        icon: <TrendingUp className="h-3 w-3" />,
        label: t("Highest conversion"),
        value: best ? best.funnel.name : "—",
        title: best?.funnel.name,
        sub: !bestFigures
          ? ""
          : best?.funnel.configuration?.scope === "identified_user"
            ? t("{rate} of {count} users convert", bestFigures)
            : t("{rate} of {count} sessions convert", bestFigures),
      };

  const leak = biggestDropOff(rows);
  const leakText = leak
    ? t("{from} to {to}, in {funnel}", {
        from: nameOf(leak.row, leak.stepIndex),
        to: nameOf(leak.row, leak.stepIndex + 1),
        funnel: leak.row.funnel.name,
      })
    : null;

  function entryCell(label: string, entered?: number, previous?: number): StatBandCell {
    return {
      icon: <LogIn className="h-3 w-3" />,
      label,
      value: entered?.toLocaleString() ?? "—",
      delta: percentDelta(entered, previous),
      sub: previous === undefined ? "" : t("{count} in the comparison period", { count: previous.toLocaleString() }),
    };
  }

  const cells = [
    {
      icon: <Funnel className="h-3 w-3" />,
      label: t("Funnels tracked"),
      value: rows.length.toLocaleString(),
      // The count is known before any numbers are.
      isLoading: false,
      sub:
        isLoading || !hasFigures || (comparisonEnabled && !hasComparison)
          ? ""
          : comparisonEnabled
            ? t("{improved} improved, {declined} declined", {
                improved: String(moves.improved),
                declined: String(moves.declined),
              })
            : t("{count} with entries in this period", { count: String(withEntries) }),
    },
    hasSessionFunnels && entryCell(t("Sessions entering any funnel"), sessionsEntered, previousSessionsEntered),
    hasUserFunnels && entryCell(t("Identified users entering any funnel"), usersEntered, previousUsersEntered),
    conversionCell,
    {
      icon: <ArrowDownRight className="h-3 w-3" />,
      label: t("Biggest drop-off"),
      value: leak ? formatRate(leak.rate) : "—",
      // The sentence is long for a narrow cell; the hover text keeps it whole.
      sub: leakText ? <span title={leakText}>{leakText}</span> : hasFigures ? t("No drop-offs between steps") : "",
    },
  ];

  return <StatBand cells={cells} isLoading={isLoading} />;
}
