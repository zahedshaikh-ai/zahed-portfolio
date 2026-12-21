const root = document.documentElement;
const all = (selector) => document.querySelectorAll(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const motion = document.querySelector("#motion");
const fine = matchMedia("(pointer:fine) and (hover:hover)");
const field = document.querySelector("#field");
const planet = document.querySelector("#planet");
const cursor = document.querySelector(".cursor");
const tracker = document.querySelector(".tracker svg");
const paused = () => root.classList.contains("paused");

// Native modal dialogs keep tab navigation inside the active dialog.
let opener;
for (const dialog of all("dialog")) {
  function dismiss(target) {
    if (!dialog.open || dialog.classList.contains("closing")) return;
    dialog.classList.add("closing");
    const finish = () => {
      dialog.close();
      dialog.classList.remove("closing");
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
        location.hash = target.id;
        target.scrollIntoView();
      } else opener?.focus({ preventScroll: true });
    };
    if (!paused() && dialog.animate) {
      dialog
        .animate(
          [{ opacity: 1 }, { opacity: 0, transform: "translateY(8px)" }],
          { duration: 140 },
        )
        .finished.then(finish, finish);
    } else finish();
  }
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    dismiss();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]")) dismiss();
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        dismiss();
    }
    const anchor = event.target.closest('a[href^="#"]');
    if (anchor) {
      event.preventDefault();
      dismiss(document.getElementById(anchor.hash.slice(1)));
    }
  });
}
for (const btn of all("[data-open]")) {
  btn.addEventListener("click", () => {
    opener = btn;
    const dialog = document.getElementById(btn.dataset.open);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}

const filters = all("[data-filter]");
for (const btn of filters) {
  btn.addEventListener("click", () => {
    for (const other of filters)
      other.setAttribute("aria-pressed", String(other === btn));
    let count = 0;
    for (const card of all("[data-groups]")) {
      card.hidden =
        btn.dataset.filter !== "0" &&
        !card.dataset.groups.split(" ").includes(btn.dataset.filter);
      if (!card.hidden) count++;
    }
    document.querySelector("#count").textContent =
      count + (count === 1 ? " project" : " projects") + " shown";
  });
}

const form = document.querySelector("form");
// Keep the focused field in the visual viewport above an on-screen keyboard.
window.visualViewport?.addEventListener("resize", () => {
  const field = document.activeElement;
  if (form.contains(field) && field.matches("input,textarea")) {
    const view = window.visualViewport,
      box = field.getBoundingClientRect();
    if (
      box.bottom > view.height + view.offsetTop ||
      box.top < view.offsetTop + 72
    )
      field.scrollIntoView({ block: "center", behavior: "instant" });
  }
});
const message = form.elements.message;
message.addEventListener("input", () => message.setCustomValidity(""));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!message.value.trim()) {
    message.setCustomValidity("Please enter your message.");
    message.reportValidity();
    return;
  }
  const data = new FormData(form);
  const body =
    message.value.trim() +
    "\r\n\r\n" +
    data.get("name").trim() +
    "\r\n" +
    data.get("email");
  const url =
    form.action +
    "?subject=Portfolio%20enquiry&body=" +
    encodeURIComponent(body);
  form.querySelector("[role=status]").textContent =
    "If no email app opens, copy your message and email " +
    form.action.slice(7) +
    ".";
  location.href = url;
});

const time = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});
function clock() {
  document.getElementById("local-time").textContent =
    time.format(new Date()) + " IST";
}
clock();
setInterval(clock, 30000);
root.classList.add("ready");

function syncMotion(stop) {
  root.classList.toggle("paused", stop);
  motion.title = stop ? "Play animation" : "Pause animation";
  motion.setAttribute("aria-label", motion.title);
  motion
    .querySelector("use")
    .setAttribute("href", "/assets/icons.svg#" + (stop ? "play" : "pause"));
  if (stop) field.style.transform = "";
}
syncMotion(reduced.matches);
motion.onclick = () => syncMotion(!paused());
reduced.addEventListener("change", () => syncMotion(reduced.matches));

if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) entry.target.classList.add("seen");
      if (entry.target.matches(".cloud,.greetings"))
        entry.target.classList.toggle("seen", entry.isIntersecting);
      else if (entry.isIntersecting) reveal.unobserve(entry.target);
    }
  });
  for (const item of all(".reveal,.cloud,.greetings")) reveal.observe(item);
}
function progress() {
  const ratio = scrollY / Math.max(1, root.scrollHeight - innerHeight);
  tracker.style.bottom = Math.max(0, Math.min(1, ratio)) * 96 + "%";
}
addEventListener("scroll", progress, { passive: true });
new ResizeObserver(progress).observe(document.body);

