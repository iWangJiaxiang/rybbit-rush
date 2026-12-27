import { useExtracted } from "next-intl";
import { type PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { GRID_SIZE, type Heatmap } from "./clickHeatmap";

const COLORS = ["#4464ff", "#00d7ff", "#4ee693", "#ffe14f", "#ff462d"];

// Adapted from #819. Paint the density mask on a local grid, without
// reconstructing the recorded DOM or fetching any page or image.
function drawHeatmap(canvas: HTMLCanvasElement, cells: Heatmap["cells"]) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const { width, height } = canvas;
  const palette = context.createLinearGradient(0, 0, 256, 0);
  COLORS.forEach((color, index) => palette.addColorStop(index / (COLORS.length - 1), color));
  context.fillStyle = palette;
  context.fillRect(0, 0, 256, 1);
  const colors = context.getImageData(0, 0, 256, 1).data;
  context.clearRect(0, 0, width, height);

  const peak = Math.max(...cells.values());
  const radius = Math.min(width, height) * 0.075;
  for (const [cell, count] of cells) {
    const x = (((cell % GRID_SIZE) + 0.5) * width) / GRID_SIZE;
    const y = ((Math.floor(cell / GRID_SIZE) + 0.5) * height) / GRID_SIZE;
    const spot = context.createRadialGradient(x, y, 0, x, y, radius);
    spot.addColorStop(0, "black");
    spot.addColorStop(1, "transparent");
    context.globalAlpha = 0.35 * Math.sqrt(count / peak);
    context.fillStyle = spot;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  context.globalAlpha = 1;

  // Leave room for adjacent clicks to add up. Scale after blending so a
  // cluster of single clicks is hotter than an isolated single click.
  const image = context.getImageData(0, 0, width, height);
  let peakDensity = 1;
  for (let offset = 3; offset < image.data.length; offset += 4) {
    peakDensity = Math.max(peakDensity, image.data[offset]);
  }
  for (let offset = 0; offset < image.data.length; offset += 4) {
    const alpha = Math.round((image.data[offset + 3] * 255) / peakDensity);
    if (!alpha) continue;
    const color = alpha * 4;
    image.data[offset] = colors[color];
    image.data[offset + 1] = colors[color + 1];
    image.data[offset + 2] = colors[color + 2];
    image.data[offset + 3] = Math.round(Math.sqrt(alpha / 255) * 255);
  }
  context.putImageData(image, 0, 0);
}

export function HeatmapCanvas({ heatmap }: { heatmap: Heatmap }) {
  const t = useExtracted();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const aspect = Math.max(0.4, Math.min(2.4, heatmap.aspectRatio));
  const width = Math.round(960 * Math.min(1, aspect));
  const height = Math.round(width / aspect);

  useEffect(() => {
    if (canvas.current) drawHeatmap(canvas.current, heatmap.cells);
  }, [heatmap]);

  // Each visible square spans 10% of both axes. Show exact counts separately
  // from the smoothed density, starting at the busiest square.
  const regions = useMemo(() => {
    const counts = Array<number>(100).fill(0);
    for (const [cell, count] of heatmap.cells) {
      const column = Math.floor(((cell % GRID_SIZE) * 10) / GRID_SIZE);
      const row = Math.floor((cell * 10) / (GRID_SIZE * GRID_SIZE));
      counts[row * 10 + column] += count;
    }
    return counts;
  }, [heatmap]);

  function inspect(event: PointerEvent<HTMLCanvasElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const column = Math.floor(((event.clientX - bounds.left) * 10) / bounds.width);
    const row = Math.floor(((event.clientY - bounds.top) * 10) / bounds.height);
    if (column >= 0 && column < 10 && row >= 0 && row < 10) setHovered(row * 10 + column);
  }

  const region = hovered ?? regions.indexOf(Math.max(...regions));
  const left = (region % 10) * 10;
  const top = Math.floor(region / 10) * 10;

  return (
    <figure className="space-y-3">
      <div
        className="relative mx-auto w-full overflow-hidden rounded-md bg-slate-950"
        style={{
          maxWidth: `${52 * aspect}dvh`,
          backgroundImage:
            "linear-gradient(#ffffff18 1px, transparent 1px), linear-gradient(90deg, #ffffff18 1px, transparent 1px)",
          backgroundSize: "10% 10%",
        }}
      >
        <canvas
          ref={canvas}
          width={width}
          height={height}
          role="img"
          aria-label={t("Click heatmap")}
          onPointerMove={inspect}
          onPointerDown={inspect}
          onPointerLeave={event => {
            if (event.pointerType === "mouse") setHovered(null);
          }}
          className="block h-auto w-full cursor-crosshair"
        />
        <div
          className="pointer-events-none absolute h-[10%] w-[10%] border border-white/80 bg-white/5"
          style={{ left: `${left}%`, top: `${top}%` }}
        />
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
          <strong className="text-foreground">{hovered === null ? t("Busiest area") : t("Selected area")}</strong>
          <span>
            X {left}–{left + 10}%
          </span>
          <span>
            Y {top}–{top + 10}%
          </span>
          <span>
            {t("Clicks")} <strong className="text-foreground">{regions[region]}</strong>
          </span>
        </div>
        <span className="flex items-center gap-1.5">
          {t("Click density")} −
          <span
            className="h-2 w-20 rounded-full"
            style={{ background: `linear-gradient(to right, ${COLORS.join(",")})` }}
          />
          +
        </span>
      </figcaption>
    </figure>
  );
}
