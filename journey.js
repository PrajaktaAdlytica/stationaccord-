import { team } from "./team.js";
const arrow = `<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M2 12H21M13 4l8 8-8 8"/></svg>`;
const cap = (t) => `<div class="cap">${t}</div>`;
const ext = (h, label) =>
  `<a class="textlink" target="_blank" rel="noopener noreferrer" href="${h}">${label}${arrow}</a>`;
const go = (h, label) =>
  `<a class="textlink" href="#${h}">${label}${arrow}</a>`;
const stops = [
  "Problem",
  "Solution",
  "Statistics",
  "Products",
  "Use case",
  "Teams",
  "Reviews",
  "Companies",
  "Pricing",
  "Pilot",
];
const selectors = [
  ".obstacle",
  ".answer",
  ".numbers",
  ".collection",
  ".exercise",
  ".crew",
  ".voices",
  ".networks",
  ".fares",
  ".invite",
];
const assignments = [
  [
    "Accessibility",
    "Accessibility coordinator",
    "Match the closure notice to the right lift. Check which doors and gates the detour depends on.",
    "Check the match",
    "demo/CR-017?view=sources",
  ],
  [
    "Station operations",
    "Station duty lead",
    "Walk the proposed route. If the East Hall doors or Lift 3 still need a check, keep the case open.",
    "Inspect an open case",
    "demo/CR-018?view=sources",
  ],
  [
    "Passenger information",
    "Passenger information lead",
    "Check the message and its expiry. Only a reviewed detour can move to the passenger display.",
    "Preview the update",
    "demo/CR-017?view=update",
  ],
];
const reviews = [
  [
    "I’d rule out Gate C. It’s the shorter walk, but the gate closed fifteen minutes ago.",
    "Mira Shah",
    "Accessibility coordinator",
    "H-7 · Access hours",
    2,
  ],
  [
    "I walked the East Hall route at 20:10. The doors opened and Lift 3 took me to Platform 2.",
    "Ren Patel",
    "Station duty lead",
    "F-9 · Field report",
    3,
  ],
  [
    "The directions need an end time. I can approve this message until 20:45, when the field check expires.",
    "Alex Reed",
    "Passenger information lead",
    "Passenger preview",
    4,
  ],
];
const networks = [
  [
    "San Francisco Bay Area",
    "BART",
    "Station-by-station alternatives during elevator outages.",
    "https://www.bart.gov/stations/elevators",
  ],
  [
    "New York",
    "MTA",
    "Elevator status across the subway and commuter rail networks.",
    "https://www.mta.info/elevator-escalator-status",
  ],
  [
    "Washington, DC",
    "WMATA",
    "Advance notice of planned elevator outages through ELstat.",
    "https://www.wmata.com/help/help-topics/trip-tools/service-delays.html",
  ],
];
const source =
  "https://dataportal.orr.gov.uk/statistics/passenger-accessibility/passenger-lifts-at-stations/";
