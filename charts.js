const report = [
  "54nncezj/passenger-lifts-factsheet-2024-25-rail-periods-8-13",
  "fpylb3wm/passenger-lifts-factsheet-2025-26-rail-periods-8-13",
].map((f) => `https://dataportal.orr.gov.uk/media/${f}.pdf#page=3`);
const orr = [
  {
    year: "2024–25",
    dates: "13 Oct 2024 – 31 Mar 2025",
    faults: "4,334",
    causes: [63, 23, 14],
    hours: 27.0,
    week: 210,
    lifts: "1,351",
  },
  {
    year: "2025–26",
    dates: "12 Oct 2025 – 31 Mar 2026",
    faults: "4,307",
    causes: [57, 29, 14],
    hours: 21.3,
    week: 105,
    lifts: "1,403",
  },
];
const causes = ["Wear and tear", "Misuse and vandalism", "External factors"];
const $ = (el, s) => el.querySelector(s);
const all = (el, s) => Array.from(el.querySelectorAll(s));
const add = (el, where, html) => el.insertAdjacentHTML(where, html);
const fmt = (n) => String(n).padStart(2, "0");
const time = (n) =>
  fmt(Math.floor((1170 + n) / 60)) + ":" + fmt((1170 + n) % 60);
const tabs = (name, labels, sel = 0) =>
  `<div class="vzTabs" role="group" aria-label="${name}">${labels.map((v, i) => `<button type="button" data-idx="${i}" aria-pressed="${i === sel}">${v}</button>`).join("")}</div>`;
const ticks = (n, cx, cy, r, len, step = 5) =>
  Array.from(
    { length: n },
    (_, i) =>
      `<path d="M${cx} ${cy - r}v${i % step ? len * 0.4 : len}" transform="rotate(${(360 * i) / n} ${cx} ${cy})"/>`,
  ).join("");
const credit = () =>
  `<div class="vzCredits">ORR &nbsp; / &nbsp; Rail periods 8–13 &nbsp; · &nbsp; ${orr.map(({ year }, i) => `<a target="_blank" rel="noopener noreferrer" href="${report[i]}">${year} ↗</a>`).join(" &nbsp; ")}</div>`;
const intro = (k, h, t, fields = "", demo = true) =>
  `<div class="vzIntro"><div class="cap">${k}</div><h2>${h}</h2><p>${t}</p>${fields}${demo ? '<span class="vzDemo">Demo · Simulated data</span>' : ""}</div>`;
const wrap = (key, content, chart) =>
  `<section class="vz vzPanel vz-${key}">${content}<div class="vzGraph">${chart}</div></section>`;
