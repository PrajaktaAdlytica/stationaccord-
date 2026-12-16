import { build } from "esbuild";
import fs from "node:fs";
const read = (f) => fs.readFileSync(f, "utf8"),
  data = (f) => fs.readFileSync(f).toString("base64");
const mods = fs.existsSync("./node_modules/esbuild")
  ? "node_modules/"
  : "../node_modules/";
let mark = read("brand/mark.svg"),
  fav = "data:image/svg+xml;base64," + data("brand/favicon.svg");
let license =
  [
    "lucide",
    "three",
    "@fontsource-variable/inter-tight",
    "@fontsource/ibm-plex-mono",
    "@fontsource-variable/dm-sans",
  ]
    .map((pkg) => pkg + "\n" + read(mods + pkg + "/LICENSE"))
    .join("\n\n") + "\nGSAP by GreenSock. https://gsap.com/standard-license/";
let font =
  mods + "@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2";
const fonts = [
  [
    "Inter Tight",
    "@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2",
    "100 900",
  ],
  [
    "Plex",
    "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2",
    "500",
  ],
]
  .map(
    ([name, path, weight]) =>
      '@font-face{font-family:"' +
      name +
      '";src:url(data:font/woff2;base64,' +
      data(mods + path) +
      ') format("woff2");font-weight:' +
      weight +
      ";font-display:swap}",
  )
  .join("");
const shots = Array.from(
  { length: 12 },
  (_, i) => "data:image/webp;base64," + data("shots/" + (i + 1) + ".webp"),
);
for (let i = 0; i < 4; i++) {
  const f = "screens/" + i + ".webp";
  shots.push(fs.existsSync(f) ? "data:image/webp;base64," + data(f) : shots[2]);
}
shots.push("data:image/webp;base64," + data("shots/operations.webp"));

const symbols = [
  [
    "portal",
    "Platform arch",
    "A station roof frames two rails and a single amber light. The open arch stays legible at small sizes.",
    "#113c31",
    "#fff9e7",
  ],
  [
    "switch",
    "Switchback",
    "A continuous S joins two station stops, keeping the initial from the existing symbol.",
    "#f1d3ab",
    "#102b23",
  ],
  [
    "junction",
    "Junction",
    "Two paths meet in an angular A. A single solid colour suits signs, stamps and stencils.",
    "#ee955e",
    "#101b19",
  ],
  [
    "interchange",
    "Interchange",
    "An amber diagonal runs through an open square, suggesting a clear path between platforms.",
    "#111b19",
    "#fff9e7",
  ],
].map((a) => [
  ...a,
  read("brand/" + a[0] + ".svg"),
  read("brand/" + a[0] + "-lockup.svg"),
]);
const icons = Object.fromEntries(symbols.map((a) => [a[0], a[5]]));
const board = read("marks.html")
  .replaceAll("StationAccord-Entrances.html", "StationAccord-Studio.html")
  .replace("ICONURL", fav)
  .replace("FONTS", fonts)
  .replace(
    "ORIGINAL",
    read("brand/mark-lockup.svg").replace(
      'stroke="#007456"',
      'stroke="currentColor"',
    ),
  )
  .replace("OPTIONS", JSON.stringify(symbols));
fs.writeFileSync(
  "StationAccord-Logos.html",
  board + "\n<!--\n" + license.replaceAll("--", "–") + "\n-->",
);
for (const compare of [false, true]) {
  let app = (
    await build({
      entryPoints: ["app.js"],
      banner: {
        js: `const variants=${JSON.stringify(icons)},keyName=new URLSearchParams(location.search).get("mark"),activeSymbol=Object.prototype.hasOwnProperty.call(variants,keyName)?variants[keyName]:${JSON.stringify(mark)};if(Object.prototype.hasOwnProperty.call(variants,keyName)&&keyName!=="portal")document.querySelector('link[rel=icon]').href='data:image/svg+xml;base64,'+btoa(activeSymbol);`,
      },
      platform: "browser",
      bundle: true,
      minify: true,
      write: false,
      target: ["safari16", "chrome109"],
      define: {
        COMPARE: String(compare),
        REHEARSAL: process.env.REHEARSAL ? "true" : "false",
        MARK: "activeSymbol",
        SIGNATURE: JSON.stringify(read("brand/wordmark.svg")),
      },
    })
  ).outputFiles[0].text;
  let html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Check maintenance notices, compare step-free detours and approve passenger updates with StationAccord. Explore a simulated station case."><title>StationAccord — Step-free detours</title><link rel="icon" type="image/svg+xml" sizes="any" href="${fav}"><link rel="apple-touch-icon" sizes="180x180" href="data:image/png;base64,${data("brand/apple-touch-icon.png")}"><meta name="application-name" content="StationAccord"><meta name="theme-color" content="#060d0d"><style>@font-face{font-family:'DM Sans';src:url(data:font/woff2;base64,${data(font)}) format('woff2');font-weight:100 1000;font-display:swap}${read("brand/identity.css")}${fonts}${read("style.css")}${read("cinema.css")}${read("site.css")}${read("journey.css")}${read("charts.css")}${read("studio.css")}${read("opening.css")}${read("team.css")}</style></head><body><a class="skip" href="#main">Skip to content</a><div id="root"></div><dialog></dialog><div id="notice" role="status"></div><script type="application/json" id="reel">${JSON.stringify(shots)}</script><script>${app.replaceAll("</script", "<\\/script")}</script><!--${license.replaceAll("--", "—")}--></body></html>`;
  fs.writeFileSync(
    compare ? "StationAccord-Entrances.html" : "StationAccord-Studio.html",
    html,
  );
}

fs.mkdirSync("dist", {recursive: true});
fs.cpSync("portraits", "dist/portraits", { recursive: true });
fs.copyFileSync("StationAccord-Studio.html", "dist/index.html");
for (const file of ["favicon.ico", "favicon.svg", "apple-touch-icon.png", "favicon-32.png"]) {
  fs.copyFileSync("brand/" + file, "dist/" + file);
}