function panel(back) {
  return `<div class="face ${back ? "mint" : ""}"><div class="glass">
<svg viewBox="0 0 100 100" stroke="currentColor" fill="none" stroke-width="8">${back ? '<path d="M14 86L85 15M18 15H85V82"/>' : '<circle cx="50" cy="50" r="44"/><path d="M24 50H76"/>'}</svg>
<div><b>${back ? "East Hall" : "Gate C"}</b><span>${back ? "VIA LIFT 3" : "CLOSED 20:00"}</span></div></div><i></i><i></i><i></i><i></i></div>`;
}
function sign() {
  return `<div class="rig" aria-hidden="true"><div class="rotor">${panel(false)}${panel(true)}<div class="rim endA"></div><div class="rim endB"></div><div class="rim lipA"><span>NORTH QUAY &nbsp; / &nbsp; P2</span></div><div class="rim lipB"><span>NORTH QUAY &nbsp; / &nbsp; P2</span></div></div></div>`;
}
function rails() {
  return `<svg class="eLines" viewBox="0 0 1440 800" preserveAspectRatio="none" fill="none" aria-hidden="true">
${Array.from({ length: 18 }, (_, i) => `<path d="M-100 ${552 + i * 12} H${240 + i * 7} Q${300 + i * 7} ${552 + i * 12} ${357 + i * 7} ${507 + i * 12} L${700 + i * 4} ${240 + i * 11} Q${761 + i * 4} ${193 + i * 11} ${820 + i * 4} ${193 + i * 11} H1580" stroke="currentColor" opacity="${i === 9 ? 1 : 0.27}" stroke-width="${i === 9 ? 2 : 0.65}" ${i === 9 ? 'class="draw" pathLength="1"' : ""}/>`).join("")}
</svg>`;
}
function railIndex() {
  return `<div class="miniRoute" role="group" aria-label="Homepage sections">${stops.map((s, i) => `<button data-jump="${i}" aria-label="Go to ${s}"><span>${s}</span></button>`).join("")}</div>`;
}
function stats() {
  return `<section class="numbers more" aria-label="Industry statistics"><div class="numLabel">${cap("Station lift reliability · Great Britain")}<small>12 Oct 2025 – 31 Mar 2026</small></div>
<h2>How often do lifts fail?</h2>
<div class="figures"><div><b>4,307</b><p>lift faults recorded at Network Rail–owned stations</p></div><div><b>21.3<span> h</span></b><p>average repair time per fault</p></div><div><b>540</b><p>stations with passenger lifts at the end of the period</p></div></div>
${ext(source, "Office of Rail and Road · View data")}</section>`;
}
function teamText(i) {
  const [, title, text, label, url] = assignments[i];
  return `<h3>${title}</h3><p>${text}</p>${go(url, label)}`;
}
function reviewText(i) {
  const [text, person, role, source, ref] = reviews[i];
  return `<blockquote>“${text}”</blockquote><div class="attribution"><div><b>${person}</b><span>${role}</span></div>${ref === 4 ? go("demo/CR-017?view=update", source) : `<button class="textlink" data-evidence="${ref}">${source}${arrow}</button>`}</div>`;
}
function stamp() {
  return `<svg viewBox="0 0 400 240" class="stamp" fill="none" stroke="currentColor" aria-hidden="true">${Array.from({ length: 51 }, (_, i) => `<ellipse cx="200" cy="120" rx="122" ry="50" transform="rotate(${i * 3.6} 200 120)" stroke-width=".7"/>`).join("")}</svg>`;
}
function ticket(month = false) {
  return `<div class="ticketTop"><span>${MARK} STATIONACCORD &nbsp; / &nbsp; 01</span><span>USD</span></div><div class="ticketMain">${stamp()}<small>Proposed annual licence</small><strong>${month ? "$4,000" : "$48,000"}</strong><p>${month ? "per month, billed annually" : "per year"}</p></div><div class="perfs"></div><div class="stub"><div class="barcode"></div><small>SA &nbsp; 048 &nbsp; 000</small></div>`;
}
function pricing() {
  return `<section class="fares more"><div class="ticketArt" aria-live="polite"><div class="ticket">${ticket()}</div></div><div class="priceBody">${cap("Pricing · Research preview")}<h2>Start with a<br>paid pilot.</h2><p>Agree on the records, reviewers and pilot fee before the first replay. The annual price shown here is a proposal. Final scope and implementation costs are still open.</p>
<div class="rateSwitch" role="group" aria-label="Annual price display"><button data-rate="0" aria-pressed="true">Annual</button><button data-rate="1" aria-pressed="false">Monthly equivalent</button></div>
${go("pilot", "Discuss pilot pricing")}</div></section>`;
}
function bridge() {
  const building = (x, y, w) =>
    `<path d="M${x} 205V${y}h${w}V205" fill="var(--sky)"/>${Array.from({ length: Math.floor(w / 7) }, (_, i) => `<path d="M${x + 4 + 7 * i} ${y + 5}V195" opacity=".6" stroke-dasharray="3 4" stroke-width="2"/>`).join("")}`;
  return `<svg class="skyline" role="img" aria-label="An illustrated train crossing a bridge between three city skylines." viewBox="0 0 1500 273" fill="none" stroke="currentColor" stroke-width="1.45">
<path d="M0 133Q145 22 275 121T543 135T877 137T1190 112T1515 121V219H0Z" stroke="none" fill="currentColor" opacity=".06"/>
${Array.from({ length: 55 }, (_, i) => building(i * 28, 107 + Math.round(66 * (1 + Math.sin(i * 12.23) * Math.cos(i * 3.22)) * 0.5), 27 + (i % 3) * 6)).join("")}
<g stroke-width="3" fill="var(--sky)"><path d="M20 180Q101 159 142 47Q268 241 391 47Q467 189 520 190" fill="none"/>
${[142, 391].map((x) => `<path d="M${x - 10} 205l6-174h8l6 174z"/><path d="M${x - 5} 97h10M${x - 6} 155h12M${x - 4} 59h8"/>`).join("")}
<path d="M652 207v-88h34v-38h17V53h11V28h10V3l2 25h9v25h9v28h10v126M785 205V48l39 25v132M847 205V87h38v118"/>
<path d="M1108 205v-40h23v-23l98-29 98 29v23h23v40zM1190 123v-22h78v22M1196 101Q1196 61 1229 53Q1262 61 1262 101M1226 54V34h6v20M1376 207l7-152 6-14 6 14 6 152Z"/>
</g>
${Array.from({ length: 18 }, (_, i) => `<path d="M${1153 + i * 9} 145v59"/>`).join("")}
<g stroke-width="2"><path d="M-10 204h1520v10H-10z" fill="var(--sky)"/>${Array.from({ length: 15 }, (_, i) => `<path d="M${i * 108} 272v-58h12v58M${i * 108 + 12} 247q40-51 96 0"/>`).join("")}</g>
<g class="crossing" fill="#18362e" stroke="#18362e">${[0, 1, 2, 3].map((i) => `<g transform="translate(${i * 102} 0)"><path d="M1 202v-17q0-6 7-6H86q6 0 9 5l${i === 3 ? 17 : 5} 12v6Z"/>${Array.from({ length: 9 }, (_, j) => `<rect x="${7 + j * 9.4}" y="184" width="6" height="8" rx="1" fill="#ffedbb"/>`).join("")}<path d="M1 197h98" stroke="#ff883d" stroke-width="3"/></g>`).join("")}</g></svg>`;
}
function companies() {
  return `<section class="networks more">${cap("Transport operators")}<h2>How networks share outages.</h2><p>Examples from public passenger services. These operators are independent of StationAccord.</p>
<div class="cityscape">${bridge()}</div>
<div class="operators">${networks.map(([city, brand, copy, link]) => `<a href="${link}" target="_blank" rel="noopener noreferrer"><small>${city}</small><b>${brand} ${arrow}</b><p>${copy}</p></a>`).join("")}</div></section>`;
}
function start(frames) {
  return `${railIndex()}<div class="extension">
<div class="storyPair" aria-label="From a blocked detour to a verified route">
<div class="backplane" aria-hidden="true"><div class="pairPhoto"><img alt="" src="${frames[9]}"></div><div class="draftGrid"></div>${rails()}${sign()}</div>
<section class="obstacle more"><div class="stillSign">${sign()}</div><div class="explain">${cap("The problem · 20:15")}<h2>The shortcut <br>is closed.</h2><p>When the west lift fails, the nearest detour goes through Gate C. It looks clear on the plan. The gate closed at 20:00.</p><button class="textlink" data-evidence="2">Check gate hours ${arrow}</button></div></section>
<section class="answer more"><div class="stillSign">${sign()}</div><div class="explain">${cap("The solution · Closure Reconciliation")}<h2>Check the <br>full route.</h2><p>AI matches the notice to Lift 1. StationAccord checks opening hours, rules out Gate C and finds a staff-verified path through East Hall. A passenger lead makes the final call.</p><button class="textlink" data-evidence="3">Read the field check ${arrow}</button></div></section>
</div>${stats()}`;
}
function end(frames) {
  return `<section class="crew more"><div class="aperture" aria-hidden="true"><i></i><i></i></div><img class="opsPhoto" alt="Station coordinator in a control room overlooking the platforms." src="${frames[16]}"><div class="crewBody">${cap("Teams")}<h2>Who clears<br>the route?</h2><div class="roleSwitch" role="group" aria-label="Team role">${assignments.map(([label], j) => `<button data-crew="${j}" aria-pressed="${!j}">0${j + 1} &nbsp; ${label}</button>`).join("")}</div><div class="roleBody" aria-live="polite">${teamText(0)}</div></div></section>
<section class="voices more"><div class="asideReview">${cap("Case reviews")}<h2>From the <br>station desk.</h2><p>Fictional reviewer notes from the North Quay Metro walkthrough.</p><div class="turns"><button aria-label="Previous review" data-review="-1">${arrow}</button><span>01 / 03</span><button aria-label="Next review" data-review="1">${arrow}</button></div></div><div class="quotation" aria-live="polite">${reviewText(0)}</div></section>
${companies()}${team()}${pricing()}</div>`;
}

