const controls = {
  speed: document.querySelector("#speed"),
  beam: document.querySelector("#beam"),
  intensity: document.querySelector("#intensity"),
  blur: document.querySelector("#blur"),
  thickness: document.querySelector("#thickness"),
  r: document.querySelector("#r"),
  g: document.querySelector("#g"),
  b: document.querySelector("#b"),
};

const outputs = {
  speed: document.querySelector("#speed-output"),
  beam: document.querySelector("#beam-output"),
  intensity: document.querySelector("#intensity-output"),
  blur: document.querySelector("#blur-output"),
  thickness: document.querySelector("#thickness-output"),
  r: document.querySelector("#r-output"),
  g: document.querySelector("#g-output"),
  b: document.querySelector("#b-output"),
  rgb: document.querySelector("#rgb-output"),
};

const rgbSwatch = document.querySelector("#rgb-swatch");

const sandbox = document.querySelector("#sandbox-frame");
const sandboxRings = [...sandbox.querySelectorAll(".flow-ring")];
const sandboxBlur = sandbox.querySelector(".flow-ring--blur");
const sandboxFar = sandbox.querySelector(".flow-ring--far");
const sandboxCore = sandbox.querySelector(".flow-ring:not(.flow-ring--blur):not(.flow-ring--far)");

const defaults = {
  speed: 4.2,
  beam: 76,
  intensity: 1,
  blur: 12,
  thickness: 1.25,
  r: 154,
  g: 82,
  b: 255,
};

function setSandboxVar(name, value) {
  sandbox.style.setProperty(name, value);
}

function applySpeed(value) {
  const seconds = Number(value);
  setSandboxVar("--flow-speed", `${seconds}s`);
  sandboxRings.forEach((ring) => {
    ring.style.animationDuration = `${seconds}s`;
  });
  outputs.speed.textContent = `${seconds.toFixed(1)}s`;
}

function applyBeam(value) {
  const length = Number(value);
  const center = 300;

  // Wider span = longer visible beam; stops written explicitly so the
  // slider always remaps the conic-gradient hot zone.
  const stops = {
    "--flow-s0": center - length * 0.72,
    "--flow-s1": center - length * 0.52,
    "--flow-s2": center - length * 0.26,
    "--flow-s3": center,
    "--flow-s4": center + length * 0.18,
    "--flow-s5": center + length * 0.38,
    "--flow-s6": center + length * 0.55,
  };

  Object.entries(stops).forEach(([name, angle]) => {
    setSandboxVar(name, `${angle.toFixed(2)}deg`);
  });

  outputs.beam.textContent = `${Math.round(length)}°`;
}

function applyIntensity(value) {
  const intensity = Number(value);
  setSandboxVar("--flow-intensity", intensity.toFixed(2));

  // Brightness alone can feel subtle; also scale ring opacity so the
  // slider always reads as a clear dim ↔ blaze change.
  const coreOpacity = Math.min(1, 0.35 + intensity * 0.65);
  const blurOpacity = Math.min(1, 0.25 + intensity * 0.55);
  const farOpacity = Math.min(0.95, 0.12 + intensity * 0.28);

  sandboxCore.style.opacity = String(coreOpacity);
  sandboxCore.style.filter = `brightness(${intensity.toFixed(2)})`;

  sandboxBlur.style.opacity = String(blurOpacity);
  sandboxFar.style.opacity = String(farOpacity);

  // Re-apply blur filters so brightness stays in sync with intensity.
  applyBlurFilters(Number(controls.blur.value), intensity);

  outputs.intensity.textContent = `${intensity.toFixed(2)}×`;
}

function applyBlurFilters(near, intensity) {
  const far = Math.max(0, near * 1.85);
  const bright = Number(intensity).toFixed(2);

  sandboxBlur.style.filter =
    `blur(${near}px) brightness(${bright}) saturate(${(0.7 + Number(intensity) * 0.45).toFixed(2)})`;
  sandboxFar.style.filter =
    `blur(${far.toFixed(1)}px) brightness(${bright}) saturate(${(0.6 + Number(intensity) * 0.4).toFixed(2)})`;
}

function applyBlur(value) {
  const near = Number(value);
  const far = Math.max(0, near * 1.85);
  const intensity = Number(controls.intensity.value);

  setSandboxVar("--flow-blur", `${near}px`);
  setSandboxVar("--flow-blur-far", `${far.toFixed(1)}px`);
  applyBlurFilters(near, intensity);

  outputs.blur.textContent = `${Math.round(near)}px`;
}

function applyThickness(value) {
  const px = Number(value);

  // Write padding directly on rings so local --flow-thickness overrides
  // cannot mute the slider (e.g. component presets elsewhere on the page).
  setSandboxVar("--flow-thickness", `${px}px`);
  sandboxCore.style.padding = `${px}px`;
  sandboxBlur.style.padding = `${(px + 2).toFixed(2)}px`;
  sandboxFar.style.padding = `${(px + 5).toFixed(2)}px`;

  outputs.thickness.textContent = `${px.toFixed(2)}px`;
}

function mixTowardWhite(channel, amount = 0.72) {
  return Math.round(channel + (255 - channel) * amount);
}

function applyRgb() {
  const r = Number(controls.r.value);
  const g = Number(controls.g.value);
  const b = Number(controls.b.value);
  const triplet = `${r} ${g} ${b}`;
  const hot = `${mixTowardWhite(r)} ${mixTowardWhite(g)} ${mixTowardWhite(b)}`;

  setSandboxVar("--flow-rgb", triplet);
  setSandboxVar("--flow-hot-rgb", hot);

  rgbSwatch.style.background = `rgb(${r}, ${g}, ${b})`;
  rgbSwatch.style.boxShadow = `0 0 16px rgb(${r} ${g} ${b} / .75)`;
  outputs.r.textContent = String(r);
  outputs.g.textContent = String(g);
  outputs.b.textContent = String(b);
  outputs.rgb.textContent = triplet;
}

function applyRgbChannel() {
  applyRgb();
}

const apply = {
  speed: applySpeed,
  beam: applyBeam,
  intensity: applyIntensity,
  blur: applyBlur,
  thickness: applyThickness,
  r: applyRgbChannel,
  g: applyRgbChannel,
  b: applyRgbChannel,
};

Object.entries(controls).forEach(([name, input]) => {
  const update = () => apply[name](input.value);
  input.addEventListener("input", update);
  input.addEventListener("change", update);
  update();
});

let paused = false;
const motionToggle = document.querySelector("#motion-toggle");

motionToggle.addEventListener("click", () => {
  paused = !paused;
  sandboxRings.forEach((ring) => {
    ring.style.animationPlayState = paused ? "paused" : "running";
  });
  motionToggle.textContent = paused ? "继续动画" : "暂停动画";
});

document.querySelector("#reset-controls").addEventListener("click", () => {
  Object.entries(defaults).forEach(([name, value]) => {
    controls[name].value = value;
    apply[name](value);
  });

  if (paused) {
    paused = false;
    sandboxRings.forEach((ring) => {
      ring.style.animationPlayState = "running";
    });
    motionToggle.textContent = "暂停动画";
  }
});

document.querySelectorAll(".search-hints button").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.querySelector(".search-box input");
    input.value = button.textContent;
    input.focus();
  });
});

document.querySelector("#demo-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const toast = document.querySelector("#toast");
  toast.classList.add("is-visible");
  window.clearTimeout(window.__toastTimer);
  window.__toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
});
