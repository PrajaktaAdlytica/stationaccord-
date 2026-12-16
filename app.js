import { team } from "./team.js";
import { studio, invitation as inviteArtwork, footerArt } from "./studio.js";
import { mountCharts } from "./charts.js";
import { start, end, journey } from "./journey.js";
import {
  Maximize2,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Map,
  FileSearch,
  Route,
  Monitor,
  Menu,
  X,
  Check,
  Download,
  RotateCcw,
  History,
  ChevronRight,
  ListChecks,
  Info,
} from "lucide";
import { gsap } from "gsap";
import { home, startStory, frames } from "./film.js";
const $ = (s, p = document) => p.querySelector(s),
  $$ = (s, p = document) => [...p.querySelectorAll(s)];
const ic = (obj, n = 19) =>
  '<svg width="' +
  n +
  '" height="' +
  n +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  obj
    .map(
      ([tag, attrs]) =>
        "<" +
        tag +
        " " +
        Object.entries(attrs)
          .filter(([k]) => k !== "key")
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("") +
  "</svg>";
const next = ic(ArrowRight),
  out = ic(ArrowUpRight),
  down = ic(ChevronDown, 15),
  badge = '<span class="badge">Demo · Simulated data</span>',
  logo =
    '<a href="#home" class="brand" aria-label="StationAccord home">' +
    MARK +
    "StationAccord</a>";
const link = (href, txt, style = "primary", icon = next) =>
  '<a class="btn ' + style + '" href="#' + href + '">' + txt + icon + "</a>";
const products = [
  [
    "station-access-map",
    "Station Access Map",
    Map,
    "Confirm every step-free link.",
    "Turn a floor plan and its legend into a connected map of passages, gates and lifts. Check direction and access between levels before relying on a route.",
    "Station plan P-12, level IDs and a confirmed list of doors and lifts.",
    "Check which lifts connect West Hall to Platform 2. The map distinguishes the west lift from the alternative in East Hall.",
    "plan",
    "Inspect the plan",
  ],
  [
    "closure-reconciliation",
    "Closure Reconciliation",
    FileSearch,
    "Match the notice to the right lift.",
    "AI proposes which doors, roads and lifts a notice affects. Coordinators check the proposed match and time window against the original record.",
    "Maintenance notice M-41, asset references, plan legend and operating hours.",
    "“P2 west lift” refers to Lift 1. Check that its closure from 19:30 to 22:00 affects the direct link to Platform 2.",
    "sources",
    "Check the match",
  ],
  [
    "detour-review",
    "Detour Review",
    Route,
    "See where a detour breaks.",
    "Compare route distance, gate hours and field verification. An unchecked link keeps the route out of the approval queue.",
    "Candidate routes, access schedule H-7 and field report F-9.",
    "At 20:15, the shorter route leads to a closed gate. The East Hall route is 55 m longer and has a current field check.",
    "routes",
    "Compare alternatives",
  ],
  [
    "passenger-update",
    "Passenger Update",
    Monitor,
    "Approve the message passengers see.",
    "Carry the route, expiry and decision history into a display preview. A passenger information lead checks the wording before release.",
    "Reviewed route, display window, reviewer identity and channel.",
    "Preview the East Hall directions for Platform 2. The demo exports an approved sample locally and never sends a passenger message.",
    "update",
    "Preview the update",
  ],
];
const cases = ["CR-017", "CR-018"],
  sources = [
    [
      "P-12",
      "Station plan",
      "02 Dec · v4",
      "The West Hall lift (L1) and the East Hall lift (L3) both serve Platform 2. Gate C controls the short passage to L3.",
    ],
    [
      "M-41",
      "Maintenance notice",
      "10 Dec · v2",
      "P2 west lift unavailable 19:30–22:00 for works.",
    ],
    [
      "H-7",
      "Access hours",
      "09 Dec · v3",
      "Gate C closes at 20:00. Lift 3 operates until 21:00. East Hall stays open until 22:00.",
    ],
    [
      "F-9",
      "Field report",
      "10 Dec · v1",
      "20:10 · Staff checked the East Hall passage, doors and Lift 3 through to Platform 2. Valid until 20:45.",
    ],
  ];
const message =
  "Lift 1 is closed. From West Hall, follow signs to East Hall and take Lift 3 to Platform 2. This update is valid until 20:45.";
const pd = (p) => "products/" + p[0],
  demoLink = (view = "sources", i = 0) => "demo/" + cases[i] + "?view=" + view;
const local = {
  get(k, f) {
    try {
      return JSON.parse(sessionStorage.getItem(k)) ?? f;
    } catch {
      return f;
    }
  },
  set(k, v) {
    try {
      sessionStorage.setItem(k, JSON.stringify(v));
    } catch {}
  },
};
let root = $("#root"),
  modal = $("dialog"),
  page = "",
  cleanup = () => {},
  reduced = () =>
    matchMedia("(prefers-reduced-motion: reduce)").matches || motionOff;
let motionOff = local.get("saMotion", false),
  events = local.get("saMetrics", {}),
  records = local.get("saCase-v2", [fresh(), fresh()]),
  ci = 0,
  view = "sources",
  src = 1;
function fresh() {
  return { status: "open", match: false, history: [], exported: false };
}
function track(event) {
  events[event] = (events[event] || 0) + 1;
  local.set("saMetrics", events);
}
function toast(s) {
  $("#notice").textContent = s;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => ($("#notice").textContent = ""), 3000);
}

const art = (n, title = "", css = "") =>
  `<img src="${frames[n - 1]}" alt="${title}" decoding="async" class="${css}">`;
