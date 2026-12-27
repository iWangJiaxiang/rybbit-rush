import { Flame, LayoutGrid, Loader2, Monitor, Smartphone, Tablet } from "lucide-react";
import { useExtracted } from "next-intl";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useGetSite } from "@/api/admin/hooks/useSites";
import type { SessionReplayListItem } from "@/api/analytics/endpoints";
import { useReplayStore } from "@/components/replay/replayStore";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCanOnSite } from "@/hooks/usePermissions";
import { authClient } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { loadHeatmaps, MAX_REPLAY_MIB, type PageHeatmaps, SAMPLE_LIMIT } from "./clickHeatmap";
import { HeatmapCanvas } from "./HeatmapCanvas";

function HeatmapViewer({ pages }: { pages: PageHeatmaps[] }) {
  const t = useExtracted();
  const viewports = [
    { id: "all", label: t("All"), icon: LayoutGrid, width: null },
    { id: "desktop", label: t("Desktop"), icon: Monitor, width: "≥ 1025 px" },
    { id: "tablet", label: t("Tablet"), icon: Tablet, width: "769–1024 px" },
    { id: "mobile", label: t("Mobile"), icon: Smartphone, width: "≤ 768 px" },
  ] as const;
  const [page, setPage] = useState(pages[0].page);
  const [viewport, setViewport] = useState<(typeof viewports)[number]["id"]>("all");
  const currentPage = pages.find(entry => entry.page === page) ?? pages[0];
  const heatmap = currentPage[viewport] ?? currentPage.all;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Select
          value={page}
          onValueChange={value => {
            setPage(value);
            setViewport("all");
          }}
        >
          <SelectTrigger aria-label={t("Page")} className="min-w-0 flex-[1_0_240px] max-w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-64 w-[var(--radix-select-trigger-width)]">
            {pages.map(entry => (
              <SelectItem key={entry.page} value={entry.page} className="break-all">
                {entry.page}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span>
          {t("Clicks")} <strong className="tabular-nums">{heatmap.clicks}</strong>
        </span>
        <span>
          {t("Sessions")} <strong className="tabular-nums">{heatmap.sessions.size}</strong>
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {viewports.map(({ id, label, icon: Icon, width }) => (
          <Button
            key={id}
            variant={id === viewport ? "secondary" : "outline"}
            aria-pressed={id === viewport}
            disabled={!currentPage[id]}
            className="h-auto min-h-11 flex-col gap-0.5 p-1.5 text-xs aria-pressed:border-accent-500 dark:aria-pressed:border-accent-500"
            onClick={() => setViewport(id)}
          >
            <span className="flex items-center gap-1.5">
              <Icon className="size-3.5" />
              {label}
            </span>
            {width && <span className="text-[11px] text-muted-foreground">{width}</span>}
          </Button>
        ))}
      </div>
      <HeatmapCanvas key={`${page}/${viewport}`} heatmap={heatmap} />
      <p className="text-xs text-muted-foreground">
        {t("Clicks use viewport coordinates. Pages follow the last URL recorded by replay.")}
      </p>
    </>
  );
}

type HeatmapResult = Awaited<ReturnType<typeof loadHeatmaps>>;

function HeatmapSample({ siteId, replays }: { siteId: number; replays: SessionReplayListItem[] }) {
  const t = useExtracted();
  const [result, setResult] = useState<HeatmapResult | "loading" | "failed">("loading");

  useEffect(() => {
    const controller = new AbortController();
    setResult("loading");
    loadHeatmaps(siteId, replays, controller.signal)
      .then(sample => {
        if (!controller.signal.aborted) setResult(sample);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        controller.abort();
        setResult("failed");
      });
    return () => controller.abort();
  }, [siteId, replays]);

  if (result === "loading") {
    return (
      <p role="status" className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {t("Loading...")}
      </p>
    );
  }
  if (result === "failed") {
    return <p role="alert">{t("Could not load replays. Check your replay permissions.")}</p>;
  }

  return (
    <>
      <p role="status" className="text-xs text-muted-foreground">
        {t("Replays analyzed")}{" "}
        <strong>
          {result.analyzed} / {result.total}
        </strong>
        {result.analyzed < result.total && (
          <span className="ml-2 text-amber-700 dark:text-amber-400">
            {t("Skipped unavailable, incomplete or oversized replays.")}
          </span>
        )}
      </p>
      {result.pages.length > 0 ? (
        <HeatmapViewer pages={result.pages} />
      ) : (
        <p className="py-10 text-center text-sm text-muted-foreground">
          {result.analyzed === 0 ? t("Couldn't load replays.") : t("No clicks with a known page and viewport.")}
        </p>
      )}
    </>
  );
}

export function ClickHeatmapDialog({ replays }: { replays: SessionReplayListItem[] }) {
  const t = useExtracted();
  const [open, setOpen] = useState(false);
  const params = useParams();
  const { data: session } = authClient.useSession();
  const siteId = Number(params.site);
  const selectedSite = useStore(state => state.site);
  const privateKey = useStore(state => state.privateKey);
  const { data: site } = useGetSite(siteId);
  const canRead = useCanOnSite("replay:read", siteId);

  if (!session?.user || params.privateKey || privateKey || siteId !== Number(selectedSite)) return null;
  if (!site?.sessionReplay || !canRead) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onOpenChange={nextOpen => {
        if (nextOpen) useReplayStore.getState().player?.pause();
        setOpen(nextOpen);
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" disabled={!replays.length} className="shrink-0">
          <Flame className="text-orange-500" />
          <span className="truncate">{t("Click heatmap")}</span>
        </Button>
      </DialogTrigger>
      <DialogContent
        className="max-h-[95dvh] max-w-4xl grid-cols-1 overflow-y-auto p-4 sm:p-6"
        onKeyDown={event => {
          // Keep the replay player's document-level shortcuts out of the dialog.
          if ([" ", "ArrowLeft", "ArrowRight"].includes(event.key)) event.stopPropagation();
        }}
      >
        <DialogHeader className="pr-6 text-left">
          <DialogTitle>{t("Click heatmap")}</DialogTitle>
          <DialogDescription>
            {t("Samples the latest {limit} matching replays, up to {size} MiB each.", {
              limit: String(SAMPLE_LIMIT),
              size: String(MAX_REPLAY_MIB),
            })}
          </DialogDescription>
        </DialogHeader>
        {open && <HeatmapSample key={siteId} siteId={siteId} replays={replays} />}
      </DialogContent>
    </Dialog>
  );
}
