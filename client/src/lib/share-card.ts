import type { Comparison } from "@shared/domain";
import { getPlatform } from "@shared/catalogue/platforms";
import { formatRupees } from "@shared/lib/format";

const W = 1080;
const H = 1350;

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Draws a 1080×1350 verdict card — the shape that survives WhatsApp
 * compression — with the winner, every platform's total and the saving.
 */
export function drawVerdictCard(comparison: Comparison, link: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Paper
  ctx.fillStyle = "#f7f3ea";
  ctx.fillRect(0, 0, W, H);

  // Colour wash
  const wash = ctx.createLinearGradient(0, 0, W, H);
  wash.addColorStop(0, "rgba(204,242,80,0.35)");
  wash.addColorStop(0.55, "rgba(242,167,27,0.12)");
  wash.addColorStop(1, "rgba(46,58,168,0.10)");
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, W, H);

  // Perforated top edge
  ctx.fillStyle = "#16130d";
  ctx.font = "600 26px 'JetBrains Mono', monospace";
  ctx.fillText("PLATEIQ  ·  EVERY RUPEE, ACCOUNTED FOR", 72, 96);

  ctx.fillStyle = "#6d6453";
  ctx.font = "500 30px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(`${comparison.dish.name}  ·  ${comparison.area}, ${comparison.city.name}`, 72, 152);

  // Winner
  ctx.fillStyle = "#16130d";
  ctx.font = "700 84px Fraunces, Georgia, serif";
  ctx.fillText("Cheapest today", 72, 270);

  ctx.font = "800 190px Fraunces, Georgia, serif";
  ctx.fillStyle = "#16130d";
  ctx.fillText(formatRupees(comparison.winner.total), 68, 460);

  const winnerPlatform = getPlatform(comparison.winner.platformId);
  ctx.fillStyle = winnerPlatform.color;
  ctx.fillRect(72, 500, 26, 26);
  ctx.fillStyle = "#16130d";
  ctx.font = "600 40px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(`${winnerPlatform.name}  ·  ${comparison.winner.restaurant}`, 114, 526);

  // Rows
  let y = 640;
  ctx.font = "500 34px 'Plus Jakarta Sans', sans-serif";
  for (const quote of comparison.quotes) {
    const platform = getPlatform(quote.platformId);
    const isWinner = quote.platformId === comparison.winner.platformId;

    if (isWinner) {
      ctx.fillStyle = "rgba(204,242,80,0.55)";
      ctx.fillRect(60, y - 44, W - 120, 70);
    }

    ctx.fillStyle = platform.color;
    ctx.fillRect(72, y - 26, 18, 18);
    ctx.fillStyle = "#16130d";
    ctx.font = isWinner ? "700 36px 'Plus Jakarta Sans', sans-serif" : "500 34px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(platform.name, 106, y);
    ctx.textAlign = "right";
    ctx.font = "600 36px 'JetBrains Mono', monospace";
    ctx.fillText(formatRupees(quote.total), W - 72, y);
    ctx.textAlign = "left";
    y += 76;
  }

  // Saving stamp
  ctx.strokeStyle = "#0f8f7c";
  ctx.lineWidth = 6;
  ctx.strokeRect(72, y + 40, W - 144, 150);
  ctx.fillStyle = "#0f8f7c";
  ctx.font = "700 40px 'JetBrains Mono', monospace";
  ctx.fillText(
    `SAVE ${formatRupees(comparison.savings)} VS ${getPlatform(comparison.priciest.platformId).shortName.toUpperCase()}`,
    104,
    y + 112,
  );

  ctx.fillStyle = "#6d6453";
  ctx.font = "500 26px 'JetBrains Mono', monospace";
  const lines = wrapText(ctx, link.replace(/^https?:\/\//, ""), W - 144);
  lines.slice(0, 2).forEach((line, index) => ctx.fillText(line, 72, y + 260 + index * 34));

  ctx.fillStyle = "#16130d";
  ctx.font = "700 24px 'JetBrains Mono', monospace";
  ctx.fillText("ITEM · PACKAGING · DELIVERY · SURGE · GST · COUPON", 72, H - 60);

  return canvas;
}

export function shareCardBlob(comparison: Comparison, link: string): Promise<Blob | null> {
  return new Promise((resolve) => {
    drawVerdictCard(comparison, link).toBlob((blob) => resolve(blob), "image/png");
  });
}

export async function shareVerdict(comparison: Comparison, link: string): Promise<"shared" | "downloaded"> {
  const blob = await shareCardBlob(comparison, link);
  if (!blob) throw new Error("Could not draw the card");

  const file = new File([blob], `plateiq-${comparison.dish.id}.png`, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean };

  if (nav.share && nav.canShare?.({ files: [file] })) {
    await nav.share({
      files: [file],
      title: `${comparison.dish.name} — ${formatRupees(comparison.winner.total)} on ${getPlatform(comparison.winner.platformId).name}`,
      text: `Cheapest ${comparison.dish.name} today: ${formatRupees(comparison.winner.total)}. ${link}`,
    });
    return "shared";
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `plateiq-${comparison.dish.id}.png`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "downloaded";
}