const scenes = [3, 8, 11, 5];
const bullets = [
  [
    ["Trace the path", "Connect each entrance to its platform across levels."],
    ["Check the legend", "Resolve short asset names against a station plan."],
    [
      "Flag the gaps",
      "Keep an unconfirmed doorway out of a step-free journey.",
    ],
  ],
  [
    [
      "Read the notice",
      "Identify the affected asset and the start and end of works.",
    ],
    [
      "Check the match",
      "Compare the proposed closure with the plan and known aliases.",
    ],
    [
      "Record the decision",
      "Confirm the affected link or assign a field check.",
    ],
  ],
  [
    ["Check the clock", "A gate can close before the lift returns to service."],
    [
      "Compare distances",
      "Weigh the shorter path against a longer verified passage.",
    ],
    [
      "Check the evidence",
      "Read the latest staff report and its expiry before review.",
    ],
  ],
  [
    [
      "Prepare directions",
      "Name the hall, lift and destination in passenger language.",
    ],
    [
      "Get approval",
      "The passenger information lead checks the route and expiry.",
    ],
    [
      "Keep a record",
      "Export the approved message, sources and review history.",
    ],
  ],
];
const descriptions = [
  "Check step-free links across station levels.",
  "Match maintenance notices to station assets.",
  "Compare distance, hours and staff checks.",
  "Approve directions and record when they expire.",
];
const scenesAlt = [
  "Technical section of the station showing two floors and a closed lift",
  "Illuminated lift sign meeting the lift shaft on the station drawing",
  "Dashed route blocked at a bank of gates",
  "A passenger follows a sign for Lift 3 to Platform 2",
];
const pageLink = (href, txt) =>
  `<a class="textlink" href="#${href}">${txt}${out}</a>`;
const kicker = (s) => `<div class="cap">${s}</div>`;
const menuLinks = () =>
  products
    .map(
      (p, i) =>
        `<a href="#${pd(p)}">${ic(p[2])}<span>${p[1]}<small>${descriptions[i]}</small></span></a>`,
    )
    .join("");
function header() {
  return `<header>${logo}<nav aria-label="Main" id="nav"><div class="drop"><button aria-expanded="false" data-do="products">Products ${down}</button><div class="pop" hidden>${menuLinks()}<a href="#products">${next}All products</a></div></div><a href="#demo">Demo</a><a href="#about">About</a><a href="#contact">Contact</a><a href="#pilot" class="onlymobile">Request a paid pilot</a><a href="#sign-in" class="onlymobile">Sign in</a></nav><div class="navbuttons"><a class="sign" href="#sign-in">Sign in</a>${link("pilot", "Request a paid pilot", "ink", out)}<a class="mobdemo" href="#pilot">Pilot ${out}</a><button class="hamb" data-do="menu" aria-label="Navigation menu" aria-expanded="false">${ic(Menu, 24)}</button></div></header>`;
}
function foot() {
  return `<footer class="sitefoot"><div class="footlinks"><div>${logo}<p>Step-free detours for rail<br> and metro teams.</p>${pageLink("contact", "Request a demo")}</div>
<div>${kicker("Products")}${products.map((p) => `<a href="#${pd(p)}">${p[1]}</a>`).join("")}</div>
<div>${kicker("StationAccord")}<a href="#about">About us</a><a href="#team">Team</a><a href="#pilot">Paid pilot</a><a href="#contact">Contact</a><a href="#sign-in">Sign in</a></div>
<div>${kicker("Explore")}<a href="#demo">Open workbench</a><a href="#evaluation">Evaluation plan</a><a href="#demo/CR-018?view=sources">Unresolved case</a><button data-do="top">Back to top ${ic(ArrowUpRight, 16)}</button></div></div>
${footerArt()}<div class="legal"><span>© StationAccord 2026</span><a href="#privacy">Privacy</a><button data-do="motion">Motion ${reduced() ? "off" : "on"}</button><button data-do="metrics">Local activity</button></div></footer>`;
}
function collection() {
  const tag = page === "products" ? "h1" : "h2";
  return `<section class="collection chapter" tabindex="-1"><div class="pairhead">${kicker("The product suite")}<${tag}>From a floor plan<br>to a passenger update.</${tag}></div>
<div class="catalogue"><div class="folio" aria-hidden="true">${scenes.map((n, i) => `<div class="plate ${i === 1 ? "current" : ""}">${art(n)}<span>0${i + 1} / 04 &nbsp; &nbsp; ${products[i][1]}</span></div>`).join("")}</div>
<div class="directory">${products.map((p, i) => `<a href="#${pd(p)}" data-item="${i}"><small>0${i + 1}</small><span><b>${p[1]}</b>${descriptions[i]}${i === 1 ? "<em>Paid pilot</em>" : ""}</span>${out}</a>`).join("")}</div></div></section>`;
}
function exercise() {
  return `<section class="exercise chapter"><div>${kicker("North Quay Metro · Fictional case")}<h2>Would you approve<br>this detour?</h2><p class="bigcopy">The west lift is down. Gate C closed at 20:00. What changes if the station team hasn’t checked the East Hall passage?</p><div class="selector" role="group" aria-label="Field report"><button aria-pressed="true" data-example="0">Checked at 20:10</button><button aria-pressed="false" data-example="1">Report missing</button></div>${pageLink("demo/CR-017?view=sources", "Open case CR-017")}</div><div class="sample" aria-live="polite">${example(0)}</div></section>`;
}
function example(i) {
  return `<div class="row">${badge}<small>${cases[i]}</small></div>${routeMap(i, 3)}${compare(i)}<p>${i ? "Hold for a field check. The East Hall doors and Lift 3 are unverified." : "Ready for staff review. The 140 m East Hall route was checked through to Platform 2."}</p>`;
}
const invitation = () =>
  inviteArtwork(link("pilot", "Request a paid pilot", "primary", out));
