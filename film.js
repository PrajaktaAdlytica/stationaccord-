import { opening } from "./opening.js";
import { buildStation } from "./station3d.js";
import { carriage } from "./train.js";
const labels = [
  "Platform 2",
  "Lift outage",
  "Station plan",
  "Detour review",
  "Passenger update",
  "Paid pilot",
];
const descriptions = [
  "A wheelchair user in a rust-coloured jacket waits on a sunlit platform as a train passes.",
  "An illuminated sign above Lift 1 reads “Out of service”.",
  "An architectural cutaway shows the closed west lift between the concourse and Platform 2.",
  "A short route ends at Gate C. A longer route goes through the East Hall to Lift 3.",
  "The passenger follows the overhead sign for Platform 2 via East Hall and Lift 3.",
  "A train crosses the estuary at sunset.",
];
export const frames = JSON.parse(document.getElementById("reel").textContent);
const svg = (path) =>
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true">' +
  path +
  "</svg>";
const right = svg('<path d="M2 12H21M13 4L21 12L13 20"/>');
const pause = svg('<path d="M8 5V19M16 5V19" stroke-width="2.8"/>');
const play = svg('<path d="M6 4L19 12L6 20Z"/>');
const action = (title, href) =>
  href.startsWith("#")
    ? '<a class="prompt" href="' + href + '">' + title + right + "</a>"
    : '<button class="prompt" ' + href + ">" + title + right + "</button>";
