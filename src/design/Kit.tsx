// Shared controls, photography and headings for public and demo routes.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
export const panel = "rounded-[18px] bg-panel p-6";
export const field =
  "block w-full mt-2 rounded-xl border border-rule bg-canvas px-4 py-3";
export const row = "flex items-center justify-between gap-3";
export const primary =
  "inline-flex min-h-12 items-center justify-center px-6 rounded-xl font-bold text-[15px] transition hover:brightness-90 bg-lime text-coal";
export function Go({
  to,
  children,
  alt = false,
}: {
  to: string;
  children: ReactNode;
  alt?: boolean;
}) {
  return (
    <Link
      to={to}
      className={
        alt
          ? "inline-flex items-center justify-center rounded-xl min-h-12 border border-rule bg-panel px-5 font-bold text-sm hover:border-accent"
          : primary
      }
    >
      {children}
    </Link>
  );
}
export function Brand() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2 text-lg font-black italic tracking-tight"
    >
      <span className="text-accent text-3xl font-black">K</span>KINEMATIC
    </Link>
  );
}
export function Title({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-[32px] md:text-[44px] font-extrabold tracking-[-.045em] leading-[1.1]">
      {children}
    </h1>
  );
}
export function Tag({ children }: { children: ReactNode }) {
  return (
    <p className="font-bold text-xs tracking-widest uppercase text-accent">
      {children}
    </p>
  );
}
export const photos: Record<string, string> = {
  squat: "left top",
  lunge: "right top",
  pushup: "left bottom",
  plank: "right bottom",
};
export function Photo({
  id,
  children,
  css = "aspect-[1.52]",
}: {
  id: string;
  children?: ReactNode;
  css?: string;
}) {
  return (
    <div
      className={
        "relative isolate overflow-hidden rounded-[18px] bg-panel text-white " +
        css
      }
    >
      <div
        className={
          "absolute inset-0 -z-10 flex justify-center overflow-hidden " +
          (id === "lunge" ? "items-start" : "items-center")
        }
      >
        <div
          className="w-full shrink-0 aspect-square bg-[url(/training.webp)] bg-size-[200%_200%]"
          style={{ backgroundPosition: photos[id] ?? photos.squat }}
        />
      </div>
      {children}
    </div>
  );
}
export function Feed({
  count = 8,
  live = false,
}: {
  count?: number;
  live?: boolean;
}) {
  return (
    <Photo
      id="squat"
      css={
        live
          ? "aspect-square -mx-5 rounded-none md:mx-0 md:rounded-[18px]"
          : "aspect-square"
      }
    >
      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 100 100"
        aria-hidden
      >
        <polyline
          points="35,38 37,50 51,38 64,62 44,58 53,81"
          stroke="#c0f95a"
          strokeWidth=".5"
          fill="none"
        />
        {[
          [35, 38],
          [37, 50],
          [51, 38],
          [64, 62],
          [44, 58],
          [53, 81],
        ].map(([x, y]) => (
          <circle
            key={y}
            cx={x}
            cy={y}
            r="1"
            fill="#c0f95a"
            stroke="black"
            strokeWidth=".15"
          />
        ))}
      </svg>
      <span
        className={
          (live ? "hidden md:block " : "") +
          "absolute top-4 left-4 bg-lime text-coal rounded-full font-bold px-4 py-2 text-xs"
        }
      >
        ● LIVE DEMO
      </span>
      <div
        className={
          (live ? "hidden md:block " : "") +
          "absolute right-4 top-4 bg-black/75 rounded-xl p-4 text-center text-4xl font-extrabold"
        }
      >
        {String(count).padStart(2, "0")}
        <TagText />
      </div>
      <div className="absolute inset-x-4 bottom-4 bg-black/80 text-lime font-semibold p-3 rounded-xl">
        ✓　Good depth <span className="float-right text-white">Squat</span>
      </div>
    </Photo>
  );
}
function TagText() {
  return <p className="text-lime text-xs">REPS</p>;
}
