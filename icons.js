const paths={
bolt:'<path d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
shield:'<path d="M12 2 3 6v5c0 6 6 10 9 11 3-1 9-5 9-11V6z"/><path d="M8 11h8"/>',
fire:'<path d="M13 2c1 6 6 7 6 13a7 7 0 0 1-14 0c0-3 2-6 4-8 0 3 1 4 2 5 2-3 3-6 2-10z"/>',
target:'<circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4"/><path d="m11 13 9-9m-4 0h4v4"/>',
moon:'<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z"/>',
horn:'<path d="m3 10 11-2 6-4v16l-6-4-11-2zm3 5 2 6h3l-2-5"/>',
stop:'<rect x="5" y="5" width="14" height="14" rx="1"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
settings:'<path d="M3 6h8m4 0h6M3 12h2m4 0h12M3 18h10m4 0h4"/><circle cx="13" cy="6" r="2"/><circle cx="7" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
speaker:'<path d="M3 9h4l5-4v14l-5-4H3zm12-1q4 4 0 8m3-11q7 7 0 14"/>'};
export const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+(paths[name]||paths.plus)+'</svg>';