const shot = (i, main = false) => {
  const alt = main ? descriptions[i - 1] : "";
  return (
    '<div class="shot shot' +
    i +
    " " +
    (main ? "key" : "cut") +
    '">' +
    (i === 1 ? '<img class="vertical" alt="" src="' + frames[6] + '">' : "") +
    '<img class="wide" alt="' +
    alt +
    '" src="' +
    frames[i - 1] +
    '" ' +
    (i === 1 ? 'fetchpriority="high"' : 'decoding="async"') +
    ">" +
    (i === 1
      ? '<canvas class="passing" aria-hidden="true"></canvas><canvas class="air" aria-hidden="true"></canvas>'
      : "") +
    (i === 2 ? '<div class="emission"></div>' : "") +
    (i === 3 ? '<div class="survey"></div>' : "") +
    (i === 4
      ? '<div class="tracer"><svg viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M-20 439 L291 272 L652 458 L730 417 V774 L782 800" fill="none" stroke="#e0ffce" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/></svg></div>'
      : "") +
    (i === 10 ? '<div class="streak"></div>' : "") +
    '<div class="shade"></div></div>'
  );
};
export function home() {
  return `<div class="film">
 <div class="theatre" aria-label="A step-free detour in six scenes" role="region">
  <div class="layers" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map((i) => shot(i, true)).join("")}</div>
  <div class="architecture" aria-hidden="true"><div class="district"></div><canvas class="structure"></canvas></div>
 <div class="labels3"></div><div class="reading"><div class="takeover" aria-hidden="true"><span class="journey-tip">West Hall<br>Lift 1</span><span class="route-tip">Gate C</span></div>
 <div class="timeline"></div>
  <div class="frame-grid" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b><b></b></div>
  <section class="beat platform">
   <h1 aria-label="Keep the platform in reach."><span><em>Keep the</em></span><span><em>Platform</em></span><span><em>In reach.</em></span></h1>
   <div class="aside"><p>Publish a step-free detour your<br> station team can verify.</p>
   ${action("Explore the demo", "#demo")}</div>
  </section>
  <section class="beat outage" inert><h2>Closure Reconciliation</h2>
   <div class="timecode">20:15</div>
   <p>The closest lift to Platform 2 is closed.<br> Which detour is still open?</p>
   ${action("Read notice M-41", 'data-evidence="1"')}
  </section>
  <section class="beat cutaway" inert><h2>Station Access Map</h2>
   <p>The notice says “P2 west lift”.<br> AI suggests Lift 1. Staff check<br> the match against the plan.</p>
   <button class="locate" data-evidence="0" aria-label="L1 / Closed — Inspect Lift 1 on station plan P-12">L1 &nbsp; / &nbsp; Closed</button>
   <a class="find" href="#demo/CR-017?view=plan">Find the<br> lift.</a>
  </section>
  <section class="beat detour" inert><h2>Detour Review</h2>
   <div class="short"><s>85 m</s><p>Gate C closed at 20:00.</p></div>
   <div class="long"><strong>140 m</strong><p>East Hall and Lift 3.<br> Checked by staff at 20:10.</p></div>
   ${action("Review the evidence", "#demo/CR-017?view=routes")}
  </section>
  <section class="beat update" inert><h2>Passenger Update</h2>
   <div class="via">Via<br> Lift 3.</div>
   <p>An operator approves the East Hall<br> detour for display until 20:45.</p>
   ${action("See the approval", 'data-do="approval"')}
  </section>
  <section class="beat sunset" inert><h2>Try it on 30<br> past closures.</h2>
   <a href="#pilot" class="pilot-tile">Request a paid pilot ${right}</a>
  </section>
  </div><div class="ticks" role="group" aria-label="Chapters">${labels.map((name, i) => '<button data-to="' + i + '" aria-label="Chapter ' + (i + 1) + " · " + name + '"><span>' + name + "</span></button>").join("")}</div>
  <div class="controls">
   <div class="readout"><button class="index" title="Choose a chapter" aria-description="Choose a chapter" aria-expanded="false"><span>01 / 06</span><i></i><b>Platform 2</b></button>
    <button class="freeze" title="Pause motion" aria-label="Pause motion">${pause}</button></div>
   <button data-to="1" class="explore"><span>Scroll<span> to explore</span></span>${right}</button>
   <span class="sim" hidden>Demo · Simulated data</span>
   <button class="to-catalogue" hidden>Products ${right}</button>
   <button data-to="5" class="skip-pilot">Skip to pilot ${right}</button>
   <a href="#contact" class="to-contact" hidden>Contact ${right}</a>
   <button class="continue" aria-label="Next chapter" hidden>Next ${right}</button>
  </div>
  <div class="chooser" hidden>${labels.map((name, i) => '<button data-to="' + i + '">0' + (i + 1) + " &nbsp; " + name + "</button>").join("")}</div>
  <div class="spoken" role="status" aria-live="polite"></div>
 </div>
 ${labels.map((name, i) => '<div class="cue" style="top:' + i + '00svh" aria-hidden="true"></div>').join("")}
 </div>`;
}
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (a, b, n) => {
  let x = clamp((n - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const ease = (x) => 1 - Math.pow(1 - clamp(x), 4);
function dust(canvas) {
  const ctx = canvas.getContext("2d");
  let seed = 1983;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const specks = Array.from({ length: 94 }, () => [
    rand(),
    rand(),
    rand(),
    rand(),
    rand(),
  ]);
  return function (t, mobile) {
    const w = mobile ? 852 : 1672,
      h = mobile ? 1847 : 941;
    if (canvas.width !== w) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffe0a2";
    for (const [r, s, v, a, b] of specks) {
      const y = (mobile ? 940 : 65) + ((s * 560 + t * (2 + 4 * v)) % 560);
      const x =
        w * (0.64 + r * 0.47) -
        (y - (mobile ? 940 : 65)) * 0.41 +
        18 * Math.sin(t * 0.18 + 24 * b);
      const dx = (w - x) / w,
        dy = (y - (mobile ? 940 : 65)) / h;
      const brightness =
        (1 - smooth(0.05, 0.35, Math.abs(dx - dy * 0.5))) *
        (1 - smooth(0.15, 0.42, dy)) *
        smooth(0, 0.06, dy);
      if (brightness < 0.01) continue;
      ctx.globalAlpha =
        brightness * (0.28 + 0.24 * Math.sin(23 * a + t * (0.4 + b)));
      ctx.beginPath();
      ctx.arc(x, y, 0.48 + 1.12 * b, 0, Math.PI * 2);
      ctx.fill();
    }
  };
}
export function startStory({ reduced, track, remember, page }) {
  const film = document.querySelector(".film"),
    screen = film.querySelector(".theatre");
  const $ = (s) => screen.querySelector(s),
    all = (s) => Array.from(screen.querySelectorAll(s));
  const images = all(".key"),
    cuts = all(".cut"),
    texts = all(".beat"),
    ticks = all(".ticks button");
  const rows = all("h1 em"),
    controls = $(".controls"),
    dots = $(".chooser"),
    freeze = $(".freeze");
  const filmHeader = document.querySelector("header");
  let cutTo,
    anchor = 0,
    dragging = false,
    lastWidth = innerWidth;
  const portrait = matchMedia("(max-aspect-ratio: 4/5)");
  let engine,
    paused = reduced(),
    frame,
    prior = 0,
    runtime = 0,
    prevDraw = -1,
    prevMeasure = -1,
    active = -1,
    disposed = false,
    first = true;
  let startAt = 0,
    last = 0,
    current = 0,
    span = 1,
    target = 0,
    timer,
    mounted = false;
  const events = new AbortController();
  const on = (obj, k, cb, passive = true) =>
    obj.addEventListener(k, cb, { passive, signal: events.signal });

  const motepass = dust($(".air"));
  function change(k) {
    active = k;
    texts.forEach((el, i) => {
      el.inert = i !== k;
      ticks[i].setAttribute("aria-current", i === k ? "step" : "false");
    });
    $(".index span").textContent = "0" + (k + 1) + " / 06";
    $(".index b").textContent = labels[k];
    $(".explore").hidden = k !== 0;
    $(".sim").hidden = !k || k === 5;
    $(".to-catalogue").hidden = k !== 5;
    $(".skip-pilot").hidden = k === 5;
    $(".to-contact").hidden = k !== 5;
    $(".continue").hidden = !k || k === 5;
    $(".spoken").textContent = labels[k] + ". " + descriptions[k];
    screen.dataset.chapter = k + 1;
    if (mounted) track("chapter_" + (k + 1));
  }
  function togglePause(value) {
    paused = value;
    freeze.innerHTML = paused ? play : pause;
    const disabled = matchMedia("(prefers-reduced-motion: reduce)").matches;
    freeze.hidden = disabled;
    const title = paused ? "Resume motion" : "Pause motion";
    freeze.title = title;
    freeze.setAttribute("aria-label", title);
    screen.classList.toggle("still", paused);
    prevMeasure = -1;
  }
  const hall = $(".architecture"),
    model = $(".structure"),
    field = $(".district"),
    labels3 = $(".labels3");
  let three,
    pending,
    areaWidth = innerWidth,
    areaHeight = screen.offsetHeight,
    mx = 0,
    my = 0,
    dx = 0,
    dy = 0;
  function loadModel() {
    if (three !== undefined || paused || disposed) return;
    try {
      three = buildStation(model, labels3);
    } catch (err) {
      console.warn(err);
      three = null;
    }
  }
  on(model, "webglcontextlost", () => {
    prevMeasure = -1;
    request();
  });
  const weights = [0, 1.21, 3.55, 5.95, 7.77, 9.25];
  const toScreen = (p) => {
    const i = Math.min(4, Math.floor(p));
    return weights[i] + (p - i) * (weights[i + 1] - weights[i]);
  };
  const fromScreen = (y) => {
    let i = 0;
    while (i < 4 && y > weights[i + 1]) i++;
    return i + clamp((y - weights[i]) / (weights[i + 1] - weights[i]));
  };
  const introScene =
    page === "home" && !paused ? opening(film, events.signal, reduced) : null;
  let offset = 0;
  function measure() {
    offset = introScene?.measure?.() || 0;
    span = (film.offsetHeight - screen.offsetHeight - offset) / 9.25;
    areaWidth = innerWidth;
    areaHeight = screen.offsetHeight;
    target = fromScreen(Math.max(0, scrollY - offset) / span);
    if (target > 0.35) loadModel();
    request();
  }
  function scrolled() {
    if (scrollY > offset + 9.25 * span + 1) cutTo = undefined;
    target = fromScreen(Math.max(0, scrollY - offset) / span);
    request();
  }
  function breakTravel() {
    cutTo = undefined;
  }
  on(window, "wheel", breakTravel);
  on(window, "touchstart", breakTravel);
  on(window, "pointermove", (e) => {
    if (paused || e.pointerType !== "mouse" || current < 1.22 || current > 3.72)
      return;
    dx = (2 * e.clientX) / areaWidth - 1;
    dy = (2 * e.clientY) / areaHeight - 1;
    request();
  });
  function jump(i) {
    i = Math.max(0, Math.min(5, i));
    cutTo = undefined;
    clearTimeout(timer);
    const distance = Math.abs(current - i);
    anchor = i;
    startAt = 2;
    intro(2);
    if (distance > 1.18 || distance < 0.035 || paused) {
      current = i;
      scrollTo({ top: offset + toScreen(i) * span, behavior: "instant" });
      measure();
    } else {
      cutTo = {
        from: current,
        to: i,
        begin: performance.now(),
        duration: Math.max(260, Math.min(1170, 1200 * distance)),
      };
      request();
    }
  }
  function menu(open) {
    dots.hidden = !open;
    $(".index").setAttribute("aria-expanded", open);
    if (open) dots.children[active].focus({ preventScroll: true });
  }
  on(document, "click", (e) => {
    let el = e.target.closest("button,a");
    if (el?.classList.contains("index")) {
      menu(dots.hidden);
      return;
    }
    if (!dots.hidden) menu(false);
    if (el?.classList.contains("to-catalogue")) {
      breakTravel();
      const catalogue = document.querySelector(".collection");
      catalogue.focus({ preventScroll: true });
      window.scrollTo({
        top: catalogue.offsetTop - (innerWidth > 850 ? 82 : 68),
        behavior: reduced() ? "instant" : "smooth",
      });
      return;
    }
    if (el?.dataset.to != null) {
      if (el.classList.contains("skip-pilot")) track("story_skipped");
      if (el.closest(".chooser,.controls"))
        document.querySelector("#main").focus({ preventScroll: true });
      jump(+el.dataset.to);
    }
    if (el === freeze) {
      togglePause(!paused);
      remember(paused);
      if (paused) jump(Math.round(current));
      else {
        startAt = 2;
        runtime = Math.max(runtime, 2);
        intro(2);
      }
      request();
    }
  });
  on(
    window,
    "keydown",
    (e) => {
      if (offset && document.querySelector(".prologue:not([hidden])")) return;
      if (e.key === "Escape" && !dots.hidden) {
        menu(false);
        $(".index").focus();
        return;
      }
      if (
        scrollY > offset + 9.25 * span + 2 ||
        e.target.closest("footer,.chapter") ||
        (target >= 4.99 && ["PageDown", "ArrowDown", " "].includes(e.key)) ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        document.querySelector("dialog[open],nav.show,.pop:not([hidden])") ||
        !dots.hidden
      )
        return;
      if (
        [
          "ArrowDown",
          "ArrowRight",
          "ArrowUp",
          "ArrowLeft",
          "PageDown",
          "PageUp",
          "Home",
          "End",
          " ",
        ].includes(e.key)
      ) {
        if (e.key === " " && e.target.closest("a,button")) return;
        e.preventDefault();
        const next =
          ["ArrowDown", "ArrowRight", "PageDown", " "].includes(e.key) &&
          !e.shiftKey;
        jump(
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? 5
              : (cutTo?.to ?? Math.round(target)) + (next ? 1 : -1),
        );
      }
    },
    false,
  );
  function intro(t) {
    const h = paused ? 2 : t;
    const introAlpha = smooth(0, 0.68, h);
    screen.style.setProperty("--enter", introAlpha);
    filmHeader.style.opacity = String(smooth(0.09, 0.69, h));
    controls.style.opacity = String(smooth(0.69, 1.46, h));
    rows.forEach((row, i) => {
      const delay = 0.22 + i * 0.115,
        f = ease((h - delay) / 0.91);
      row.style.transform = "translate3d(0," + (1 - f) * 109 + "%,0)";
      row.style.opacity = String(smooth(delay, delay + 0.49, h));
    });
    $(".aside").style.opacity = String(smooth(0.76, 1.43, h));
    $(".aside").style.transform =
      "translateY(" + (1 - ease((h - 0.75) / 0.81)) * 21 + "px)";
  }
  function pose(el, y = 0, x = 0) {
    el.style.transform = "translate3d(" + x + "vw," + y + "vh,0)";
  }
  function visible(el, state) {
    el.style.visibility = state ? "visible" : "hidden";
  }
  function plate(index, show, pan = 0, crop = 0) {
    const el = images[index];
    el.style.display = show ? "block" : "none";
    if (!show) return;
    el.style.transform = "translate3d(0," + pan + "%,0)";
    const seam = Math.min(6, crop, 100 - crop);
    el.style.maskImage = crop
      ? "linear-gradient(transparent " +
        (crop - seam) +
        "%,black " +
        (crop + seam) +
        "%)"
      : "none";
  }
  const copy = $(".aside"),
    head = $(".platform h1"),
    stamp = $(".timecode"),
    short = $(".short"),
    long = $(".long"),
    tip = $(".journey-tip"),
    routeTip = $(".route-tip");
  function compose(p) {
    const flat =
      paused || three === null || labels3.classList.contains("failed");
    const progress = toScreen(p),
      tall = portrait.matches;
    const nearest = Math.round(p);
    if (nearest !== active) change(nearest);
    if (p > 1.02 && p < 3.9 && !paused && three === undefined) loadModel();
    const stage = p > 1.04 && p < 3.83 && !flat;
    hall.style.display = stage ? "block" : "none";
    labels3.style.display = stage ? "block" : "none";
    screen.classList.toggle("has-station", !flat);
    const edge = smooth(0, 1, p);
    // Vertical parallax. The top edge of each new section travels with
    // the page while the landscape inside it moves at a different rate.
    plate(0, p < 1, -edge * 28);
    plate(
      1,
      p > 0 && p < 1.84,
      32 * (1 - edge) - 29 * smooth(1, 1.85, p),
      68 * (1 - edge),
    );
    images[1].style.opacity = 1 - smooth(1.02, 1.55, p);
    plate(
      2,
      flat && p > 1 && p < 3,
      -21 * smooth(2, 3, p) + 32 * (1 - smooth(1, 2, p)),
      68 * (1 - smooth(1, 2, p)),
    );
    plate(
      3,
      flat && p > 2 && p < 4,
      30 * (1 - smooth(2, 3, p)) - 20 * smooth(3, 4, p),
      70 * (1 - smooth(2, 3, p)),
    );
    const out = flat ? smooth(3.29, 4, p) : smooth(3.49, 3.78, p),
      finish = smooth(4, 5, p);
    plate(
      4,
      p > (flat ? 3.29 : 3.49) && p < 5,
      (flat ? 42 : 0) * (1 - out) - 36 * finish,
      flat ? 58 * (1 - out) : 0,
    );
    plate(5, p > 4, 29 * (1 - finish), 71 * (1 - finish));
    const curtain = smooth(1.02, 1.49, p);
    if (stage) {
      hall.style.opacity = String(curtain);
      hall.classList.toggle("portal", p > 3.49);
      hall.style.setProperty("--threshold", smooth(3.38, 3.49, p));
      labels3.style.opacity = String(curtain);
      field.style.transform =
        "translate3d(" + -6 * (p - 2) + "%," + -10 * (p - 2) + "%,0)";

      hall.style.setProperty(
        "--leftShade",
        smooth(1.54, 1.89, p) * (1 - smooth(2.18, 2.5, p)),
      );
      hall.style.setProperty(
        "--rightShade",
        smooth(2.48, 2.78, p) * (1 - smooth(3.22, 3.5, p)),
      );
      three?.draw(p, areaWidth, areaHeight, mx, my);
    }
    tip.style.opacity = flat
      ? 0
      : smooth(1.15, 1.4, p) * (1 - smooth(1.55, 1.74, p));
    pose(tip, (1.46 - p) * 68);
    routeTip.style.opacity = flat
      ? 0
      : smooth(2.25, 2.45, p) * (1 - smooth(2.55, 2.74, p));
    pose(routeTip, (2.46 - p) * 72);
    for (let i = 0; i < 6; i++) {
      const v = progress - weights[i];
      let rise = i === 5 ? 1.1 : i === 4 ? 1.0 : i === 1 ? 1.02 : 0.88;
      let fall = i === 0 ? 1.03 : i === 1 ? 0.97 : i === 4 ? 1.01 : 0.89;
      const opacity =
        smooth(i === 4 && !flat ? -0.54 : -rise, i === 4 ? -0.04 : -0.25, v) *
        (1 - smooth(0.24, fall, v));
      visible(texts[i], opacity > 0.001);
      if (opacity <= 0.001) continue;
      texts[i].style.opacity = opacity;
      const movement =
        v *
        (i === 0
          ? 53
          : i === 1
            ? tall
              ? 38
              : 47
            : i === 5
              ? 60
              : i === 2 || i === 3
                ? tall
                  ? 21
                  : 31
                : 42);
      pose(texts[i], -movement);
    }
    if (p < 1) {
      head.style.transform = "translateY(" + -p * 19 + "vh)";
      rows[2].parentElement.style.transform = "translateX(" + 8 * p + "vw)";
      copy.style.marginTop = -p * 11 + "vh";
    }
    stamp.style.transform = "translateX(" + (1 - p) * 7 + "vw)";
    if (p > 2.3 && p < 3.7) {
      const dist = progress - weights[3];
      pose(short, -dist * 8);
      pose(long, -dist * (tall ? 8 : 13));
    }
    screen.style.setProperty("--strike", smooth(2.71, 2.92, p));
    screen.style.setProperty("--heat", smooth(0.32, 0.97, p));
    screen.style.setProperty("--travel", progress / weights[5]);
    screen.style.setProperty("--flash", "0");
    prevMeasure = p;
  }
  function live(t, p) {
    // Prepare one train frame under the opaque entry before the arch opens.
    if (offset && introScene.progress < 0.375 && engine !== undefined && !first)
      return;
    const mobile = portrait.matches;
    if (p < 0.993) {
      const still = mobile ? $(".vertical") : $(".wide");
      if (!still.naturalWidth) return;
      if (!paused) {
        if (engine === undefined) {
          try {
            engine = carriage($(".passing")) || null;
          } catch (err) {
            console.warn(err);
            engine = null;
          }
        }
        engine?.draw(still, mobile, t, 0, introScene?.aperture);
        motepass(t, mobile);
      }
      if (paused && first) $(".passing").style.visibility = "hidden";
    }
    if (p >= 0.48 && p < 1.48)
      screen.style.setProperty(
        "--led",
        String(0.79 + 0.12 * Math.sin(5 * t) + 0.08 * Math.sin(2.2 * t)),
      );
    if (paused && p >= 2.48 && p < 3.48)
      screen.style.setProperty("--trace", String((t * 0.34) % 1.52));
    prevDraw = t;
  }
  function paint(t, p) {
    if (t < 1.75 || first || startAt < 1.75) {
      startAt = Math.max(startAt, t);
      intro(p > 0.08 ? 2 : startAt);
    }
    if (p !== prevMeasure) compose(p);
    if (first || t - prevDraw >= 1 / 62 || p !== prior || paused) live(t, p);
    first = false;
    prior = p;
  }
  function loop(now) {
    frame = 0;
    if (document.hidden || disposed) return;
    const dt = last ? Math.min((now - last) * 0.001, 0.08) : 0;
    last = now;
    if (!paused) runtime += dt;
    if (cutTo) {
      const f = clamp((now - cutTo.begin) / cutTo.duration);
      const u = f * f * (3 - 2 * f);
      current = cutTo.from + u * (cutTo.to - cutTo.from);
      target = current;
      scrollTo({ top: offset + toScreen(current) * span, behavior: "instant" });
      if (f === 1) cutTo = undefined;
    } else
      current = paused
        ? Math.round(target)
        : current + (target - current) * (1 - Math.exp(-dt * 13));
    if (Math.abs(current - target) < 0.00013) current = target;
    let tilt =
      !paused &&
      current > 1.1 &&
      current < 3.7 &&
      Math.abs(mx - dx) + Math.abs(my - dy) > 0.005;
    if (tilt) {
      mx += (dx - mx) * (1 - Math.exp(-dt * 6));
      my += (dy - my) * (1 - Math.exp(-dt * 6));
      if (current === prevMeasure)
        three?.draw(current, areaWidth, areaHeight, mx, my);
    }
    paint(runtime, current);
    if (
      offset &&
      introScene.progress < 0.36 &&
      runtime > 1.8 &&
      !cutTo &&
      target === 0
    )
      return;
    if (
      !paused &&
      (cutTo || runtime < 1.8 || current !== target || current < 1.48 || tilt)
    )
      request();
  }
  function request() {
    if (!frame && !disposed) frame = requestAnimationFrame(loop);
  }
  on(window, "stationmotion", () => {
    togglePause(reduced());
    if (introScene) measure();
    request();
  });
  on(window, "scroll", scrolled);
  on(window, "resize", () => {
    const changed = innerWidth !== lastWidth;
    lastWidth = innerWidth;
    const before = span;
    first = changed;
    prevMeasure = -1;
    measure();
    if (
      (changed || Math.abs(before - span) > 2) &&
      scrollY >= offset &&
      scrollY < offset + 9.25 * before + 1
    ) {
      scrollTo(0, offset + toScreen(current) * span);
      measure();
    }
  });
  on(document, "visibilitychange", () => {
    last = 0;
    request();
  });
  on(document, "focusin", (e) => {
    if (!dots.hidden && !e.target.closest(".index,.chooser")) menu(false);
  });
  on(portrait, "change", () => {
    first = true;
    measure();
  });
  togglePause(paused);
  measure();
  if (page === "how") {
    current = 1;
    scrollTo(0, offset + toScreen(1) * span);
    measure();
  } else current = target;
  anchor = Math.round(current);
  if (current > 0.08) startAt = 2;
  for (const el of [$(".vertical"), $(".wide")])
    on(el, "load", () => {
      first = true;
      request();
    });
  mounted = true;
  // Avoid compiling the later building scene during the entrance.
  if (!offset) pending = setTimeout(loadModel, 1650);
  else
    on(window, "scroll", () => {
      if (!pending && scrollY > offset + span * 0.07)
        pending = setTimeout(loadModel, 80);
    });
  if (REHEARSAL) {
    loadModel();
    window.take = (t, p) => {
      disposed = true;
      cancelAnimationFrame(frame);
      startAt = t;
      first = true;
      paint(t, p);
    };
  }
  return () => {
    disposed = true;
    clearTimeout(timer);
    events.abort();
    introScene?.dispose?.();
    cancelAnimationFrame(frame);
    engine?.dispose();
    three?.dispose();
    clearTimeout(pending);
  };
}
