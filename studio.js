import { terminal } from "./terminal.js";
const clamp = (t) => Math.max(0, Math.min(1, t));
const ease = (t) => t * t * (3 - 2 * t);
function trainArtwork() {
  const seq = (n, draw) =>
    Array.from({ length: n }, (_, i) => draw(i)).join("");
  const carriage = (i) => `<g transform="translate(${i * 158} 0)">
 <path fill="#172620" stroke="#dbd6ba" stroke-width="1.3" d="${i === 3 ? "M0 0H126Q138 0 143 9L156 26V31H0Z" : i === 0 ? "M156 0H30Q18 0 13 9L0 26V31H156Z" : "M0 0H156V31H0Z"}"/>
 <path d="M12 25H144" stroke="#eb8e53" stroke-width="2"/>
 ${seq(8, (k) => `<rect x="${24 + k * 14}" y="6" width="10" height="11" rx="1.2" fill="${(k + i) % 4 ? "#ffdea1" : "#8c937f"}"/>`)}
 ${[36, 106].map((x) => `<path d="M${x} 30V4h15v26" fill="#253830" stroke="#bbc5b0" stroke-width="1"/><path d="M${x + 3} 7h9v10h-9Z" fill="#ffc985"/><path d="M${x + 7.5} 4v26" stroke="#1a231f"/>`).join("")}
 ${[25, 123].map((x) => `<circle cx="${x}" cy="33" r="3.6" fill="#abae9d"/><circle cx="${x + 9}" cy="33" r="3.6" fill="#abae9d"/>`).join("")}
 ${i === 3 ? '<path fill="#ffe8a8" d="M137 8h6l8 11h-14Z"/><circle cx="154" cy="24" r="2.8" fill="#ffd9a4"/><path d="M155 25l85-17v23Z" fill="url(#saBeam)"/>' : ""}
 </g>`;
  return `<svg class="railScene" aria-hidden="true" viewBox="0 0 1600 168" fill="none" preserveAspectRatio="xMidYMax meet"><defs><linearGradient id="saBeam"><stop stop-color="#ffbf79" stop-opacity=".75"/><stop offset="1" stop-color="#ffaa5a" stop-opacity="0"/></linearGradient></defs>
 <g stroke="#8aa299" stroke-width="1" opacity=".45">${seq(9, (i) => `<path d="M${i * 230 - 80} 29q115 49 230 0m-230 0v108m0-72h230m-217-19l28 19m-41-7h53m-34-20v27m155-20v20"/>`)}</g>
 <path d="M0 137H1600M0 143H1600" stroke="#aab9a8" stroke-width="1.5"/>
 ${seq(12, (i) => `<path d="M${i * 143 - 30} 168l-24-25h69l-24 25m-12 0v-19" stroke="#809388"/>`)}
 <g class="railCars" transform="translate(615 99)">${seq(4, carriage)}</g>
 <g stroke="#b2baa5">${[185, 1396].map((x) => `<path d="M${x} 136V70" stroke-width="3"/><rect x="${x - 5}" y="64" width="10" height="23" fill="#0c1412" rx="4"/><circle cx="${x}" cy="71" r="2.8" fill="#ffc184" stroke="none"/><circle cx="${x}" cy="80" r="2.8" fill="#48584b" stroke="none"/>`).join("")}</g></svg>`;
}
const numberFace = (n) =>
  `<div class="splitDigit"><span>${n}</span><b aria-hidden="true">${n}</b><i></i></div>`;
function flap() {
  return `<div class="suspension" aria-hidden="true"><div class="bracket"><i></i><i></i></div><div class="counterBoard"><div class="counterTop"><i></i>Pilot scope<i></i></div><div class="counterDigits">${numberFace(3)}${numberFace(0)}</div><div class="counterFoot">Station closures</div></div></div>`;
}
function invitation(cta) {
  return `<section class="invite chapter callStation"><div class="terminus"><canvas role="img" aria-label="An arched station with a train arriving beside a step-free route on Platform 2."></canvas><button type="button" class="redraw" aria-label="Replay station drawing" title="Replay station drawing"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 5v6h6M4.5 11a7.7 7.7 0 1 1 1.9 7"/></svg></button></div><div class="callText"><div class="cap">Closure Reconciliation · Paid pilot</div><h2>Replay your last<br>30 closures.</h2><p>Compare wrong routes and time to approval against the process your team uses today.</p>${cta}</div></section>`;
}
function footerArt() {
  return `<div class="endArt" aria-hidden="true">${trainArtwork()}<div class="footSignature">${SIGNATURE}</div></div>`;
}
function animateBoard(board, reduced) {
  let running = false,
    handle = 0;
  const digits = [...board.querySelectorAll(".splitDigit")];
  const stop = () => {
    if (!running && !board.getAnimations({ subtree: true }).length) return;
    clearTimeout(handle);
    running = false;
    digits.forEach((el, k) => {
      const n = k ? "0" : "3";
      el.querySelector("span").textContent = n;
      el.querySelector("b").textContent = n;
      el.querySelector("b")
        .getAnimations()
        .forEach((a) => a.cancel());
    });
  };
  function start() {
    if (reduced() || running) return;
    running = true;
    const seq = ["00", "08", "14", "22", "28", "29", "30"];
    function turn(i) {
      digits.forEach((el, k) => {
        const face = el.querySelector("b"),
          base = el.querySelector("span");
        const old = base.textContent;
        if (old === seq[i][k]) return;
        face.textContent = old;
        base.textContent = seq[i][k];
        const anim = face.animate(
          [
            { transform: "rotateX(0deg)", filter: "brightness(1)" },
            { transform: "rotateX(-100deg)", filter: "brightness(.38)" },
          ],
          {
            duration: 126,
            easing: "cubic-bezier(.5,.05,.9,.5)",
            fill: "forwards",
          },
        );
        anim.onfinish = () => {
          face.textContent = base.textContent;
          anim.cancel();
        };
      });
      if (i < seq.length - 1)
        handle = setTimeout(() => turn(i + 1), 147 + i * 7);
      else running = false;
    }
    turn(0);
  }
  return { start, stop };
}
function injectScenes(root, frames, page) {
  const select = (s) => root.querySelector(s);
  const section = select(".featureHero");
  if (section) {
    const k = [0, 1, 2, 3].find((i) =>
      section.classList.contains("feature" + i),
    );
    const copy = section.querySelector("div");
    copy.classList.add("lensCopy");
    const title = copy.querySelector("h1");
    const words = title.textContent.split(" ");
    title.innerHTML = words
      .map(
        (w, i) =>
          `<span class="letterRise" style="--j:${i}"><span>${w}</span></span>`,
      )
      .join(" ");
    section.classList.add("cinematicPage");
    if (k >= 0) {
      const label = [
        "Inspect plan P-12",
        "Read notice M-41",
        "Check gate hours H-7",
        "Read field report F-9",
      ][k];
      section.insertAdjacentHTML(
        "beforeend",
        `<button class="recordPin" data-evidence="${k}"><i></i>${label}<span>+</span></button>`,
      );
      if (k < 3)
        section.insertAdjacentHTML(
          "beforeend",
          '<figure class="productStage" aria-hidden="true"><canvas></canvas></figure>',
        );
    } else {
      section.insertAdjacentHTML(
        "beforeend",
        `<img alt="" class="passage" src="${frames[0]}">`,
      );
      const essay = select(".essay");
      const cap = essay.firstElementChild;
      cap.outerHTML = `<div class="missionPhoto">${cap.outerHTML}<figure><img alt="A member of the station team checks platform information." src="${frames[16]}"></figure></div>`;
    }
  }
  const next = select(".nextoffer");
  if (next) {
    const pageNumber = [
      "station-access-map",
      "closure-reconciliation",
      "detour-review",
      "passenger-update",
    ].findIndex((n) => page.endsWith(n));
    next.insertAdjacentHTML(
      "afterbegin",
      `<img alt="" src="${frames[[7, 10, 4, 2][pageNumber]]}">`,
    );
  }
  const demo = select(".desk");
  if (demo) {
    const grid = select(".deskgrid");
    const bar = document.createElement("div");
    bar.className = "caseBanner";
    bar.style.setProperty("--deskImage", `url("${frames[3]}")`);
    while (demo.firstElementChild !== grid) bar.append(demo.firstElementChild);
    demo.prepend(bar);
  }
  const side = select(".lead,.night");
  if (side) {
    side.insertAdjacentHTML(
      "beforeend",
      `<div class="railRuler" aria-hidden="true"><i></i><i></i><i></i><i></i></div>`,
    );
    if (page === "sign-in")
      side.insertAdjacentHTML(
        "beforeend",
        `<div class="accessType">North<br>Quay.</div>`,
      );
    if (page === "pilot") side.insertAdjacentHTML("beforeend", flap());
    if (page === "contact")
      side.insertAdjacentHTML(
        "beforeend",
        `<div class="comms" aria-hidden="true">${Array.from({ length: 4 }, (_, i) => `<i style="--j:${i}"></i>`).join("")}<b></b></div>`,
      );
  }
  if (page === "products") {
    const head = select(".collection .pairhead");
    head.classList.add("suiteCover");
    head.style.setProperty("--wide", `url("${frames[8]}")`);
  }
}

