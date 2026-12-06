const hero = document.querySelector("[data-hero]");
const toggle = hero.querySelector("[data-motion]");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let motionEnabled = true;

function resetPosition() {
  hero.style.setProperty("--shift-x", "0px");
  hero.style.setProperty("--shift-y", "0px");
}

function syncMotion() {
  const available = finePointer.matches && !reducedMotion.matches;
  const active = available && motionEnabled;
  hero.toggleAttribute("data-parallax", active);
  toggle.hidden = !available;
  toggle.setAttribute("aria-pressed", String(active));
  if (!active) resetPosition();
}

hero.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse" || !hero.hasAttribute("data-parallax")) return;
  const bounds = hero.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  hero.style.setProperty("--shift-x", `${x * -21}px`);
  hero.style.setProperty("--shift-y", `${y * -13}px`);
});

hero.addEventListener("pointerleave", resetPosition);
toggle.addEventListener("click", () => {
  motionEnabled = !motionEnabled;
  syncMotion();
});
finePointer.addEventListener("change", syncMotion);
reducedMotion.addEventListener("change", syncMotion);
syncMotion();