function breakdown() {
  return `<figure class="vz vzHome" aria-label="Lift fault causes and comparisons"><div class="vzHomeTitle"><h3>What caused the faults?</h3>${tabs(
    "Reporting year for fault causes",
    orr.map((v) => v.year),
    1,
  )}</div>
 <div class="vzSplit"><div class="vzDonut"><div class="vzRound">
 <svg viewBox="0 0 240 240" aria-hidden="true"><g stroke="currentColor" stroke-width=".8" opacity=".48">${ticks(100, 120, 120, 118, 6, 5)}</g>
 ${causes.map((_, i) => `<circle class="vzArc vzColor${i}" cx="120" cy="120" r="90" fill="none" stroke-width="31" pathLength="100" transform="rotate(-90 120 120)" data-slice="${i}"/>`).join("")}</svg>
 <div class="vzCenter"><strong></strong><span></span></div></div>
 <div class="vzLegend" role="group" aria-label="Select a cause">${causes.map((c, i) => `<button data-slice="${i}"><i class="vzColor${i}"></i><span>${c}</span><b></b></button>`).join("")}<div aria-live="polite" class="vzNote"></div></div></div>
 <div class="vzBarGroup"><div class="vzBarHeading"><span>Mean repair time</span><strong>−21%</strong></div>
 ${orr.map((o, i) => `<div class="vzHBar"><div class="vzEnds"><span>${o.year}</span><b>${o.hours.toFixed(1)} h</b></div><div class="vzTrack"><i style="width:${(o.hours / 30) * 100}%;--delay:${i * 130}ms"></i></div></div>`).join("")}
 <div class="vzTicks" aria-hidden="true"><span>0</span><span>10</span><span>20</span><span>30 h</span></div>
 ${credit()}</div></div></figure>`;
}
function bindDonut(root) {
  let year = 1,
    selected = 0;
  function draw() {
    const v = orr[year];
    $(root, ".vzCenter strong").textContent = v.causes[selected] + "%";
    $(root, ".vzCenter span").textContent = causes[selected];
    $(root, ".vzNote").textContent = `${v.faults} faults · ${v.dates}`;
    let offset = 0;
    all(root, ".vzArc").forEach((a, i) => {
      a.style.strokeDasharray = `${v.causes[i] - 0.65} ${100 - v.causes[i] + 0.65}`;
      a.style.strokeDashoffset = -offset;
      a.style.strokeWidth = selected === i ? 35 : 26;
      offset += v.causes[i];
    });
    all(root, ".vzLegend button").forEach((b, i) => {
      b.setAttribute("aria-pressed", String(i === selected));
      $(b, "b").textContent = v.causes[i] + "%";
    });
  }
  choose(root, (i) => {
    year = i;
    draw();
  });
  all(root, "[data-slice]").forEach((el) =>
    el.addEventListener("click", () => {
      selected = +el.dataset.slice;
      draw();
    }),
  );
  draw();
}
function choose(root, handler) {
  const btns = all(root, ".vzTabs button");
  btns.forEach((b, n) =>
    b.addEventListener("click", () => {
      btns.forEach((e, i) => e.setAttribute("aria-pressed", String(i === n)));
      handler(n);
    }),
  );
}
function levelPlan() {
  const outer =
    "M32 178L180 104H455L550 153V224L453 273H285L250 256H104L32 220Z";
  const lift = (x, y, lit) =>
    `<g transform="translate(${x} ${y})" stroke="${lit ? "#a5ffcd" : "#fc9e66"}" stroke-width="1.6"><path d="M-23 -68V10L0 22L23 10V-68L0 -79Z" fill="${lit ? "#194939" : "#543629"}"/><path d="M-23 -68L0 -56L23 -68M0 -56V22M-19 12V-52L-4 -44V19M-12 -48V15M5 18V-45L19 -52V12M12 -48V15" fill="none"/></g>`;
  return `<svg class="vzPlan" viewBox="19 0 549 357" role="img" aria-label="Schematic of West Hall, Lift 1, Gate C and East Hall leading to Lift 3 and Platform 2.">
 <defs><pattern id="vzIso" width="42" height="21" patternUnits="userSpaceOnUse"><path d="M0 0L42 21M0 21L42 0" stroke="#dae3cd" opacity=".23" stroke-width=".7"/></pattern></defs>
 <g stroke="#84938c" stroke-linejoin="round"><path d="${outer}" transform="translate(0 14)" fill="#18201d"/><path d="${outer}" fill="#293631"/><path d="${outer}" fill="url(#vzIso)"/>
 <g stroke-width="1.5" fill="#1c2723"><path d="M32 176V149L180 76H456V103H180Z"/><path d="M458 77L550 126V153L458 104Z"/><path d="M297 273L248 246V218L297 245Z"/><path d="M380 272V245H452L550 196V224L453 272Z"/></g>
 ${Array.from({ length: 12 }, (_, i) => `<path d="M${200 + i * 21} 77v25" opacity=".75"/>`).join("")}
 <path d="M40 297H550M40 328H550" stroke-width="2"/>${Array.from({ length: 32 }, (_, i) => `<path d="M${49 + i * 16} 291v43" stroke-width="4" opacity=".52"/>`).join("")}</g>
 <path d="M84 186H112L201 125H390L446 160M112 186L160 155H350L406 140M112 186L155 214" fill="none" stroke="#aab8af" stroke-width="3" stroke-dasharray="4 6"/>
 ${lift(180, 243, false)}${lift(453, 141, true)}
 <g transform="translate(270 155)" stroke="#feae72" fill="#65422d" stroke-width="2">${[-1, 0, 1].map((i) => `<path d="M${i * 14} 13v-29h7v29Z"/>`).join("")}</g>
 <g fill="#fff9e7" font-family="Inter Tight,sans-serif" font-size="19" font-weight="540"><text x="34" y="114">West Hall</text><text x="277" y="56">East Hall</text><text x="441" y="44">Lift 3</text><text x="155" y="286">Lift 1</text><text x="249" y="202">Gate C</text><text x="362" y="222">Platform 2</text></g>
 <g class="vzTrace"></g></svg>`;
}
function plan() {
  return wrap(
    "plan",
    intro(
      "Station Access Map · P-12",
      "Follow a route.",
      "Choose a path from West Hall to Platform 2 at 20:15.",
      tabs("Route on the plan", ["East Hall", "Gate C", "Lift 1"]),
    ),
    `${levelPlan()}<div class="vzStatus" role="status"></div>`,
  );
}
function bindPlan(el) {
  const routes = [
    [
      "M84 186H112L201 125H390L446 160V190L482 208",
      "East Hall · 140 m",
      "Checked at 20:10",
    ],
    ["M84 186H112L160 155H248", "Gate C · 85 m", "Closed at 20:00"],
    ["M84 186H112L155 214", "Lift 1 · Direct", "Closed for works"],
  ];
  const show = (i) => {
    const [path, name, state] = routes[i],
      c = i ? "#ffa374" : "#a5ffcd";
    const [x, y] = [
      [482, 208],
      [248, 155],
      [155, 214],
    ][i];
    $(el, ".vzTrace").innerHTML =
      `<path class="vzRoute" stroke="${c}" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="6" d="${path}" pathLength="1"/>
  <circle cx="84" cy="186" r="6" fill="#0f1a16" stroke="#fff9e7" stroke-width="3"/>
  <g transform="translate(${x} ${y})"><circle class="vzDot" r="11" fill="${c}"/><path d="${i ? "M-4 -4l8 8M-4 4l8 -8" : "M-5 0l3 3l7 -7"}" fill="none" stroke="#11221c" stroke-width="2.5"/></g>`;
    $(el, ".vzStatus").innerHTML =
      `<b>${name}</b><span style="color:${c}">${state}</span>`;
  };
  show(0);
  choose(el, show);
}
function slider(label, min, max, value, step = 5) {
  return `<label class="vzSlider"><span>${label}</span><output>${time(value)}</output><input type="range" min="${min}" max="${max}" value="${value}" step="${step}" aria-label="${label}"></label>`;
}
function bindSlider(el, handler) {
  const input = $(el, "input"),
    read = () => {
      let n = +input.value;
      input.setAttribute("aria-valuetext", time(n));
      $(el, "output").textContent = time(n);
      input.style.setProperty(
        "--pct",
        ((n - input.min) / (input.max - input.min)) * 100 + "%",
      );
      handler(n);
    };
  input.addEventListener("input", read);
  read();
}
const windows = [
  ["Lift 1", 0, 90, "Closed"],
  ["Gate C", 0, 30, "Open"],
  ["Lift 3", 0, 90, "Open"],
  ["East Hall check", 40, 75, "Valid"],
];
function schedule() {
  return wrap(
    "schedule",
    intro(
      "Closure Reconciliation · M-41",
      "When do the hours overlap?",
      "Move through the evening to see which links are open and when the East Hall check applies.",
      slider("Station time", 0, 90, 45),
    ),
    `<div class="vzTimes">
 ${windows.map(([label, a, b, v], i) => `<div class="vzWindow"><div class="vzEnds"><b>${label}${i === 3 ? " · 20:10–20:45" : ""}</b><span></span></div><div class="vzTrack"><i style="--delay:${80 * i}ms;margin-left:${(a / 90) * 100}%;width:${((b - a) / 90) * 100}%"></i></div></div>`).join("")}
 <div class="vzTicks"><span>19:30</span><span>20:00</span><span>20:30</span><span>21:00</span></div></div>
 <div class="vzStatus" role="status"></div>`,
  );
}
function bindTime(el) {
  bindSlider(el, (n) => {
    const states = [
      "Closed",
      n < 30 ? "Open" : "Closed",
      n < 90 ? "Open" : "Closed",
      n < 40 ? "Not checked" : n < 75 ? "Valid" : "Expired",
    ];
    all(el, ".vzWindow").forEach((e, i) => {
      const label = $(e, "span");
      label.textContent = states[i];
      label.style.color = ["Open", "Valid"].includes(states[i])
        ? "#a5ffcd"
        : "#ffb683";
      e.style.setProperty("--at", (n / 90) * 100 + "%");
    });
    $(el, ".vzStatus").textContent =
      n < 40
        ? "East Hall still needs a field check."
        : n < 75
          ? "East Hall has a current check. Staff approval is still required."
          : n < 90
            ? "The check has expired. Request another walk-through."
            : "Lift 3 is closed and the field check has expired.";
  });
}
function distances() {
  return wrap(
    "distance",
    intro(
      "Detour Review · 20:15",
      "Distance and access.",
      "The shorter route crosses a locked gate. Compare what the team can verify with and without a field report.",
      tabs("Field evidence", ["Report on file", "Report missing"]),
    ),
    `
 <div class="vzDistance"><div class="vzDelta">+55 <span>m</span></div><div class="vzSub">extra distance via East Hall</div>
 ${["Gate C", "East Hall"].map((t, i) => `<div class="vzHBar"><div class="vzEnds"><b>${t} · ${i ? 140 : 85} m</b><span>${i ? "Verified" : "Closed"}</span></div><div class="vzTrack"><i style="width:${((i ? 140 : 85) / 150) * 100}%;--delay:${i * 180}ms"></i></div></div>`).join("")}
 <div class="vzTicks"><span>0</span><span>50</span><span>100</span><span>150 m</span></div>
 <div class="vzStatus" role="status"></div></div>`,
  );
}
function bindDistance(el) {
  const show = (i) => {
    el.classList.toggle("vzMissing", !!i);
    all(el, ".vzHBar .vzEnds span")[1].textContent = i
      ? "Unverified"
      : "Verified";
    $(el, ".vzStatus").textContent = i
      ? "CR-018 · Hold both routes until a field check is available."
      : "CR-017 · East Hall is ready for staff review.";
  };
  show(0);
  choose(el, show);
}
function clock() {
  return wrap(
    "clock",
    intro(
      "Passenger Update · 20:15–20:45",
      "When does the update expire?",
      "Explore the 30-minute display window for a simulated approval.",
      slider("Preview time", 45, 80, 55, 1),
    ),
    `<div class="vzClock">
 <div class="vzRound"><svg viewBox="0 0 240 240" aria-hidden="true"><g stroke="#deefe5" opacity=".65" stroke-width=".9">${ticks(60, 120, 120, 118, 10)}</g>
 <circle cx="120" cy="120" r="94" stroke="#41534c" stroke-width="13" fill="none"/>
 <circle class="vzSweep" cx="120" cy="120" r="94" transform="rotate(-90 120 120)" pathLength="100" stroke="#a5ffcd" stroke-width="13" fill="none"/></svg>
 <div class="vzCenter"><strong></strong><span>Minutes left</span></div></div>
 <div class="vzDepart"><span>Platform 2</span><b>East Hall <br>via Lift 3</b><div class="vzStatus" role="status"></div></div></div>`,
  );
}
function bindClock(el) {
  bindSlider(el, (n) => {
    const remaining = Math.max(0, 75 - n);
    $(el, ".vzCenter strong").textContent = fmt(remaining);
    $(el, ".vzSweep").style.strokeDasharray = `${(remaining / 30) * 100} 100`;
    $(el, ".vzStatus").textContent = remaining
      ? "Preview active until 20:45"
      : "Expired at 20:45";
    el.classList.toggle("vzExpired", !remaining);
  });
}