function studio(root, page, frames, reduced) {
  injectScenes(root, frames, page);
  const $ = (s) => root.querySelector(s);
  const abort = new AbortController(),
    opts = { passive: true, signal: abort.signal };
  const hero = $(".featureHero"),
    stage = $(".productStage"),
    canvas = stage?.querySelector("canvas");
  const idx = stage
    ? [0, 1, 2].find((i) => hero.classList.contains("feature" + i))
    : -1;
  const side = $(".lead,.night");
  const board = $(".counterBoard");
  const split = board && animateBoard(board, reduced);
  const cars = $(".railCars"),
    sig = $(".footSignature svg"),
    art = $(".endArt");
  const cta = $(".callStation");
  const station = cta && terminal(cta, request, abort.signal);
  const routeLine = $(".workflow");
  let raf = 0,
    model = null,
    attempted = false,
    px = 0,
    py = 0,
    x = 0,
    y = 0,
    ready = 0,
    start = 0;
  let arrive;
  if (window.IntersectionObserver) {
    arrive = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          if (e.target === board) split.start();
          if (e.target === art) start = performance.now();
          e.target.classList.add("pulled");
          arrive.unobserve(e.target);
          request();
        });
      },
      { threshold: 0.16 },
    );
    for (const el of [art, board, routeLine]) if (el) arrive.observe(el);
  } else if (routeLine) routeLine.classList.add("pulled");
  function request() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function scene(now) {
    const r = hero.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return false;
    const progress = clamp(
      (document.querySelector("header").offsetHeight - r.top) / r.height,
    );
    hero.style.setProperty("--pan", progress);
    if (!stage || reduced()) {
      if (stage) stage.classList.remove("live");
      if (hero.classList.contains("aboutfilm"))
        hero.style.setProperty(
          "--edge",
          (reduced() ? 44 : 120 - 104 * ease(clamp(progress * 1.48))) + "%",
        );
      return false;
    }
    if (!attempted) {
      attempted = true;
      try {
        model = buildStation(canvas, document.createElement("div"));
      } catch (e) {
        model = null;
      }
      if (model) ready = performance.now();
    }
    if (!model) return false;
    const intro = ease(clamp((now - ready) / 1500));
    const position = [
      1.96 + intro * 0.08 + progress * 0.25,
      1.42 + intro * 0.105 + progress * 0.37,
      2.63 + intro * 0.34 + progress * 0.175,
    ][idx];
    x += (px - x) * 0.13;
    y += (py - y) * 0.13;
    const result = model.draw(
      position,
      stage.offsetWidth,
      stage.offsetHeight,
      x * 3.1,
      y * 2.3,
    );
    stage.classList.toggle("live", !!result);
    return intro < 1 || Math.abs(px - x) + Math.abs(py - y) > 0.007;
  }
  function draw(now) {
    raf = 0;
    let again = false;
    const h = innerHeight,
      still = reduced();
    if (still) split?.stop();
    if (hero) again = scene(now);
    const r = art.getBoundingClientRect();
    if (r.top < h + 80 && r.bottom > 0) {
      const move = still
        ? 0.66
        : clamp((h - r.top) / (r.height + Math.min(h * 0.18, 140)));
      const slide = still || !start ? 1 : ease(clamp((now - start) / 1800));
      const narrow = innerWidth <= 850;
      const pos = narrow
        ? still
          ? 480
          : -395 + move * 680 + slide * 285
        : still
          ? 622
          : -395 + move * 1040 + slide * 325;
      cars.setAttribute("transform", `translate(${pos} 99)`);
      sig.style.transform = `translateY(${still ? 0 : Math.max(0, 1 - 1.45 * move) * 70}%)`;
      if (slide < 1) again = true;
    }
    if (station && station(now, still)) again = true;
    if (side) {
      const rect = side.getBoundingClientRect();
      const p = still ? 0 : clamp((85 - rect.top) / rect.height);
      side.style.setProperty("--drift", p);
    }
    if (again) request();
  }
  if (stage) {
    hero.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse" || reduced()) return;
        const r = hero.getBoundingClientRect();
        px = (2 * (e.clientX - r.left)) / r.width - 1;
        py = (2 * (e.clientY - r.top)) / r.height - 1;
        request();
      },
      opts,
    );
    hero.addEventListener(
      "pointerleave",
      () => {
        px = py = 0;
        request();
      },
      opts,
    );
    canvas.addEventListener(
      "webglcontextlost",
      () => stage.classList.remove("live"),
      opts,
    );
  }
  if (board)
    board.parentElement.parentElement
      .querySelector("a")
      ?.addEventListener("pointerenter", () => split.start(), opts);
  for (const e of ["resize", "scroll", "journeypreference"])
    window.addEventListener(e, request, opts);
  request();
  return () => {
    abort.abort();
    arrive?.disconnect();
    cancelAnimationFrame(raf);
    model?.dispose();
    split?.stop();
  };
}

import { buildStation } from "./station3d.js";
export { studio, invitation, footerArt };
