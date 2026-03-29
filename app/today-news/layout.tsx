import { Newsreader } from "next/font/google";
import type { ReactNode } from "react";

const display = Newsreader({
  subsets: ["latin"],
  variable: "--font-today-display",
  display: "swap",
});

export default function TodayNewsLayout({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${display.variable} min-h-0 [--today-display:var(--font-today-display),ui-serif,Georgia,Cambria,"Noto Serif SC","Songti SC",serif]`}
    >
      {children}
    </div>
  );
}
