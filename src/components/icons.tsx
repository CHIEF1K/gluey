import type { SVGProps } from "react";

const paths = {
  home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z",
  calendar: "M8 3v4m8-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  search: "m20 20-4.1-4.1M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  diagonal: "M7 17 17 7M7 7h10v10",
  chevron: "m9 6 6 6-6 6",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19m11-7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  moon: "M20.8 14.1A9 9 0 0 1 9.9 3.2 9 9 0 1 0 20.8 14.1Z",
  clock: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  signal: "M8.5 8a5 5 0 0 0 0 8m7 0a5 5 0 0 0 0-8M5 5a9.5 9.5 0 0 0 0 14m14 0a9.5 9.5 0 0 0 0-14m-7 7h.01",
  play: "m9 5 11 7-11 7V5z",
  close: "m6 6 12 12M18 6 6 18",
  globe: "M3 12h18m0 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 9c2-2 3-5 3-9s-1-7-3-9c-2 2-3 5-3 9s1 7 3 9Z",
  reload: "M20 11a8 8 0 1 0-2 6m2-11v5h-5",
  layers: "m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5",
};

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: keyof typeof paths }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d={paths[name]} />
  </svg>;
}

export function BrandMark() {
  return <svg className="brand-mark" viewBox="0 0 35 35" width="35" height="35" aria-hidden="true">
    <rect width="35" height="35" rx="10" fill="currentColor" />
    <path d="M11 12h13l-4 5h-5l-2 3h5l2-3h4l-5 7H9l2-3H7l4-6h4z" fill="#10091f" />
    <circle cx="25.5" cy="10" r="1.5" fill="#10091f" />
  </svg>;
}
