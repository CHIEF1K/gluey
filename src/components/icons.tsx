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
  tv: "M3 6h18v13H3zM8 22h8M9 2l3 4 3-4",
  close: "m6 6 12 12M18 6 6 18",
  globe: "M3 12h18m0 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 9c2-2 3-5 3-9s-1-7-3-9c-2 2-3 5-3 9s1 7 3 9Z",
  reload: "M20 11a8 8 0 1 0-2 6m2-11v5h-5",
  football: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 8l4 3-1.5 4h-5L8 11l4-3Zm0 0V2m4 9 5 1m-6.5 3 3 5m-8-5-3 5M8 11l-5 1",
  basketball: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2v20M5.5 4.5c6 4 6 11 0 15m13-15c-6 4-6 11 0 15",
  gridiron: "M20.5 3.5c1 6-1 10.5-4 13.5s-7.4 5-13.4 4c-1-6 1-10.4 4-13.5s7.4-5 13.4-4ZM8.5 15.5l7-7m-6 3 3 3m-1-5 3 3M4.5 15l4.5 4.5M15 4.5 19.5 9",
  hockey: "m14 3-4 13H4a2 2 0 0 0 0 4h7a3 3 0 0 0 2.9-2.2L18 3m-1 16.5c0-.8 1.3-1.5 3-1.5s3 .7 3 1.5S21.7 21 20 21s-3-.7-3-1.5Z",
  fighting: "M6 13V7a2 2 0 0 1 3-1.7V4a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v2a2 2 0 0 1 3 1.5V13c0 2-1 3-2 4v4H8v-3l-4-5a2 2 0 0 1 3-2l2 2m-1 4h10",
  racket: "M19.5 4.5c2.7 2.7 2.2 6.8-.3 9.3s-6 3.3-8.7.6-2-6.2.5-8.7 5.8-3.9 8.5-1.2ZM10.5 14.4 4 21m8-14 6 6m-8-3 5 5m-1-10 6 6",
  racing: "M5 22V3m0 1c4-5 10 4 15 0v11c-5 4-11-5-15 0m5-13v11m5-9v11M5 9c4-5 10 4 15 0",
  baseball: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM6 4c6 4 6 12 0 16m12-16c-6 4-6 12 0 16M6 8l3-1m-3 9 3 1m6-10 3 1m-3 9 3-1",
  sound: "M3 9v6h4l5 4V5L7 9H3Zm13-.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12",
  muted: "M3 9v6h4l5 4V5L7 9H3Zm13 1 5 5m0-5-5 5",
  smile: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM8 14a4.5 4.5 0 0 0 8 0M9 9h.01m6 0h.01",
  chat: "M20 4H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3v4l5-4h8a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2ZM7 9h10M7 13h7",
  flag: "M5 22V4m0 1c4-4 9 3 14 0v10c-5 3-10-4-14 0",
  layers: "m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5",
};

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: keyof typeof paths }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d={paths[name]} />
  </svg>;
}