function journey(reduced, track) {
  const root = document.querySelector(".extension");
  const get = (s) => root.querySelector(s);
  const chapters = selectors.map((s) => document.querySelector(s));
  const ctrl = new AbortController(),
    signal = ctrl.signal;
  const index = document.querySelector(".miniRoute"),
    pins = [...index.querySelectorAll("button")];
  const visual = get(".backplane"),
    photo = get(".opsPhoto"),
    train = get(".crossing"),
    ticketEl = get(".ticket");
  let row = 0,
    active = -2,
    raf = 0;
  const clamp = (t) => Math.min(1, Math.max(0, t)),
    ease = (t) => t * t * (3 - 2 * t);
  const travels = (r, H) => clamp((H - r.top) / (r.height + H));
  const reveal = (el) => {
    if (!reduced())
      el.animate(
        [
          { opacity: 0.1, transform: "translateY(10px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 360, easing: "cubic-bezier(.2,.7,.3,1)" },
      );
  };
  const set = (s, b) =>
    root
      .querySelectorAll(s)
      .forEach((t) => t.setAttribute("aria-pressed", String(t === b)));
  root.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      const d = b.dataset;
      if (d.crew != null) {
        const el = get(".roleBody");
        set("[data-crew]", b);
        el.innerHTML = teamText(+d.crew);
        reveal(el);
        track("team_viewed");
      } else if (d.review != null) {
        row = (row + Number(d.review) + reviews.length) % reviews.length;
        const el = get(".quotation");
        el.innerHTML = reviewText(row);
        get(".turns span").textContent = `0${row + 1} / 03`;
        reveal(el);
        track("case_review_viewed");
      } else if (d.rate != null) {
        set("[data-rate]", b);
        ticketEl.innerHTML = ticket(!!+d.rate);
        reveal(get(".ticketMain strong"));
        track("price_compared");
      }
    },
    { signal },
  );
  index.addEventListener(
    "click",
    (e) => {
      const jump = e.target.closest("[data-jump]");
      if (jump) {
        const target = chapters[+jump.dataset.jump];
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        const y =
          scrollY +
          target.getBoundingClientRect().top -
          (+jump.dataset.jump < 2
            ? 0
            : document.querySelector("header").offsetHeight);
        window.scrollTo({ top: y, behavior: reduced() ? "instant" : "smooth" });
      }
    },
    { signal },
  );
  function draw() {
    raf = 0;
    const H = innerHeight;
    const still = reduced(),
      narrow = innerWidth <= 850;
    const pair = get(".storyPair"),
      compact = (narrow && (still || H < 720)) || H < 540;
    pair.classList.toggle("splitSigns", compact);
    const box = root.getBoundingClientRect();
    if (box.top > H + 80 || box.bottom < -chapters[9].offsetHeight - 80) {
      if (active !== -2) {
        index.classList.remove("tracking");
        active = -2;
      }
      return;
    }
    const rects = chapters.map((n) => n.getBoundingClientRect()),
      a = rects[0],
      b = rects[1];
    let current = rects.findIndex(
      (r) => r.top <= H * 0.55 && r.bottom > H * 0.55,
    );
    if (current !== active) {
      active = current;
      index.classList.toggle("tracking", active > -1);
      index.classList.toggle("onPaper", [2, 3, 6, 7].includes(active));
      pins.forEach((p, i) =>
        i === active
          ? p.setAttribute("aria-current", "step")
          : p.removeAttribute("aria-current"),
      );
    }
    if (a.top < H + 100 && b.bottom > -100) {
      const raw =
        (H * 0.5 - a.top - a.height * 0.5) / (0.5 * (a.height + b.height));
      let t = still ? Number(raw >= 0.5) : ease(clamp((raw - 0.12) / 0.76));
      const when = clamp(raw);
      const moves = narrow && !compact;
      const delta = b.top - a.top;
      const movingY = delta * when;
      for (let k = 0; k < 2; k++) {
        const el = chapters[k].querySelector(".explain");
        const shift = movingY - k * delta;
        const weight = k
          ? ease(clamp((when - 0.44) / 0.17))
          : 1 - ease(clamp((when - 0.3) / 0.14));
        el.style.opacity = moves ? weight : 1;
        el.style.transform = moves
          ? "translateY(" + (shift - (when - k) * 0.16 * H) + "px)"
          : "none";
        el.style.visibility = moves && weight < 0.01 ? "hidden" : "visible";
      }
      const y = still ? 0 : Math.max(-0.45, Math.min(1.45, raw));
      get(".rotor").style.transform =
        `rotateZ(${(t - 0.5) * 10}deg) rotateY(${(t - 0.5) * 39}deg) rotateX(${-8 - t * 166}deg)`;
      get(".rig").style.transform =
        `translate3d(${narrow ? 0 : (0.5 - (still ? t : ease(clamp((raw - 0.19) / 0.62)))) * 43}vw,${still ? 0 : (0.5 - y) * (narrow ? 4 : 7)}vh,0) scale(${still ? 1 : 1 + 0.1 * Math.sin(t * Math.PI)})`;
      visual.style.setProperty("--flip", t);
      get(".pairPhoto img").style.transform =
        `translate3d(${still ? 0 : -y * 8}%,0,0)`;
      get(".draw").style.strokeDashoffset = still
        ? 0
        : 1 - clamp((raw + 0.36) / 1.48);
    }
    const cr = rects[5];
    if (cr.top < H + 80 && cr.bottom > -40) {
      const opened = still ? 1 : ease(clamp((1 - cr.top / H) * 1.7));
      chapters[5].style.setProperty("--doors", opened * 101 + "%");
      photo.style.transform = `translateY(${still ? 0 : (travels(cr, H) - 0.5) * 13}%)`;
    }
    const statsBox = rects[2];
    if (statsBox.top < H && statsBox.bottom > 0) {
      const figures = root.querySelectorAll(".figures b");

      const startY = statsBox.top + get(".figures").offsetTop;
      figures.forEach((num, i) => {
        const reveal = still
          ? 1
          : ease(clamp(((H - startY) / H + 0.03 - i * 0.026) * 5.9));
        num.style.transform =
          "translateY(" +
          (1 - reveal) * 0.36 +
          "em) rotateX(" +
          (1 - reveal) * 67 +
          "deg)";
        num.style.opacity = 0.15 + 0.85 * reveal;
      });
    }
    const rr = rects[7];
    if (rr.top < H && rr.bottom > 0)
      train.setAttribute(
        "transform",
        `translate(${still ? 536 : -365 + travels(rr, H) * 1750} 0)`,
      );
    const price = rects[8];
    if (price.top < H && price.bottom > 0) {
      const q = still ? 0.5 : travels(price, H);
      ticketEl.style.transform = `perspective(1200px) rotateY(${(q - 0.5) * 29}deg) rotateZ(${(q - 0.5) * 16 - 5}deg) rotateX(${(q - 0.5) * -26}deg)`;
      ticketEl.style.setProperty("--gleam", `${q * 135 - 22}%`);
    }
  }
  function onFrame() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  for (let evt of ["resize", "scroll", "journeypreference"])
    window.addEventListener(evt, onFrame, { signal, passive: true });
  draw();
  return () => {
    ctrl.abort();
    cancelAnimationFrame(raf);
  };
}

export { start, end, journey };