function product(p) {
  const i = products.indexOf(p),
    n = products[(i + 1) % 4];
  return `<section class="featureHero feature${i}">${art(scenes[i], scenesAlt[i], "scenery")}<div>${kicker(`Products &nbsp; / &nbsp; 0${i + 1} &nbsp; / &nbsp; ${p[1]}`)}<h1>${p[3]}</h1><p>${p[4]}</p><div class="actions">${link(demoLink(p[7]), p[8], "primary", out)}${pageLink("pilot", "Paid pilot")}</div></div></section>
<section class="chapter showcase"><div>${kicker(p[1])}<h2>${["Read the station in layers.", "One lift, two names.", "The extra 55 metres.", "What passengers see."][i]}</h2><p class="bigcopy">${p[6]}</p><h3>What you’ll need</h3><p>${p[5]}</p>${pageLink(demoLink(p[7]), "Explore in the workbench")}</div>
<figure class="screenprint"><button data-shot="${i}" aria-label="Enlarge ${p[1]} screenshot">${art(13 + i, `CR-017 workbench showing ${p[1].toLowerCase()} with simulated station data`)}<span>${ic(Maximize2, 17)}</span></button><figcaption>${badge} North Quay Metro</figcaption></figure></section>
<section class="chapter workflow">${bullets[i].map(([name, desc], k) => `<div>${kicker("0" + (k + 1))}<h3>${name}</h3><p>${desc}</p></div>`).join("")}</section>
<a class="nextoffer" href="#${pd(n)}">${kicker("Next product")}<span>${n[1]} ${out}</span></a>`;
}
function about() {
  return `<section class="featureHero aboutfilm">${art(9, "An architectural drawing opens onto a sunlit concourse", "scenery")}<div>${kicker("About StationAccord")}<h1>The last few metres matter.</h1><p>A closed lift can turn an accessible journey into a dead end. We’re building a way for station teams to check every link before passengers set off.</p>${pageLink("contact", "Talk to the team")}</div></section>
<section class="chapter essay">${kicker("Our approach")}<div><h2>Station staff make the call.</h2><p>Floor plans tell us where a route goes. They can’t tell us whether a gate is locked tonight. StationAccord brings the maintenance notice, access hours and a dated field report into the same review.</p><p>AI suggests which link has changed. A coordinator verifies the match, then a passenger information lead approves the directions and expiry.</p><h3>What we’re testing</h3><p>StationAccord is a research-stage concept. The preview uses scripted suggestions and fictional records. A paid retrospective pilot would compare the results with your existing workflow. No pilot outcomes have been measured.</p>${pageLink("evaluation", "Explore the evaluation plan")}</div></section>${invitation()}`;
}
function signIn() {
  return `<section class="signin"><div class="night">${art(5, "A station passenger approaching the sign for East Hall and Lift 3")}<span>North Quay Metro &nbsp; / &nbsp; Platform 2</span></div><div>${badge}<h1>Station workspace</h1><p>Choose a fictional role to explore the station review. No password or live account is needed.</p>
${[
  ["Mira Shah", "Accessibility coordinator", "demo"],
  ["Alex Reed", "Passenger information lead", demoLink("update")],
  ["Sam Ellis", "Accessibility operations director", "evaluation"],
]
  .map(
    ([name, title, loc]) =>
      `<a class="role" href="#${loc}"><b>${name
        .split(" ")
        .map((t) => t[0])
        .join("")}</b><span>${name}<small>${title}</small></span>${next}</a>`,
  )
  .join("")}
<p class="tiny">This simulated sign-in opens a role’s starting view. You can follow the handoff between roles in the demo.</p>${pageLink("contact", "Request a guided demo")}</div></section>`;
}
function privacy() {
  return `<section class="chapter essay">${kicker("Privacy · 14 Dec 2026")}<div><h1>Privacy in the preview.</h1><p>This website demonstrates a fictional station. Please keep real station records, incident notes and passenger details out of the demo.</p>
 <h3>Review data and activity</h3><p>When available, session storage keeps your case decisions, evaluation settings, motion preferences and action counts in this tab. Activity counts exclude case notes, source records and form fields. There is no third-party analytics script.</p>
 <h3>Requests and downloads</h3><p>Forms create a local request file. They do not send your details to StationAccord. Downloads stay on your device until you delete them.</p>
 <h3>Hosting</h3><p>The offline file works without a network connection. If you open a hosted version, the hosting provider processes web requests to serve the site.</p>
 <h3>Clear this session</h3><p>Clear the demo decisions, local activity and evaluation settings stored by this preview. Files you downloaded are unaffected.</p><button class="btn outline" data-do="clear">Clear local session</button></div></section>`;
}

function inquiry(pilot) {
  const lead = pilot ? "Request a paid pilot." : "Talk to the team.";
  return `<section class="intake"><div class="lead">${art(pilot ? 12 : 10, pilot ? "A view across the estuary from a train window" : "Light reflected on a passing train")}<div>${kicker(pilot ? "Closure Reconciliation" : "Contact")}<h1>${lead}</h1><p>${pilot ? "Replay 30 overlapping station closures with a named reviewer. Agree on the baseline, scoring rules and fee before the evaluation starts." : "Plan a demo, discuss an integration or ask what records a pilot needs. For live travel help, contact your transport operator."}</p>${pilot ? pageLink("evaluation", "See the scorecard") : pageLink("demo", "Explore the demo")}</div></div>
 <form id="intake">${kicker(pilot ? "Pilot enquiry" : "Demo & enquiries")}<h2>${pilot ? "Scope the evaluation." : "How can we help?"}</h2>
 <label>Work email<input name="email" type="email" required placeholder="name@operator.org" autocomplete="email" maxlength="180"></label>
 <div class="pair"><label>Organisation<input name="organisation" required maxlength="140" pattern=".*\\S.*" autocomplete="organization"></label><label>Role<input name="role" required maxlength="120" pattern=".*\\S.*" autocomplete="organization-title"></label></div>
 ${pilot ? `<fieldset><legend>Available record types</legend>${["Station plans", "Closure notices", "Access hours", "Field checks", "Decision history", "Unsure"].map((t) => `<label><input type="checkbox" name="records" value="${t}">${t}</label>`).join("")}</fieldset>` : `<label>Topic<select name="topic"><option>Request a demo</option><option>Passenger information integration</option><option>Data requirements</option><option>Other enquiry</option></select></label>`}
 <label>${pilot ? "Which closed cases would you compare?" : "Message"} <small>(optional)</small><textarea rows="3" maxlength="800" name="message" placeholder="Please omit operational and personal records."></textarea></label>
 <label class="check"><input type="checkbox" name="permission" required value="yes">I agree to follow-up about this enquiry.</label>
 <div class="error" role="alert"></div><button class="btn primary">Save ${pilot ? "pilot" : "contact"} draft ${ic(Download)}</button>
 <p class="tiny">Local preview. Your draft downloads to this device. Nothing is sent. <a href="#privacy">Privacy</a></p></form></section>
 ${
   pilot
     ? `<section class="chapter workflow">${[
         [
           "01 / Set the baseline",
           "Use the same records",
           "Choose the strongest current process and agree on how to score wrong routes and holds.",
         ],
         [
           "02 / Name the owners",
           "Confirm permission",
           "A budget owner funds the comparison. A data owner authorises the sample and a named reviewer accepts the scoring rules.",
         ],
         [
           "03 / Score the replay",
           "Measure each decision",
           "Compare wrong-route rate and time to approved display across 30 past closures.",
         ],
       ]
         .map(([a, b, c]) => `<div>${kicker(a)}<h3>${b}</h3><p>${c}</p></div>`)
         .join("")}</section>`
     : ""
 }`;
}
const account = {
  operator: "North Quay Metro",
  buyer: "Sam Ellis · Accessibility operations director",
  dataOwner: "Ren Das · Station records lead",
  reviewOwner: "Mira Shah · Accessibility coordinator",
  baseline: "Shift log, access register and passenger desk sign-off",
  scope: "30 overlapping station closures",
  nextAction:
    "Agree the scoring plan with the reviewer and request data access.",
};
const milestones = [
  "Qualified buyer conversation",
  "Sample authorised by the data owner",
  "Named reviewer accepts scoring",
  "Interest in a paid evaluation",
  "Evaluation funded",
];
let trial = local.get("saTrial", { steps: [], rows: {} }),
  caseNumber = 1;
