// Kelela logo (umbrella sheltering a woman). Plum on light backgrounds, white on dark.
// ⚠️ Never use it on the disguised Chereka screens or as the favicon – that would reveal the app.
/* eslint-disable @next/next/no-img-element */
export default function BrandMark({
  size = 32, tone = "plum", className = "",
}: { size?: number; tone?: "plum" | "white"; className?: string }) {
  return (
    <img src={tone === "white" ? "/brand/kelela-mark-white.png" : "/brand/kelela-mark.png"} alt="Kelela"
      width={size} height={size} className={`shrink-0 select-none ${className}`} draggable={false} />
  );
}
