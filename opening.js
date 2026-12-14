import { tunnel, route, board } from "./studies.js";
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => {
  v = clamp(v);
  return v * v * (3 - 2 * v);
};
const titles = ["Through the arch", "The last connection", "Platform 02"];
const scene = [tunnel, route, board];
let selected = Math.max(
  0,
  ["arch", "route", "board"].indexOf(
    new URLSearchParams(location.search).get("opening"),
  ),
);
export function opening(film, signal, reduced) {
  const compare = COMPARE;
  const root = document.getElementById("root"),
    cover = document.createElement("section");
  cover.className = compare ? "prologue" : "prologue selected-arch";
  cover.setAttribute("aria-label", "Opening sequence");
  cover.innerHTML = `<canvas aria-hidden="true"></canvas><div class="op-name" aria-hidden="true">${SIGNATURE}</div>
 <div class="op-head"><div class="op-logo">${MARK}<span>North Quay &nbsp; / &nbsp; 20:15</span></div><button class="op-skip">Skip intro <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 12h17M12 4l8 8-8 8"/></svg></button></div>
 <div class="op-foot"><div class="op-bar" role="group" aria-label="Choose opening">${titles.map((s, i) => `<button aria-label="${s}" title="${s}">0${i + 1}</button>`).join("")}</div>
 <button class="op-next">Scroll to enter <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none"><path d="M12 2v19M4 13l8 8 8-8"/></svg></button>
 <div class="op-footer-title" aria-live="polite"></div></div>`;
  if (!compare) {
    cover.querySelector(".op-bar").remove();
    cover.querySelector(".op-footer-title").remove();
  }
  root.prepend(cover);
  const q = (s) => cover.querySelector(s),
    canvas = q("canvas"),
    c = canvas.getContext("2d"),
    name = q(".op-name"),
    skip = q(".op-skip"),
    controls = [q(".op-head"), q(".op-foot")],
    buttons = [...cover.querySelectorAll(".op-bar button")];
  const site = [...root.children, document.querySelector(".skip")].filter(
    (el) => el && el !== cover,
  );
  const header = document.querySelector("header");
  let distance = 0,
    start = performance.now(),
    frame = 0,
    travel = 0,
    from = 0,
    active = false,
    last = 0,
    px = 0,
    py = 0,
    dx = 0,
    dy = 0,
    position = 0,
    velocity = 0,
    elapsed = 0,
    total = 0,
    retired = false;
  function on(el, evt, fn, passive = true) {
    el.addEventListener(evt, fn, { signal, passive });
  }
  function setActive(value) {
    if (active === value) return;
    if (!value) {
      header.style.removeProperty("--bar-fade");
      film.style.removeProperty("--handoff");
      film.style.removeProperty("--headline-lift");
    }
    active = value;
    cover.hidden = !value;
    for (let item of site) item.inert = value;
    if (!value) position = 1;
    if (
      !value &&
      (cover.contains(document.activeElement) ||
        document.activeElement === document.body)
    )
      document.querySelector("#main").focus({ preventScroll: true });
  }
  function choose(i) {
    position = 0;
    velocity = 0;
    selected = i;
    start = performance.now();
    travel = 0;
    cover.dataset.kind = i;
    cover.setAttribute(
      "aria-label",
      [
        "Opening. Travel through the station arch.",
        "Opening. Lift 1 is closed. Follow the route through East Hall and Lift 3 to Platform 2.",
        "Opening. The North Quay departures board announces the west lift closure.",
      ][i],
    );
    if (compare) q(".op-footer-title").textContent = titles[i];
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    if (active) {
      dx = dy = px = py = 0;
      scrollTo(0, 0);
    }
    request();
  }
  function request() {
    if (!frame && !signal.aborted && !retired)
      frame = requestAnimationFrame(draw);
  }
  function advance() {
    if (!active || travel) return;
    travel = performance.now();
    elapsed = 0;
    from = position;
    total = selected === 0 ? Math.max(700, 3560 * (1 - from) ** 0.8) : 2100;
    velocity = 0;
    request();
  }
  function pass() {
    travel = 0;
    velocity = 0;
    position = 1;
    scrollTo(0, distance);
    setActive(false);
  }
  function draw(now) {
    frame = 0;
    if (!distance || document.hidden) return;
    // Integrate camera motion in seconds. The analytic critically damped
    // response handles precision trackpads, coarse wheel steps and reversals.
    const dt = last
      ? Math.max(0, Math.min(0.034, (now - last) * 0.001))
      : 1 / 60;
    last = now;
    let goal = clamp(scrollY / distance);
    if (travel) {
      elapsed += Math.min(34, Math.max(0, now - travel));
      travel = now;
      const f = clamp(elapsed / total);
      position = from + (1 - from) * (0.5 - 0.5 * Math.cos(Math.PI * f));
      // Keep subpixel camera precision independent of integer scroll positions.
      scrollTo(0, distance * position);
      goal = position;
      if (f >= 1) travel = 0;
    } else if (!active || scrollY > distance + innerHeight * 0.65) {
      position = goal;
      velocity = 0;
    } else {
      const rate = selected === 0 ? 15 : 22;
      const error = position - goal,
        j = velocity + rate * error,
        decay = Math.exp(-rate * dt);
      const next = goal + (error + j * dt) * decay;
      velocity = (velocity - rate * j * dt) * decay;
      // A single wheel notch or large trackpad delta must not skip an arch.
      const limit = selected === 0 ? (scrollY > distance ? 2.45 : 1.24) : 3;
      if (Math.abs(next - position) > dt * limit) {
        velocity = Math.sign(next - position) * limit;
        position = clamp(position + velocity * dt);
      } else position = clamp(next);
      if (Math.abs(goal - position) < 0.00022 && Math.abs(velocity) < 0.006) {
        position = goal;
        velocity = 0;
      }
    }
    const p = position;
    if (p >= 0.966 && goal >= 0.966 && !travel) {
      setActive(false);
      return;
    }
    setActive(true);

    const a = selected === 0 ? 1 : 1 - Math.exp(-dt * 5);
    px += (dx - px) * a;
    py += (dy - py) * a;
    const w = cover.clientWidth,
      h = cover.clientHeight;
    const d = Math.min(
      1.6,
      devicePixelRatio || 1,
      Math.sqrt(1900000 / (w * h)),
    );
    if (
      canvas.width !== Math.round(w * d) ||
      canvas.height !== Math.round(h * d)
    ) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    const t = Math.max(0, (now - start) * 0.001);
    c.setTransform(d, 0, 0, d, 0, 0);
    if (selected !== 0) c.clearRect(0, 0, w, h);
    c.save();
    scene[selected](c, w, h, p, t, px, py);
    c.restore();
    const handoff =
      selected === 0 ? ease((p - 0.785) / 0.18) : ease((p - 0.855) / 0.144);
    const bars = ease((p - 0.843) / 0.13);
    header.style.setProperty("--bar-fade", bars);
    film.style.setProperty("--handoff", handoff);
    film.style.setProperty("--headline-lift", (1 - handoff) * 13 + "px");
    let front = 1 - ease((p - 0.24) / 0.36);
    for (let item of controls) {
      item.style.opacity = front;
      item.style.pointerEvents = front < 0.15 ? "none" : "auto";
    }
    name.style.opacity =
      (0.1 + 0.9 * ease((t - 0.12) / 1.05)) * (1 - ease((p - 0.07) / 0.31));
    name.style.transform =
      "translateY(-50%) scale(" +
      (1 + 0.14 * p ** 1.55 - 0.025 * (1 - ease(t / 1.7))) +
      ")";
    cover.style.opacity =
      1 -
      ease(
        (p - (selected === 0 ? 0.785 : 0.91)) / (selected === 0 ? 0.15 : 0.09),
      );
    if (
      position !== goal ||
      t < (selected === 0 ? 2.75 : 3.7) ||
      travel ||
      Math.abs(dx - px) + Math.abs(dy - py) > 0.003
    )
      request();
  }
  buttons.forEach((b, i) => on(b, "click", () => choose(i)));
  on(q(".op-next"), "click", advance);
  on(skip, "click", pass);
  on(cover, "click", (e) => {
    if (e.target === cover && position > 0.78) pass();
  });
  on(
    window,
    "keydown",
    (e) => {
      if (!active) return;
      if (
        e.repeat &&
        travel &&
        ["ArrowDown", "ArrowRight", "PageDown", " "].includes(e.key)
      ) {
        e.preventDefault();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        pass();
      } else if (
        ["PageDown", "ArrowDown", "ArrowRight", " "].includes(e.key) &&
        !(e.key === " " && e.target.closest("button"))
      ) {
        e.preventDefault();
        advance();
      } else travel = 0;
    },
    false,
  );
  for (let k of ["wheel", "touchstart"])
    on(window, k, () => {
      travel = 0;
    });
  on(cover, "pointermove", (e) => {
    if (e.pointerType !== "mouse" || selected === 0) return;
    dx = e.clientX / innerWidth - 0.5;
    dy = e.clientY / innerHeight - 0.5;
    request();
  });
  on(cover, "pointerleave", () => {
    dx = dy = 0;
    request();
  });
  on(window, "scroll", request);
  on(document, "visibilitychange", () => {
    last = 0;
    if (travel) travel = performance.now();
    request();
  });
  document.fonts.ready.then(request);
  choose(compare ? selected : 0);
  return {
    get aperture() {
      return active && selected === 0 && position < 0.79
        ? canvas.aperture
        : undefined;
    },
    get progress() {
      return active ? position : 1;
    },
    measure() {
      if (reduced() || retired) {
        retired = true;
        travel = 0;
        const pos = Math.max(0, scrollY - distance);
        film.style.height = "";
        setActive(false);
        cover.hidden = true;
        if (distance) scrollTo(0, pos);
        return (distance = 0);
      }
      // Browser chrome can change dvh during a swipe. Keep the travel in svh,
      // and preserve the current point on the rail when the device rotates.
      const old = distance;
      film.style.height = "calc(1073svh + 100dvh)";
      distance = Math.round(
        ((film.offsetHeight - film.querySelector(".theatre").offsetHeight) *
          148) /
          1073,
      );
      if (old && old !== distance && active && scrollY < old)
        scrollTo(0, (scrollY * distance) / old);

      setActive(scrollY < distance);
      request();
      return distance;
    },
    dispose() {
      cancelAnimationFrame(frame);
      cover.remove();
      for (const s of site) s.inert = false;
    },
  };
}