function totals() {
  const arr = Object.values(trial.rows);
  const metrics = ["current", "proposed"].map((key) => {
    const all = arr.map((v) => v[key]).filter(Boolean),
      approved = all.filter((v) => v.result !== "Hold");
    const minutes = approved.map((e) => e.minutes).sort((a, b) => a - b),
      n = minutes.length;
    const median = n
      ? Number(
          (
            (minutes[Math.floor(n / 2)] + minutes[Math.floor((n - 1) / 2)]) /
            2
          ).toFixed(2),
        )
      : null;
    return {
      approved: n,
      wrong: approved.filter((e) => e.result === "Wrong route").length,
      wrongRate: n
        ? Number(
            (
              (approved.filter((e) => e.result === "Wrong route").length / n) *
              100
            ).toFixed(1),
          )
        : null,
      medianMinutes: median,
      holds: all.length - n,
    };
  });
  return { count: arr.length, baseline: metrics[0], stationAccord: metrics[1] };
}
function evaluation() {
  const s = totals(),
    row = trial.rows[caseNumber] || {};
  const stat = (a, b, c) =>
    `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`;
  const score = (label, key, unit = "") =>
    stat(
      label,
      ...[s.baseline, s.stationAccord].map((x) =>
        s.count && x[key] != null ? x[key] + unit : "—",
      ),
    );
  return `<section class="lab chapter">${badge}<h1>Evaluation plan</h1><p class="bigcopy">Compare the same 30 closures with your current process. Use fictional decisions only. Entries stay in this tab.</p>
 <div class="labcols"><div><div class="labhead">${kicker("01 / Sample account")}<h2>North Quay Metro</h2></div>
 <dl>${Object.entries(account)
   .slice(1)
   .map(
     ([key, v], i) =>
       `<dt>${["Buyer", "Data owner", "Review owner", "Baseline", "Scope", "Next action"][i]}</dt><dd>${v}</dd>`,
   )
   .join("")}</dl>
 <div class="readiness">${kicker("Pilot commitments")}${milestones.map((v, j) => `<label class="check"><input type="checkbox" data-milestone="${j}" ${trial.steps.includes(j) ? "checked" : ""}>${v}</label>`).join("")}</div></div>
 <div><div class="labhead">${kicker("02 / Simulated scorecard")}<h2>${s.count} of 30 compared</h2></div>
 <progress aria-label="Cases compared" max="30" value="${s.count}"></progress><table><thead><tr><th>Measure</th><th>Baseline</th><th>StationAccord</th></tr></thead><tbody>${score("Approved", "approved")}${score("Wrong approvals", "wrong")}${score("Wrong-route rate", "wrongRate", "%")}${score("Median time", "medianMinutes", " min")}${score("Held for checks", "holds")}</tbody></table>
 <p class="tiny">Wrong-route rate counts wrong routes among approvals. Time runs from the notice to approved display. Holds are excluded from both measures. A dash means there is no measurement.</p>
 <form id="scoreform"><label>Replay case<select id="replay">${Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}" ${caseNumber === i + 1 ? "selected" : ""}>Case ${String(i + 1).padStart(2, "0")}${trial.rows[i + 1] ? " · Recorded" : ""}</option>`).join("")}</select></label>
 ${["current", "proposed"].map((k, i) => `<div class="pair"><label>${i ? "StationAccord" : "Baseline"}<select name="${k}" data-outcome="${k}" required><option value="">Choose decision</option>${["Correct route", "Wrong route", "Hold"].map((t) => `<option ${row[k]?.result === t ? "selected" : ""}>${t}</option>`).join("")}</select></label><label>Minutes<input name="${k}time" type="number" step="0.1" required min="0" max="10080" value="${row[k]?.minutes ?? ""}" ${row[k]?.result === "Hold" ? "disabled" : ""}></label></div>`).join("")}
 <button class="btn primary">${row.current ? "Update" : "Save"} comparison ${ic(Check)}</button></form></div></div>
 <div class="actions"><button class="btn outline" data-do="scoreexport">Export plan ${ic(Download)}</button>${link("pilot", "Request a paid pilot", "primary", out)}</div></section>`;
}
function saveScore(form) {
  const data = new FormData(form),
    get = (k) => ({
      result: data.get(k),
      minutes: data.get(k) === "Hold" ? null : Number(data.get(k + "time")),
    });
  trial.rows[caseNumber] = {
    current: get("current"),
    proposed: get("proposed"),
  };
  local.set("saTrial", trial);
  track("comparison_saved");
  caseNumber =
    Array.from({ length: 30 }, (_, i) => i + 1).find((n) => !trial.rows[n]) ||
    caseNumber;
  redraw("#replay");
  toast("Comparison saved in this tab");
}
document.addEventListener("change", (e) => {
  const el = e.target,
    k = el.dataset.outcome;
  if (k) el.form.elements[k + "time"].disabled = el.value === "Hold";
  if (el.id === "replay") {
    caseNumber = Number(el.value);
    redraw("#replay");
  }
  if (el.dataset.milestone != null) {
    trial.steps = $$("[data-milestone]:checked").map((t) =>
      Number(t.dataset.milestone),
    );
    local.set("saTrial", trial);
  }
  if (el.name === "records" && el.checked)
    $$('[name="records"]').forEach((t) => {
      if (t !== el && (t.value === "Unsure" || el.value === "Unsure"))
        t.checked = false;
    });
});
function saveMotion(value) {
  motionOff = value;
  local.set("saMotion", value);
  document.body.classList.toggle("nomove", reduced());
  const item = $('[data-do="motion"]');
  if (item) item.textContent = reduced() ? "Motion off" : "Motion on";
  window.dispatchEvent(new Event("journeypreference"));
  if (reduced()) $$(".enter").forEach((el) => el.classList.add("arrived"));
}
function finishSite() {
  let rootEl = $("header"),
    film = $(".film"),
    pics = $$(".folio .plate"),
    moving = $$(".scenery,.folio img,.lead img"),
    raf = 0;
  const aborted = new AbortController(),
    o = { signal: aborted.signal, passive: true };
  const panels = $$(".chapter:not(.lab):not(.callStation),.nextoffer");
  const reveal =
    window.IntersectionObserver && !reduced()
      ? new IntersectionObserver(
          (entries) => {
            for (const e of entries)
              if (e.isIntersecting) {
                e.target.classList.add("arrived");
                reveal.unobserve(e.target);
              }
          },
          { rootMargin: "0px 0px -4% 0px" },
        )
      : null;
  if (reveal)
    panels.forEach((node) => {
      node.classList.add("enter");
      reveal.observe(node);
    });
  function shift() {
    raf = 0;
    if (film)
      rootEl.classList.toggle(
        "solid",
        scrollY > film.offsetHeight - innerHeight * 0.87,
      );
    if (!reduced())
      moving.forEach((pic) => {
        const pos = pic.parentElement.getBoundingClientRect();
        if (pos.bottom > -40 && pos.top < innerHeight + 40)
          pic.style.transform =
            "translateY(" +
            Math.max(
              -6,
              Math.min(
                6,
                ((innerHeight * 0.5 - pos.top - pos.height * 0.5) /
                  innerHeight) *
                  11,
              ),
            ) +
            "%)";
      });
  }
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(shift);
  };
  window.addEventListener("scroll", schedule, o);
  window.addEventListener("resize", schedule, o);
  shift();
  $$(".directory a").forEach((a) => {
    const pick = () =>
      pics.forEach((pic, j) =>
        pic.classList.toggle("current", j === +a.dataset.item),
      );
    a.addEventListener(
      "pointermove",
      (e) => {
        if (
          e.pointerType === "mouse" &&
          (e.movementX || e.movementY) &&
          !pics[+a.dataset.item].classList.contains("current")
        )
          pick();
      },
      o,
    );
    a.addEventListener("focus", pick, o);
  });
  return () => {
    aborted.abort();
    reveal?.disconnect();
    cancelAnimationFrame(raf);
  };
}

const routeMap = (missing = false, focus = 1) =>
  `<svg class="routeMap" viewBox="0 0 490 192" role="img" aria-label="West Hall to Platform 2. Lift 1 and Gate C are closed. East Hall leads to Lift 3, ${missing ? "unverified" : "checked at 20:10"}"><defs><pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#d4e1da" stroke-width=".7"/></pattern></defs><path d="M0 0H490V192H0Z" fill="url(#grid)"/><path d="M20 85H100V27H355V83H413V32H468V158H379V129H346V168H94V125H20Z" fill="#fff" stroke="#cad6d0" stroke-width="2"/><path d="M45 105H130L183 52H323L376 105H444" fill="none" stroke="${missing ? "#99610d" : "#007455"}" stroke-width="6" ${missing ? 'stroke-dasharray="8 5"' : ""}/><path d="M130 105H270L323 52M130 105L177 149H202" stroke="#a59e98" stroke-width="4" fill="none" stroke-dasharray="6 5"/>${[
    [45, 105],
    [323, 52],
    [444, 105],
  ]
    .map(
      ([x, y]) =>
        '<circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="7" stroke="#16342b" stroke-width="4" fill="white"/>',
    )
    .join("")}${[
    [242, 105, 2],
    [202, 149, 1],
  ]
    .map(
      ([x, y, i]) =>
        '<g transform="translate(' +
        x +
        "," +
        y +
        ')"><circle r="' +
        (focus === i ? "13" : "10") +
        '" fill="#bd4936"/><path d="M-4 -4L4 4M4 -4L-4 4" stroke="#fff" stroke-width="2.6"/></g>',
    )
    .join(
      "",
    )}<g fill="#153b2e" font-size="14" font-weight="650"><text x="12" y="76">West Hall</text><text x="185" y="40">East Hall</text><text x="305" y="40">Lift 3</text><text x="394" y="137">Platform 2</text><text x="220" y="86">Gate C</text><text x="221" y="154">Lift 1</text></g></svg>`;
const status = (r, i) =>
  ({
    open: i ? "Check missing" : "Needs review",
    held: "Unresolved",
    reviewed: "Reviewed",
    approved: "Approved for demo",
  })[r.status];
const stateTag = (r, i) =>
  '<span class="tag ' +
  (i || r.status === "held" ? "warn" : "") +
  '">' +
  status(r, i) +
  "</span>";
function excerpt(i, j) {
  let s = sources[j];
  return `<div class="excerpt"><div class="micro">${s[0]} · ${i && j === 3 ? "Missing" : s[2]}</div><h4>${s[1]}</h4><p>${i && j === 3 ? "No field report for this case. Request a check of the East Hall doors and Lift 3." : "“" + s[3] + "”"}</p></div>`;
}
function compare(i) {
  return `<div class="option"><b>Gate C <small>85 m</small></b><span class="tag closed">Closed · 20:00</span></div><div class="option"><b>East Hall <small>140 m</small></b><span class="tag ${i ? "warn" : ""}">${i ? "Field check missing" : "Checked · 20:10"}</span></div>`;
}
function timing() {
  return `<div class="testTime"><div class="row"><strong>Test gate hours</strong><button data-time="early" aria-pressed="false">19:55</button><button data-time="now" aria-pressed="true">20:15</button></div><p role="status">At 20:15, Gate C has been closed for 15 minutes.</p><div class="tiny">Schedule only · The case remains fixed at 20:15.</div></div>`;
}
function panel(i, v, j, r) {
  if (v === "update")
    return `<div class="display"><small>Platform 2 · Passenger preview</small><h3>${i ? "Update blocked" : r.status === "approved" ? "Approved for demo" : "Draft · Approval required"}</h3><p>${i ? "East Hall has no field report for this case." : message}</p><small>Unsent · DEMO · SIMULATED DATA</small></div>`;
  if (v === "history")
    return `<div class="history"><h3>Decision history</h3>${[...r.history]
      .reverse()
      .map(
        (h) =>
          "<p><strong>" +
          h.action +
          "</strong><br>" +
          h.actor +
          " · " +
          new Date(h.time).toLocaleTimeString() +
          "</p>",
      )
      .join(
        "",
      )}<p>Case opened · 20:15 station time<br>AI proposed matching M-41 to Lift 1.</p><small>Export · ${r.exported ? "File generated" : "Not generated"}</small></div>`;
  return `${routeMap(i, j)}${v === "plan" ? "<h4>West Hall → Platform 2</h4><p>Direct · Lift 1 (west), closed<br>Short passage · Gate C to Lift 3, closed<br>East Hall · Passage, doors and Lift 3, " + (i ? "unchecked" : "verified") + "</p>" : v === "sources" ? '<div class="finding"><span class="micro">AI suggestion</span><h3>Match “P2 west lift” to Lift 1</h3><p>Close the direct link to Platform 2 from 19:30 to 22:00. Check the plan legend against M-41.</p></div>' : ""}${v !== "plan" ? compare(i) : ""}${v === "routes" ? timing() : ""}`;
}
function decision(i, r) {
  let lead = r.status === "reviewed",
    ok = r.status === "approved",
    held = r.status === "held";
  let text = held
    ? "Awaiting duty lead · " + r.reason
    : ok
      ? "Approved for display · Unsent"
      : lead
        ? "Review the passenger preview"
        : i
          ? "East Hall needs a field check"
          : r.match
            ? "East Hall is eligible for review"
            : "Confirm the proposed lift match";
  return `<section class="decision"><div><span class="micro">${lead || ok ? "Alex Reed · Passenger lead" : "Mira Shah · Coordinator"}</span><h3>${text}</h3></div><div class="actions">${ok ? `<button class="btn primary" data-do="export">${ic(Download)} ${r.exported ? "Export again" : "Export record"}</button>` : held ? `<button class="btn outline" data-do="reopen">Reopen review</button>` : `<button class="btn outline" data-do="hold">${lead ? "Return for review" : "Keep unresolved"}</button><button class="btn primary" data-do="${lead ? "approve" : r.match ? "review" : "confirm"}" ${i ? "disabled" : ""}>${lead ? "Approve preview" : i ? "Review blocked" : r.match ? "Mark reviewed" : "Confirm match"} ${next}</button>`}</div></section>`;
}
function workspace() {
  let i = ci,
    r = records[i];
  return `<div class="desk"><div class="row"><div class="micro">Closure Reconciliation</div>${badge}<button class="reset" data-do="reset">${ic(RotateCcw, 15)} Reset demo</button></div>
 <h1>West Hall to Platform&nbsp;2</h1><p class="caseMeta">${cases[i]} · 10 Dec 2026 · 20:15–20:45 local time <span>North Quay Metro</span></p>
 <div class="deskgrid"><aside><h4>Case queue <small>2</small></h4>${cases.map((id, k) => `<a class="case ${i === k ? "chosen" : ""}" href="#${demoLink("sources", k)}"><b>${id}</b>${stateTag(records[k], k)}</a>`).join("")}<p class="tiny">Fictional station records. Decisions stay in this tab.</p><a class="eval-link" href="#evaluation">Evaluation plan ${out}</a></aside><section class="center"><div class="tabs">${["plan", "sources", "routes", "update", "history"].map((t, k) => '<a href="#' + demoLink(t, i) + '" ' + (view === t ? 'aria-current="page"' : "") + ">" + ["Plan", "Finding", "Routes", "Update", "History"][k] + "</a>").join("")}</div>${panel(i, view, src, r)}</section>
 <section class="sources"><h4>Source records</h4>${sources.map(([id, n], k) => '<button class="' + (k === src ? "chosen" : "") + '" data-source="' + k + '" aria-pressed="' + (k === src) + '"><span>' + id + "</span>" + n + (i && k === 3 ? " · Missing" : "") + ic(ChevronRight, 15) + "</button>").join("")}${excerpt(i, src)}</section>
 ${decision(i, r)}</div><div class="note">${ic(Info, 16)} ${r.status === "approved" ? "Only a local JSON export is available. No passenger update was sent." : i ? "No report verifies the East Hall doors and Lift 3. Assign a check to the duty lead." : "The checked route is valid until 20:45. Approval requires a separate passenger lead decision."}</div></div>`;
}
function render(stay = false) {
  let [path, query] = location.hash.slice(1).split("?"),
    last = page;
  page = path || "home";
  let p = products.find((p) => pd(p) === page),
    isDemo = page === "demo" || /^demo\/CR-01[78]$/.test(page),
    was = last.startsWith("demo"),
    isHome = ["home", "how"].includes(page);
  if (isDemo) {
    ci = +page.endsWith("18");
    view = new URLSearchParams(query).get("view") || "sources";
    if (!["plan", "sources", "update", "routes", "history"].includes(view))
      view = "sources";
    if (!stay) {
      src = ci ? 3 : ({ plan: 0, routes: 2, update: 3 }[view] ?? 1);
      if (!was) track("demo_opened");
    }
  }
  if (modal.open) modal.close();
  $("#notice").textContent = "";
  cleanup();
  cleanup = () => {};
  document.title =
    (p?.[1] ||
      {
        "sign-in": "Station workspace",
        evaluation: "Evaluation plan",
        privacy: "Privacy",
        team: "Team",
        products: "Products",
      }[page] ||
      (isHome
        ? "Step-free station detours"
        : isDemo
          ? "Closure Reconciliation"
          : page === "pilot"
            ? "Paid pilot"
            : page === "about"
              ? "About"
              : page === "contact"
                ? "Contact"
                : "StationAccord")) + " · StationAccord";
  let content = isHome
    ? home() +
      start(frames) +
      collection() +
      exercise() +
      end(frames) +
      invitation()
    : isDemo
      ? workspace()
      : p
        ? product(p)
        : ["pilot", "contact"].includes(page)
          ? inquiry(page === "pilot")
          : page === "privacy"
            ? privacy()
            : page === "team" ? team(true) : page === "about"
              ? about()
              : page === "products"
                ? collection() + exercise() + invitation()
                : page === "evaluation"
                  ? evaluation()
                  : page === "sign-in"
                    ? signIn()
                    : '<section class="chapter essay"><h1>Page unavailable</h1>' +
                      link("home", "Return home") +
                      "</section>";
  document.body.classList.toggle("cinema", isHome);
  document.documentElement.classList.toggle("screening", isHome);
  document.querySelector('meta[name="theme-color"]').content = isHome
    ? "#060d0d"
    : "#f7f9f7";
  root.innerHTML =
    header() + '<main id="main" tabindex="-1">' + content + "</main>" + foot();
  if (!stay && !(was && isDemo)) {
    scrollTo(0, 0);
    $("#main").focus({ preventScroll: true });
  }
  if (isHome) {
    cleanup = startStory({
      reduced,
      track,
      page,
      remember: (v) => {
        saveMotion(v);
      },
    });
  }
  const leaveStudio = studio(root, page, frames, reduced);
  const removeCharts = mountCharts(root, page, trial);
  const leaveJourney = isHome ? journey(reduced, track) : null;
  const leave = cleanup,
    finish = finishSite();
  cleanup = () => {
    leaveStudio();
    removeCharts();
    leaveJourney?.();
    leave();
    finish();
  };
  document.body.classList.toggle("nomove", reduced());
  if (
    !stay &&
    page !== last &&
    ["pilot", "contact", "evaluation", "sign-in"].includes(page)
  )
    track(page.replace("-", "_") + "_opened");
  if ($("#intake"))
    $("#intake").oninput = () => {
      if (!$("#intake").dataset.start) {
        track("form_started");
        $("#intake").dataset.start = "yes";
      }
    };
}
function pop(html) {
  modal.classList.remove("zoomshot");
  modal.innerHTML =
    '<button class="close" data-do="close" aria-label="Close dialog">' +
    ic(X) +
    "</button>" +
    html;
  modal.setAttribute("aria-label", $("h2", modal)?.textContent || "Details");
  modal.showModal();
  if (!reduced())
    gsap.fromTo(
      modal,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.2 },
    );
}
document.addEventListener("focusin", (event) => {
  const nav = $("#nav");
  if (!nav || event.target.closest(".hamb, .drop")) return;
  if (nav.classList.contains("show") && !nav.contains(event.target)) {
    closeMenus();
  } else if (!$(".pop").hidden) {
    $(".pop").hidden = true;
    $('[data-do="products"]').setAttribute("aria-expanded", "false");
  }
});
function closeMenus() {
  $(".pop").hidden = true;
  $('[data-do="products"]').setAttribute("aria-expanded", "false");
  $("#nav").classList.remove("show");
  $(".hamb").setAttribute("aria-expanded", "false");
}
function download(obj, name) {
  let url = URL.createObjectURL(
      new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = name + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function mutate(action, status, lead = false) {
  let r = records[ci];
  r.history.push({
    action,
    actor: lead ? "Alex Reed · Passenger lead" : "Mira Shah · Coordinator",
    time: new Date().toISOString(),
    from: r.status,
    to: status,
  });
  r.status = status;
  local.set("saCase-v2", records);
}
function redraw(focus) {
  const y = scrollY;
  render(true);
  window.scrollTo(0, y);
  if (focus) {
    const e = $(focus);
    e?.focus({ preventScroll: true });
  }
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("button,a"),
    a = b?.dataset.do,
    r = records[ci];
  if (e.target === modal && e.target.getBoundingClientRect) {
    const q = modal.getBoundingClientRect();
    if (
      e.clientX < q.left ||
      e.clientX > q.right ||
      e.clientY < q.top ||
      e.clientY > q.bottom
    )
      modal.close();
  }
  if (a === "menu") {
    let state = $("#nav").classList.toggle("show");
    b.setAttribute("aria-expanded", state);
    if (state) $('[data-do="products"]').focus();
    return;
  }
  if (a === "products") {
    $(".pop").hidden = !$(".pop").hidden;
    b.setAttribute("aria-expanded", !$(".pop").hidden);
    return;
  }
  closeMenus();
  if (!b) return;
  if (b.classList.contains("skip")) {
    e.preventDefault();
    $("#main").focus();
    return;
  }
  if (b.tagName === "A" && b.hash === location.hash) {
    e.preventDefault();
    render();
    return;
  }
  if (a === "top")
    scrollTo({ top: 0, behavior: reduced() ? "instant" : "smooth" });
  if (a === "scoreexport")
    download(
      {
        label: "DEMO · SIMULATED DATA",
        account,
        commitments: trial.steps.map((j) => milestones[j]),
        simulatedComparisons: trial.rows,
        scorecard: totals(),
      },
      "StationAccord-Evaluation-DEMO",
    );
  if (b.dataset.shot != null) {
    const i = Number(b.dataset.shot);
    pop(
      "<h2>" +
        products[i][1] +
        "</h2>" +
        art(13 + i, "Workbench screenshot for " + products[i][1]) +
        link(demoLink(products[i][7]), products[i][8]),
    );
    modal.classList.add("zoomshot");
  }
  if (b.dataset.example != null) {
    const i = Number(b.dataset.example);
    $$(".selector button").forEach((el) =>
      el.setAttribute("aria-pressed", el === b),
    );
    $(".sample").innerHTML = example(i);
    $(".exercise .textlink").href = "#" + demoLink("sources", i);
    $(".exercise .textlink").innerHTML = "Open case " + cases[i] + out;
    track(i ? "missing_example" : "verified_example");
  }
  if (b.dataset.time) {
    $$(".testTime button").forEach((t) =>
      t.setAttribute("aria-pressed", t === b),
    );
    $(".testTime p").textContent =
      b.dataset.time === "early"
        ? "Gate C is scheduled to close in five minutes. Opening hours alone cannot verify the full detour."
        : "At 20:15, Gate C has been closed for 15 minutes.";
  }
  if (a === "approval") {
    pop(
      badge +
        '<h2>Example approval</h2><div class="excerpt"><div class="micro">CR-017 · 10 DEC · 20:15</div><h4>Passenger information lead</h4><p>“' +
        message +
        "”</p></div>" +
        excerpt(0, 3) +
        "<p>This example leaves your review queue unchanged.</p>" +
        link(demoLink("update"), "Review the passenger update"),
    );
  }
  if (b.dataset.evidence != null) {
    let j = +b.dataset.evidence;
    track("source_opened");
    pop(
      badge +
        "<h2>Source record</h2>" +
        excerpt(0, j) +
        link(
          demoLink(["plan", "sources", "routes", "update"][j]),
          "Open case CR-017",
        ),
    );
  }
  if (b.dataset.source != null) {
    src = +b.dataset.source;
    track("source_opened");
    redraw('[data-source="' + src + '"]');
    if (innerWidth < 850) $(".excerpt").scrollIntoView({ block: "nearest" });
  }
  if (a === "close") modal.close();
  if (a === "confirm" && !ci && r.status === "open") {
    r.match = true;
    mutate("Confirmed M-41 matches Lift 1", "open");
    redraw('[data-do="review"]');
    toast("Match confirmed · East Hall checked");
  }
  if (a === "review" && !ci && r.match && r.status === "open") {
    mutate("Reviewed 140 m route via East Hall and Lift 3", "reviewed");
    track("review_saved");
    location.hash = demoLink("update");
    redraw();
    $(".display")?.scrollIntoView({ block: "center" });
    toast("Reviewed · Now acting as passenger lead");
  }
  if (a === "approve" && !ci && r.match && r.status === "reviewed") {
    pop(
      badge +
        "<h2>Approve this preview?</h2><p>" +
        message +
        '</p><p class="tiny">Alex Reed · Passenger information lead<br>This will not send a live message.</p><button class="btn primary" data-do="approved">Approve for demo ' +
        ic(Check) +
        "</button>",
    );
  }
  if (a === "approved" && !ci && r.match && r.status === "reviewed") {
    mutate("Approved the 20:15–20:45 passenger preview", "approved", true);
    track("preview_approved");
    redraw('[data-do="export"]');
    toast("Preview approved · No message sent");
  }
  if (a === "hold") {
    pop(
      badge +
        '<h2>Request a field check</h2><p>Assign to the station duty lead. Approval and export will remain blocked.</p><label>Reason<select id="reason"><option>Field verification required</option><option>Recheck access hours</option><option>Confirm plan version</option></select></label><button data-do="held" class="btn primary">Keep unresolved ' +
        next +
        "</button>",
    );
  }
  if (a === "held") {
    r.reason = $("#reason").value;
    mutate(
      "Assigned to duty lead · " + r.reason,
      "held",
      r.status === "reviewed",
    );
    track("hold_saved");
    redraw('[data-do="reopen"]');
    toast("Unresolved · Check assigned");
  }
  if (a === "reopen") {
    r.match = false;
    mutate("Reopened for review", "open");
    redraw('[data-do="hold"]');
  }
  if (a === "export" && !ci && r.match && r.status === "approved") {
    try {
      let time = new Date().toISOString();
      download(
        {
          label: "DEMO · SIMULATED DATA",
          case: "CR-017",
          station: "North Quay Metro",
          window: "2026-12-10 20:15–20:45 station local time",
          recordTime: "Fixed fictional replay",
          route: "West Hall → East Hall → Lift 3 → Platform 2",
          distanceMetres: 140,
          reason:
            "Lift 1 unavailable and Gate C closed. East route checked at 20:10.",
          sources,
          reviewer: "Mira Shah",
          approvedBy: "Alex Reed",
          message,
          decisionHistory: r.history,
          exportStatus: "Generated locally",
          generatedAt: time,
          published: false,
        },
        "StationAccord-CR-017-DEMO",
      );
      r.exported = true;
      mutate("Created local JSON export", "approved", true);
      track("export_created");
      redraw('[data-do="export"]');
      toast("Demo record generated");
    } catch {
      toast("Could not create file. Try exporting again.");
    }
  }
  if (a === "reset")
    pop(
      '<h2>Reset both cases?</h2><p>This clears local decisions and history. Files already saved will stay on your device.</p><button data-do="resetOK" class="btn primary">Reset demo</button>',
    );
  if (a === "clear") {
    pop(
      '<h2>Clear this session?</h2><p>Remove local decisions, the evaluation plan, activity counts and motion settings.</p><button class="btn primary" data-do="clearOK">Clear session</button>',
    );
    return;
  }
  if (a === "resetOK" || a === "clearOK") {
    records = [fresh(), fresh()];
    local.set("saCase-v2", records);
    if (a === "clearOK") {
      trial = { steps: [], rows: {} };
      caseNumber = 1;
      local.set("saTrial", trial);
      events = {};
      motionOff = false;
      local.set("saMetrics", {});
      local.set("saMotion", false);
    }
    redraw();
    toast("Local data reset");
  }
  if (a === "motion") {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      toast("Your device has reduced motion enabled.");
      return;
    }
    saveMotion(!motionOff);
    window.dispatchEvent(new Event("stationmotion"));
    toast(reduced() ? "Motion off" : "Motion on");
  }
  if (a === "metrics")
    pop(
      "<h2>Local activity</h2><p>Anonymous action counts in this tab. No events are sent.</p>" +
        (Object.entries(events)
          .map(
            ([key, n]) =>
              '<div class="score">' +
              key.replaceAll("_", " ") +
              " <b>" +
              n +
              "</b></div>",
          )
          .join("") || "<p>No actions yet.</p>") +
        link("privacy", "Privacy details", "outline"),
    );
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.open) {
    if (!$(".pop").hidden) {
      $(".pop").hidden = true;
      $('[data-do="products"]').setAttribute("aria-expanded", "false");
      $('[data-do="products"]').focus();
    } else if ($("#nav").classList.contains("show")) {
      closeMenus();
      $(".hamb").focus();
    }
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id === "scoreform") {
    saveScore(e.target);
    return;
  }
  let f = e.target,
    d = new FormData(f),
    types = d.getAll("records");
  if (page === "pilot" && !types.length) {
    $(".error").textContent = "Select a record type or Unsure.";
    $("input[name=records]").focus();
    return;
  }
  download(
    {
      ...Object.fromEntries(d),
      type: page,
      records: types,
      status: "Local draft · unsent",
    },
    "StationAccord-" + page + "-request",
  );
  track(page === "pilot" ? "paid_pilot_draft_saved" : "contact_draft_saved");
  f.innerHTML =
    "<h2>Request copy prepared.</h2><p>Your draft was generated locally. Nothing was sent to StationAccord.</p>" +
    link("home", "Back to home");
});
window.addEventListener("hashchange", () => render());
matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
  "change",
  () => {
    saveMotion(motionOff);
    window.dispatchEvent(new Event("stationmotion"));
  },
);
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
render();
