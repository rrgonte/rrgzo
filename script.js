/* ==========================================================================
   RRGZO — Since 2027
   Turns the supplied neon logo into a real CSS 3D object: the artwork is the
   front face, and a stack of solid-core copies behind it forms the extruded
   sides. The whole object rotates toward the pointer with inertia.
   ========================================================================== */

(() => {
  "use strict";

  const page = document.getElementById("page");
  const logo3d = document.getElementById("logo3d");
  const face = document.getElementById("logoFace");
  const sheen = document.getElementById("logoSheen");
  const rotYEl = document.getElementById("rotY");
  const rotXEl = document.getElementById("rotX");
  const root = document.documentElement;

  if (!page || !logo3d || !face || !sheen || !rotYEl || !rotXEl) return;

  const CORE_SRC = "assets/rrgzo-logo-core.png";

  /* Match .logo-face { transform: translateZ(26px) } in style.css. */
  const FRONT_Z = 26;
  const BACK_Z = -40;
  const SIDE_COUNT = 26;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  /* ------------------------------------------------------------------------
     Build the extruded sides
     Deepest layer first, front face stays on top at z = +26.
     ------------------------------------------------------------------------ */

  const layers = document.createDocumentFragment();

  for (let i = 0; i < SIDE_COUNT; i += 1) {
    const t = i / (SIDE_COUNT - 1); // 0 = deepest, 1 = nearest the face
    const z = BACK_Z + (FRONT_Z - 3 - BACK_Z) * t;
    const brightness = 0.3 + 0.48 * Math.pow(t, 0.8);

    const layer = document.createElement("img");
    layer.className = "logo-side";
    layer.src = CORE_SRC;
    layer.alt = "";
    layer.width = 848;
    layer.height = 426;
    layer.draggable = false;
    layer.decoding = "async";
    layer.style.transform = `translateZ(${z.toFixed(2)}px)`;
    layer.style.filter = `brightness(${brightness.toFixed(3)}) saturate(1.12)`;
    layers.appendChild(layer);
  }

  logo3d.insertBefore(layers, face);
  face.style.transform = `translateZ(${FRONT_Z}px)`;
  sheen.style.transform = `translateZ(${FRONT_Z + 0.7}px)`;

  /* ------------------------------------------------------------------------
     State
     ------------------------------------------------------------------------ */

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = motionQuery.matches;

  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", (event) => {
      reduced = event.matches;
    });
  }

  const state = {
    x: 0, // smoothed horizontal tilt, -1 .. 1
    y: 0, // smoothed vertical tilt, -1 .. 1
    pointerX: 0,
    pointerY: 0,
    lastPointerAt: performance.now() - 6000, // start in gentle auto-sway
    interacted: false,
  };

  const IDLE_BEFORE_SWAY = 3.2; // seconds
  const POINTER_GAIN = 1.32; // reach full tilt before the very edge of the screen

  /* ------------------------------------------------------------------------
     Pointer input
     Screen centre = 0. Cursor to the right turns the sign right, cursor above
     centre tilts it up. Any pointer movement takes over from the idle sway.
     ------------------------------------------------------------------------ */

  function setFromPointer(clientX, clientY) {
    const nx = (clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    const ny = (clientY / Math.max(window.innerHeight, 1)) * 2 - 1;

    state.pointerX = clamp(nx * POINTER_GAIN, -1, 1);
    state.pointerY = clamp(ny * POINTER_GAIN, -1, 1);
    state.lastPointerAt = performance.now();

    if (!state.interacted) {
      state.interacted = true;
      page.classList.add("has-interacted");
    }
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      setFromPointer(event.clientX, event.clientY);
    },
    { passive: true }
  );

  window.addEventListener(
    "pointerdown",
    (event) => {
      setFromPointer(event.clientX, event.clientY);
    },
    { passive: true }
  );

  // Returning to the idle sway shortly after the cursor leaves the window.
  document.addEventListener("mouseleave", () => {
    state.lastPointerAt = performance.now() - (IDLE_BEFORE_SWAY - 0.4) * 1000;
  });

  window.addEventListener("blur", () => {
    state.lastPointerAt = performance.now() - (IDLE_BEFORE_SWAY - 0.4) * 1000;
  });

  // Keyboard arrows nudge the sign too.
  window.addEventListener("keydown", (event) => {
    const step = 0.14;
    let handled = true;

    if (event.key === "ArrowLeft") state.pointerX = clamp(state.pointerX - step, -1, 1);
    else if (event.key === "ArrowRight") state.pointerX = clamp(state.pointerX + step, -1, 1);
    else if (event.key === "ArrowUp") state.pointerY = clamp(state.pointerY - step, -1, 1);
    else if (event.key === "ArrowDown") state.pointerY = clamp(state.pointerY + step, -1, 1);
    else handled = false;

    if (!handled) return;

    event.preventDefault();
    state.lastPointerAt = performance.now();

    if (!state.interacted) {
      state.interacted = true;
      page.classList.add("has-interacted");
    }
  });

  /* ------------------------------------------------------------------------
     Render loop
     ------------------------------------------------------------------------ */

  let lastFrame = performance.now();
  const startTime = lastFrame;
  let lastRotY = null;
  let lastRotX = null;

  function formatAngle(value) {
    const rounded = Math.round(value);
    const sign = rounded < 0 ? "\u2212" : "+";
    return `${sign}${String(Math.abs(rounded)).padStart(2, "0")}\u00B0`;
  }

  function frame(now) {
    const dt = clamp((now - lastFrame) / 1000, 0.001, 0.05);
    lastFrame = now;

    const idleFor = (now - state.lastPointerAt) / 1000;
    let targetX;
    let targetY;

    if (!reduced && idleFor > IDLE_BEFORE_SWAY) {
      // Slow, weightless drift so the sign never feels frozen.
      const s = (now - startTime) / 1000;
      targetX = Math.sin(s * 0.52) * 0.2 + Math.sin(s * 0.21 + 1.3) * 0.06;
      targetY = Math.sin(s * 0.4 + 0.4) * 0.13;
    } else {
      targetX = state.pointerX;
      targetY = state.pointerY;
    }

    // Exponential smoothing = responsive start, soft settle.
    const easing = 1 - Math.exp(-dt * (reduced ? 16 : 5.2));
    state.x += (targetX - state.x) * easing;
    state.y += (targetY - state.y) * easing;

    const maxRotY = reduced ? 9 : 32;
    const maxRotX = reduced ? 6 : 23;

    const rotY = state.x * maxRotY;
    const rotX = -state.y * maxRotX; // pointer above centre tilts the face up
    const rotZ = reduced ? 0 : state.x * state.y * -1.2;

    logo3d.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(
      2
    )}deg) rotateZ(${rotZ.toFixed(2)}deg)`;

    root.style.setProperty("--px", state.x.toFixed(4));
    root.style.setProperty("--py", state.y.toFixed(4));
    root.style.setProperty("--tilt", Math.min(1, Math.hypot(state.x, state.y)).toFixed(4));

    // The glint sweeps left ↔ right opposite the background-position offset.
    sheen.style.backgroundPosition = `${(50 - state.x * 49).toFixed(2)}% 50%`;

    const roundedY = Math.round(rotY);
    const roundedX = Math.round(rotX);

    if (roundedY !== lastRotY || roundedX !== lastRotX) {
      lastRotY = roundedY;
      lastRotX = roundedX;
      rotYEl.textContent = formatAngle(roundedY);
      rotXEl.textContent = formatAngle(roundedX);
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