document.addEventListener("pointermove", (event) => {
  if (paused() || !fine.matches || event.pointerType !== "mouse") return;
  const x = event.clientX,
    y = event.clientY;
  cursor.style.transform = "translate(" + x + "px," + y + "px)";
  field.style.transform =
    "translate(" +
    (0.5 - x / innerWidth) * 2 +
    "%," +
    (0.5 - y / innerHeight) * 2 +
    "%) scale(1.06)";
});

// Draw the faceted asteroid field once per resize. The compositor handles parallax.
function asteroids() {
  const w = field.clientWidth,
    h = field.clientHeight;
  field.width = w;
  field.height = h;
  const ctx = field.getContext("2d");
  if (!ctx) return;
  let seed = 97;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < Math.min(750, (w * h) / 3200); n++) {
    ctx.fillStyle = "rgba(220,230,255," + (0.08 + random() * 0.35) + ")";
    ctx.fillRect(random() * w, random() * h, 1.3, 1.3);
  }
  for (let i = 0; i < Math.min(95, 15 + w / 23); i++) {
    const x = random() * w,
      y = random() * h,
      size = (0.12 + random() ** 3) * Math.min(42, w * 0.045);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.rotate(random() * 6.28);
    ctx.globalAlpha = 0.22 + random() * 0.56;
    const points = Array.from({ length: 6 }, (_, j) => [
      Math.cos((j * Math.PI) / 3),
      Math.sin((j * Math.PI) / 3),
    ]);
    const shades = [
      "#0d0e10",
      "#141518",
      "#26272c",
      "#3f4047",
      "#242529",
      "#141417",
    ];
    points.forEach(([a, b], k) => {
      ctx.beginPath();
      ctx.moveTo(-0.27, -0.12);
      ctx.lineTo(a, b);
      ctx.lineTo(...points[(k + 1) % 6]);
      ctx.fillStyle = shades[k];
      ctx.fill();
    });
    ctx.restore();
  }
}
new ResizeObserver(asteroids).observe(field);

// Rotate a projected wire mesh. Project buttons stay still for keyboard and mouse users.
if (planet) {
  const ctx = planet.getContext("2d");
  let angle = 0,
    drag,
    visible = false,
    last = 0,
    frame;
  const r = 244,
    pi = Math.PI;
  function draw() {
    ctx.clearRect(0, 0, 640, 640);
    const light = ctx.createRadialGradient(213, 156, 12, 320, 320, r);
    light.addColorStop(0, "#42464d");
    light.addColorStop(0.73, "#111216");
    light.addColorStop(0.97, "#08090b");
    light.addColorStop(1, "#303138");
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(320, 320, r, 0, 2 * pi);
    ctx.fill();
    ctx.save();
    ctx.translate(320, 320);
    ctx.rotate(-0.32);
    function point(i, j) {
      const a = pi * (i / 10 - 0.5),
        b = (pi * (j + i * 0.5)) / 8 + angle;
      return [r * Math.cos(a) * Math.sin(b), r * Math.sin(a), Math.cos(b)];
    }
    ctx.beginPath();
    for (let i = 0; i <= 10; i++)
      for (let j = 0; j < 16; j++) {
        const [x, y, z] = point(i, j);
        if (z < 0) continue;
        for (const [k, l] of [
          [i, j + 1],
          [i + 1, j],
          [i + 1, j - 1],
        ]) {
          if (k > 10) continue;
          const [u, v, d] = point(k, l);
          if (d >= 0) {
            ctx.moveTo(x, y);
            ctx.lineTo(u, v);
          }
        }
      }
    ctx.strokeStyle = "#b1bed346";
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(320, 320, 309, 87, -0.32, 0, 2 * pi);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = angle + (i * pi) / 3;
      ctx.beginPath();
      ctx.arc(
        320 + 293 * Math.cos(a) + 27 * Math.sin(a),
        320 - 97 * Math.cos(a) + 83 * Math.sin(a),
        5,
        0,
        pi * 2,
      );
      ctx.fillStyle = "#fff";
      ctx.fill();
    }
  }
  function tick(now) {
    frame = null;
    if (!visible || paused() || document.hidden) return;
    if (now - last >= 45) {
      if (drag === undefined) angle += 0.008;
      draw();
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function resume() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  if (ctx) {
    planet.onpointerdown = (e) => {
      drag = e.clientX;
      planet.setPointerCapture(e.pointerId);
    };
    planet.onpointermove = (e) => {
      if (drag !== undefined) {
        angle += (e.clientX - drag) / 100;
        drag = e.clientX;
        draw();
      }
    };
    planet.onlostpointercapture = () => {
      drag = undefined;
    };
    document.addEventListener("visibilitychange", resume);
    motion.addEventListener("click", resume);
    reduced.addEventListener("change", resume);
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) draw();
      resume();
    }).observe(planet);
  }
}