function metrics() {
  const rows = [
    ["Passenger lifts", "1,351", "1,403", 4],
    ["Lift faults", "4,334", "4,307", -1],
    ["Mean repair time", "27.0 h", "21.3 h", -21],
    ["Faults lasting over a week", "210", "105", -50],
  ];
  return wrap(
    "about",
    intro(
      "Industry data · Great Britain",
      "Lift reliability, year on year.",
      "Network Rail stations, October to March in each reporting year. The bars show the percentage change from the earlier period.",
      credit(),
      false,
    ),
    `<table class="vzTable"><thead><tr><th scope="col">Measure</th><th scope="col">2024–25</th><th scope="col">2025–26</th><th scope="col">Change</th></tr></thead><tbody>${rows.map(([n, a, b, d], i) => `<tr><th scope="row">${n}</th><td>${a}</td><td>${b}</td><td><b>${d > 0 ? "+" : ""}${d}%</b><div aria-hidden="true"><i style="--delay:${i * 95}ms;left:${50 + Math.min(d, 0)}%;width:${Math.abs(d)}%"></i></div></td></tr>`).join("")}</tbody></table>`,
  );
}
function replay(rows) {
  const k = Object.keys(rows).length;
  return wrap(
    "grid",
    intro(
      "Pilot · Replay progress",
      "30 closures to compare.",
      "Each square represents a case in this tab’s simulated scorecard. Choose a number to see both decisions.",
      `<div class="vzProgress"><b>${k} / 30</b> recorded</div><a class="textlink" href="#evaluation">Open scorecard ↗</a>`,
    ),
    `<div class="vzCases" role="group" aria-label="Replay cases">${Array.from({ length: 30 }, (_, i) => `<button type="button" style="--delay:${(i % 10) * 36 + Math.floor(i / 10) * 55}ms" aria-label="Case ${fmt(i + 1)}, ${rows[i + 1] ? "recorded" : "unrecorded"}" class="${rows[i + 1] ? "vzFilled" : ""}" data-case-no="${i + 1}">${fmt(i + 1)}</button>`).join("")}</div>
 <div class="vzStatus" role="status"></div>`,
  );
}
function bindReplay(el, rows) {
  const btns = all(el, ".vzCases button");
  const describe = (o) =>
    o.result === "Hold"
      ? "Hold"
      : (o.result === "Wrong route" ? "Wrong route" : "Correct route") +
        " · " +
        Number(o.minutes) +
        " min";
  function show(index) {
    const row = rows[index + 1];
    btns.forEach((b, i) => {
      b.setAttribute("aria-pressed", String(index === i));
      b.tabIndex = index === i ? 0 : -1;
    });
    $(el, ".vzStatus").textContent =
      `Case ${fmt(index + 1)} · ` +
      (row
        ? `Baseline — ${describe(row.current)} / StationAccord — ${describe(row.proposed)}`
        : "No comparison recorded yet.");
  }
  btns.forEach((btn, i) => {
    btn.addEventListener("click", () => show(i));
    btn.addEventListener("keydown", (e) => {
      const cols = getComputedStyle(
        btn.parentElement,
      ).gridTemplateColumns.split(" ").length;
      const shift = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowDown: cols,
        ArrowUp: -cols,
        Home: -i,
        End: 29 - i,
      }[e.key];
      if (shift == null) return;
      e.preventDefault();
      const target = Math.max(0, Math.min(29, i + shift));
      show(target);
      btns[target].focus();
    });
  });
  show(Number(Object.keys(rows)[0] || 1) - 1);
}
function mountCharts(root, page, trial) {
  const home = $(root, ".numbers .figures");
  if (home) {
    add(home, "afterend", breakdown());
    bindDonut($(root, ".vzHome"));
  }
  const views = {
    "products/station-access-map": [plan, bindPlan],
    "products/closure-reconciliation": [schedule, bindTime],
    "products/detour-review": [distances, bindDistance],
    "products/passenger-update": [clock, bindClock],
    about: [metrics],
    pilot: [replay, bindReplay],
  };
  const slot = Object.hasOwn(views, page) ? views[page] : null;
  if (slot) {
    const at = $(
      root,
      page === "about"
        ? ".essay"
        : page === "pilot"
          ? ".workflow"
          : ".showcase",
    );
    add(at, "afterend", slot[0](trial.rows));
    slot[1]?.($(root, ".vzPanel"), trial.rows);
  }
  // The case state owns route feasibility. Only trace a complete, verified path.
  const scope = $(root, ".exercise .sample") || $(root, ".desk");
  const observer = window.IntersectionObserver
    ? new IntersectionObserver(
        (entries) => {
          for (const e of entries)
            if (e.isIntersecting) {
              e.target.classList.add("vzIn");
              observer.unobserve(e.target);
            }
        },
        { threshold: 0.1 },
      )
    : null;
  const watch = (el) =>
    observer ? observer.observe(el) : el.classList.add("vzIn");
  all(root, ".vz").forEach(watch);
  const trace = () => {
    const svg = scope && $(scope, ".routeMap");
    if (!svg) return;
    const line = $(svg, 'path[stroke="#007455"]');
    if (!line || !CSS.supports("offset-path", 'path("M0 0H5")')) return;
    const point = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "circle",
    );
    point.setAttribute("r", "6");
    point.setAttribute("fill", "#f9bd6f");
    point.setAttribute("stroke", "#153b2e");
    point.setAttribute("stroke-width", "2");
    point.setAttribute("aria-hidden", "true");
    point.classList.add("vzTraveler");
    point.style.offsetPath = `path("${line.getAttribute("d")}")`;
    svg.appendChild(point);
    watch(svg);
  };
  trace();
  const change = scope?.matches(".sample") ? new MutationObserver(trace) : null;
  change?.observe(scope, { childList: true });
  return () => {
    observer?.disconnect();
    change?.disconnect();
  };
}

export { mountCharts };
