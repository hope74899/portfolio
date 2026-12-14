import * as T from "three";
export function mountScene() {
  const tags = document.createElement("div");
  tags.id = "tags";
  const skills = document.getElementById("skills"),
    work = document.getElementById("work"),
    motion = document.getElementById("motion");
  const events = new AbortController();
  let raf;
  const box = document.querySelector("#scene"),
    world = new T.Scene(),
    cam = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 50),
    render = renderer();
  cam.position.z = 12;
  box.append(render.domElement, tags);
  const observer = new ResizeObserver(() => {
    render.setPixelRatio(Math.min(2, devicePixelRatio));
    render.setSize(box.clientWidth, box.clientWidth, false);
  });
  observer.observe(box);
  function group(parent) {
    let g = new T.Group();
    parent.add(g);
    return g;
  }
  const bot = group(world),
    head = group(bot),
    orb = group(world);
  const mat = (color, metalness = 0.16, roughness = 0.34) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const white = mat(0xeee9df),
    black = mat(0x252421, 0.5),
    glass = mat(0x101114, 0.32, 0.19),
    hot = mat(0xfa5111),
    led = new T.MeshBasicMaterial({ color: 0xffaa55 });
  world.add(new T.HemisphereLight(0xfffdf9, 0xbca89d, 1.65));
  for (let [x, y, z, p] of [
    [-5, 7, 4, 2.7],
    [4, 2, -3, 4],
    [3, -3, 2, 0.55],
  ]) {
    let l = new T.DirectionalLight(0xffffff, p);
    l.position.set(x, y, z);
    world.add(l);
  }
  function shape(parent, m, x, y, z, w, h, d, e = 1) {
    const geo = new T.SphereGeometry(
        1,
        render.isWebGLRenderer ? 64 : 24,
        render.isWebGLRenderer ? 40 : 16,
      ),
      a = geo.attributes.position;
    const pow = (t) =>
      Math.sign(t) * Math.pow(Math.abs(t) < 1e-7 ? 0 : Math.abs(t), e);
    for (let i = 0; i < a.count; i++)
      a.setXYZ(i, w * pow(a.getX(i)), h * pow(a.getY(i)), d * pow(a.getZ(i)));
    geo.computeVertexNormals();
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  head.position.y = 0.76;
  shape(head, white, 0, 0, 0, 1.82, 1.26, 1.23, 0.66);
  shape(head, black, 0, -0.03, 0.52, 1.7, 1.09, 0.84, 0.66);
  shape(head, glass, 0, -0.03, 0.63, 1.64, 1.02, 0.8, 0.66);
  const arms = [],
    eyes = [];
  function hoverLight(width, height, top, color) {
    const layer = document.createElement("div");
    layer.style.cssText =
      "position:absolute;pointer-events:none;left:50%;transform:translateX(-50%);width:" +
      width +
      "%;height:" +
      height +
      "%;top:" +
      top +
      "%;background:radial-gradient(ellipse," +
      color +
      ",transparent 72%)";
    box.insertBefore(layer, render.domElement);
    return layer;
  }
  render.domElement.style.position = "relative";
  const shadow = hoverLight(49, 7, 91, "rgba(48,32,20,.32)");
  const glow = hoverLight(26, 11, 83, "rgba(255,109,32,.54)");
  for (const s of [-1, 1]) {
    shape(head, black, s * 1.78, 0, 0, 0.26, 0.7, 0.68, 0.7);
    shape(head, hot, s * 1.94, 0, 0, 0.23, 0.61, 0.61, 0.65);
    shape(head, white, s * 2.14, 0, 0, 0.045, 0.29, 0.29);
    eyes.push(shape(head, led, s * 0.56, 0, 1.424, 0.118, 0.323, 0.05, 0.78));
    const arm = group(bot);
    arms.push({ arm, s });
    arm.position.set(s * 1.05, -0.92, 0);
    arm.rotation.z = s * 0.39;
    shape(arm, black, 0, 0, 0, 0.32, 0.32, 0.32);
    shape(arm, white, 0, -0.51, 0, 0.37, 0.65, 0.45, 0.8);
    shape(arm, hot, 0, -0.84, 0, 0.335, 0.09, 0.406, 0.7);
    shape(arm, black, 0, -1.12, 0, 0.21, 0.25, 0.25);
  }
  shape(bot, black, 0, -0.53, 0, 0.59, 0.38, 0.59);
  shape(bot, white, 0, -1.31, 0, 1.05, 0.83, 0.83, 0.8);
  shape(bot, hot, 0, -1.28, 0.81, 0.31, 0.155, 0.05, 0.58);
  const grill = [];
  for (let j = -1; j <= 1; j++)
    grill.push(shape(bot, black, j * 0.115, -1.28, 0.864, 0.023, 0.076, 0.013));
  shape(bot, black, 0, -2, 0, 0.55, 0.21, 0.53);
  shape(bot, hot, 0, -2.15, 0, 0.4, 0.11, 0.4);
  const face = render.isWebGLRenderer ? faceScreen() : null;
  const wire = new T.LineBasicMaterial({ transparent: true, opacity: 0.29 });
  for (let k = -8; k <= 8; k++) {
    let r = 2.18 * Math.sqrt(1 - (k * k) / 81);
    for (let mode of [0, 1]) {
      let points = Array.from(
        { length: 96 },
        (_, i) =>
          new T.Vector3(
            (mode ? 2.18 : r) * Math.cos((i * Math.PI) / 48),
            mode ? 0 : (k * 2.18) / 9,
            (mode ? 2.18 : r) * Math.sin((i * Math.PI) / 48),
          ),
      );
      let line = new T.LineLoop(
        new T.BufferGeometry().setFromPoints(points),
        wire,
      );
      if (mode) line.rotation.set(Math.PI / 2, (k * Math.PI) / 17, 0, "YXZ");
      orb.add(line);
    }
  }
  const labels =
    "React Next.js Node.js MongoDB Express Liquid NestJS PostgreSQL Shopify JavaScript"
      .split(" ")
      .map((name, i, skillsList) => {
        let y = 1 - ((i + 0.5) / skillsList.length) * 2,
          r = Math.sqrt(1 - y * y),
          a = i * 2.4,
          pos = new T.Vector3(
            r * Math.cos(a),
            y,
            r * Math.sin(a),
          ).multiplyScalar(2.21);
        shape(orb, hot, ...pos.toArray(), 0.065, 0.065, 0.065);
        let el = document.createElement("span");
        el.textContent = name;
        tags.append(el);
        return { pos, el };
      });
  const modeButton = document.getElementById("modeSwitch");
  function setMode(dark) {
    const theme = dark ? "Graphite" : "Ivory";
    document.body.dataset.kit = theme;
    modeButton.setAttribute("aria-checked", String(dark));
    modeButton.title = dark ? "Switch to Ivory" : "Switch to Graphite";
    const css = getComputedStyle(document.body);
    hot.color.set(css.getPropertyValue("--hot").trim());
    wire.color.set(css.getPropertyValue("--ink").trim());
    try {
      localStorage.kit = theme;
    } catch {}
  }
  modeButton.onclick = () => setMode(document.body.dataset.kit !== "Graphite");
  let darkMode = false;
  try {
    darkMode = localStorage.kit === "Graphite";
  } catch {}
  setMode(darkMode);
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
    t = 0,
    last = 0,
    drag = 0,
    dx = 0,
    dy = 0;
  function update() {
    motion.textContent = paused ? "Play motion" : "Pause motion";
  }
  motion.onclick = () => {
    paused = !paused;
    update();
  };
  update();
  document.documentElement.addEventListener(
    "pointerleave",
    () => {
      dx = dy = 0;
    },
    { signal: events.signal },
  );
  const nap = document.createElement("span");
  nap.textContent = "z Z";
  nap.setAttribute("aria-hidden", "true");
  nap.style.cssText =
    "position:absolute;right:11%;top:4%;color:var(--hot);font:bold 1.4rem monospace;pointer-events:none;opacity:0";
  box.append(nap);
  let action = "",
    since = 0,
    duration = 0,
    press = null,
    count = 0,
    due = 0,
    idle = performance.now(),
    X = 0,
    Y = 0;
  function play(name, time, n = performance.now()) {
    action = name;
    window.dispatchEvent?.(new CustomEvent("robo-reaction", { detail: name }));
    since = n;
    duration = time;
  }
  function wake() {
    idle = performance.now();
    if (action === "sleep") play("wake", 350);
  }
  function reset() {
    press = null;
    count = 0;
    action = "";
    idle = performance.now();
  }
  window.addEventListener("scroll", reset, { signal: events.signal });
  window.addEventListener("blur", reset, { signal: events.signal });
  window.addEventListener("keydown", wake, { signal: events.signal });
  // Check the robot mesh, excluding the globe and empty canvas
  const ray = new T.Raycaster();
  const cursor = new T.Vector2();
  function greetOnContact(event) {
    // Phones only allow sound once the finger lifts, so touch and pen greet on pointerup
    if (event.pointerType !== "mouse" && event.type !== "pointerup") return;
    if (!bot.visible || orb.visible || !event.isPrimary) return;
    const rect = box.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    cursor.set(
      (2 * (event.clientX - rect.left)) / rect.width - 1,
      1 - (2 * (event.clientY - rect.top)) / rect.height,
    );
    cam.updateMatrixWorld();
    bot.updateMatrixWorld(true);
    ray.setFromCamera(cursor, cam);
    if (!ray.intersectObject(bot, true).length) return;
    const enter = new CustomEvent("robo-enter", { cancelable: true });
    if (window.dispatchEvent(enter)) return;
    box.removeEventListener("pointermove", greetOnContact);
    if (event.type !== "pointermove") {
      box.removeEventListener("pointerdown", greetOnContact);
      box.removeEventListener("pointerup", greetOnContact);
    }
  }
  for (const type of ["pointermove", "pointerdown", "pointerup"])
    box.addEventListener(type, greetOnContact, { signal: events.signal });
  box.onpointerdown = (e) => {
    if (e.button !== 0 || e.isPrimary === false) return;
    box.setPointerCapture(e.pointerId);
    if (action === "clockOut") {
      if (performance.now() - since >= 1750) play("rise", 650);
      return;
    }
    // A tap that wakes Robo only wakes him, so the wave does not cut off his wake line
    if (action === "sleep") return wake();
    wake();
    if (!paused && !orb.visible && ["", "wake"].includes(action)) {
      press = { x: e.clientX, y: e.clientY, id: e.pointerId, start: idle };
    }
  };
  box.onpointercancel = reset;
  box.onlostpointercapture = (e) => {
    if (press?.id === e.pointerId) reset();
  };
  box.onpointerup = (e) => {
    if (press?.id !== e.pointerId) return;
    wake();
    if (action === "drag") play("spring", 730);
    else if (action === "hold" || idle - press.start >= 480) play("relax", 260);
    else {
      count++;
      due = idle + 290;
      if (count >= 3) {
        play("clockOut", Infinity);
        count = 0;
      }
    }
    press = null;
  };
  const move = (e) => {
    const rect = box.getBoundingClientRect(),
      w = rect.width;
    if (!w) return;
    const x = (e.clientX - rect.left) / w,
      y = (e.clientY - rect.top) / w;
    dx = Math.tanh((x - 0.5) / 0.21);
    dy = Math.tanh((y - 0.38) / 0.36);
    wake();
    if (orb.visible && box.hasPointerCapture(e.pointerId))
      drag += e.movementX * 0.012;
    if (paused || orb.visible) return;
    if (press && press.id === e.pointerId) {
      const a = e.clientX - press.x,
        b = e.clientY - press.y;
      // On touch a mostly vertical swipe is a page scroll, not a drag
      const scrolling = e.pointerType !== "mouse" && Math.abs(b) > Math.abs(a);
      if ((Math.hypot(a, b) > 7 && !scrolling) || action === "drag") {
        count = 0;
        X = 0.64 * Math.tanh((a * 8) / w);
        Y = -0.56 * Math.tanh((b * 8) / w);
        if (action !== "drag") play("drag", Infinity);
      }
    }
  };
  window.addEventListener("pointermove", move, { signal: events.signal });
  const smooth = (u) => {
    u = Math.max(0, Math.min(1, u));
    return u * u * (3 - 2 * u);
  };
  function react(n, p) {
    if (paused || p > 0.01) reset();
    else if (
      press &&
      n - press.start >= 480 &&
      action !== "drag" &&
      action !== "hold"
    ) {
      count = 0;
      play("hold", Infinity, n);
    } else if (count && !press && n >= due) {
      play(count === 1 ? "wave" : "spin", count === 1 ? 1460 : 1670, n);
      count = 0;
    } else if (!action && !press && !count) {
      if (n - idle >= 20000) play("sleep", Infinity, n);
    }
    const ms = n - since,
      u = ms / duration;
    if (ms >= duration) action = "";
    const weight = (name) =>
      action === name ? smooth(ms / 200) * smooth((duration - ms) / 265) : 0;
    const wave = weight("wave"),
      rest =
        (action === "clockOut" ? smooth(ms / 480) : 0) +
        (action === "rise" ? 1 - smooth(u) : 0),
      sleep = rest + weight("sleep") + (action === "wake" ? 1 - smooth(u) : 0);
    const fear = weight("hold") + (action === "relax" ? 1 - smooth(u) : 0);
    const pull =
      action === "drag"
        ? 1
        : action === "spring"
          ? Math.exp(-6 * u) * Math.cos(12 * u) * (1 - u)
          : 0;
    const dizzy = weight("spin") * smooth((ms - 800) / 200);
    // Clock out: slump, fall back, then settle
    let fall = 0;
    if (action === "clockOut") fall = smooth((ms - 800) / 720);
    // Pop up and settle before the next click
    if (action === "rise") fall = 1 - smooth(ms / 410);
    const pop =
      action === "rise" ? Math.sin(Math.PI * smooth((ms - 260) / 390)) : 0;
    const slump = rest * (1 - fall);
    const bounce =
      action === "clockOut" ? Math.sin(Math.PI * smooth((ms - 1520) / 230)) : 0;
    bot.rotation.set(-1.06 * fall, bot.rotation.y * (1 - rest), 0, "YXZ");
    bot.position.x = X * pull + fear * 0.023 * Math.sin(ms * 0.07);
    bot.position.y *= 1 - 0.85 * rest;
    bot.position.y +=
      0.32 * pop +
      0.15 * bounce -
      1.02 * fall -
      0.2 * slump +
      Y * pull +
      0.11 * wave -
      0.17 * sleep;
    if (action === "spin") bot.rotation.y += Math.PI * 2 * smooth(ms / 960);
    head.rotation.y *= 1 - sleep;
    head.rotation.x =
      head.rotation.x * (1 - sleep) + 0.22 * sleep + 0.32 * slump;
    head.rotation.z = 0.14 * dizzy * Math.sin(ms * 0.015);
    for (const { arm, s } of arms) {
      arm.rotation.z +=
        s * (-fear * 0.21 - 0.32 * slump + 0.12 * fall + 0.52 * pop);
      if (s === -1)
        arm.rotation.z -= wave * (1.67 + 0.34 * Math.sin(ms * 0.016));
    }
    eyes.forEach((eye, i) => {
      const sign = i ? 1 : -1;
      eye.scale.y =
        eye.scale.y * (1 - 0.92 * sleep + 0.31 * slump - 0.65 * wave);
      eye.scale.x = 1 + 0.65 * (sleep + wave);

      eye.position.y = 0.05 * dizzy * sign * Math.sin(ms * 0.021);
      const attr = eye.geometry.attributes.position;
      if (!eye.original) eye.original = attr.array.slice();
      if (wave || eye.bent) {
        for (let j = 0; j < attr.count; j++)
          attr.setY(
            j,
            eye.original[j * 3 + 1] +
              wave * (0.25 - 0.52 * (attr.getX(j) / 0.118) ** 2),
          );
        attr.needsUpdate = true;
        eye.bent = !!wave;
      }
    });
    nap.style.right = rest ? "25%" : "11%";
    nap.style.top = rest ? "25%" : "4%";
    nap.style.opacity = rest ? fall : sleep;
    nap.style.transform = "translateY(" + -6 * Math.sin(t * 2) + "px)";
    glow.style.marginLeft = (bot.position.x * 100) / 6 + "%";
    glow.style.top = 83 - (bot.position.y * 100) / 6 + "%";
    shadow.style.marginLeft = glow.style.marginLeft;
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!paused) t += Math.min(0.05, (now - last) / 1000);
    last = now;
    let clamp = (x) => Math.max(0, Math.min(1, x)),
      vh = innerHeight;
    const bar =
      parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--bar"),
      ) || 0;
    vh -= bar;
    // Finish the mobile switch before the next heading appears, but never start it before the user scrolls
    function sectionProgress(section) {
      if (innerWidth <= 760) {
        const headingTop =
          section.firstElementChild.getBoundingClientRect().top;
        const ramp = Math.min(vh * 0.12, headingTop + scrollY - innerHeight);
        if (ramp < 1) return clamp(scrollY / (vh * 0.12));
        return clamp((innerHeight - headingTop) / ramp + 1);
      }
      return clamp(1 - (section.getBoundingClientRect().top - bar) / vh);
    }
    const skillsProgress = sectionProgress(skills);
    const workProgress = sectionProgress(work);
    const p = paused
      ? Number(skillsProgress > 0.5 && workProgress < 0.5)
      : Math.sin((Math.PI / 2) * (skillsProgress - workProgress)) ** 2;
    bot.visible = p < 0.99;
    bot.scale.setScalar(1 - p);
    bot.rotation.y = dx * 0.13 + p * 4;
    const phase = t * 1.65,
      lift = Math.sin(phase);
    for (const { arm, s } of arms) {
      arm.rotation.z = s * (0.39 + 0.105 * Math.sin(phase - 0.75));
      arm.rotation.x = 0.065 * Math.cos(phase - 0.5);
    }
    shadow.style.opacity = (1 - p) ** 3 * (0.65 - 0.19 * lift);
    shadow.style.transform =
      "translateX(-50%) scale(" + (1 + 0.09 * lift) + ")";
    glow.style.opacity = (1 - p) ** 4 * (0.72 + 0.15 * Math.cos(phase));

    bot.position.y = 0.13 * lift;
    head.rotation.set(dy * 0.32, dx * 0.72, 0, "YXZ");
    eyes.forEach(
      (o) =>
        (o.scale.y = 1 - 0.94 * Math.pow(Math.max(0, Math.cos(t * 1.7)), 100)),
    );
    orb.scale.setScalar(p);
    orb.rotation.set(0.16, t * 0.19 + drag + p * 2, 0.15);
    orb.visible = p > 0.01;
    react(now, p);
    face?.update(now, !paused && p < 0.5);
    if (!paused && document.body.dataset.speaking && !action) {
      head.rotation.x += 0.035 * Math.sin(t * 12);
      glow.style.opacity = (1 - p) ** 4 * (0.76 + 0.23 * Math.sin(t * 14));
    }
    orb.updateMatrixWorld();
    for (let { pos, el } of labels) {
      let v = pos.clone().applyMatrix4(orb.matrixWorld);
      el.style.cssText =
        "left:" +
        (50 + (v.x * 100) / 6) +
        "%;top:" +
        (50 - (v.y * 100) / 6) +
        "%;opacity:" +
        clamp((p - 0.67) * 3.1) * (0.65 + v.z * 0.15) +
        ";z-index:" +
        Math.round(10 + v.z * 3);
    }
    render.render(world, cam);
  }
  raf = requestAnimationFrame(frame);
  // LED text strip on the visor that shows Robo's line while it speaks
  function faceScreen() {
    const glyphs = {
      A: "0e1111111f1111",
      B: "1e11111e11111e",
      C: "0e11101010110e",
      D: "1c12111111121c",
      E: "1f10101e10101f",
      F: "1f10101e101010",
      G: "0e11101711110f",
      H: "1111111f111111",
      I: "0e04040404040e",
      J: "0702020202120c",
      K: "11121418141211",
      L: "1010101010101f",
      M: "111b1515111111",
      N: "11111915131111",
      O: "0e11111111110e",
      P: "1e11111e101010",
      Q: "0e11111115120d",
      R: "1e11111e141211",
      S: "0f10100e01011e",
      T: "1f040404040404",
      U: "1111111111110e",
      V: "11111111110a04",
      W: "1111111515150a",
      X: "11110a040a1111",
      Y: "1111110a040404",
      Z: "1f01020408101f",
      "!": "04040404000004",
      "?": "0e110102040004",
      ".": "00000000000c0c",
      ",": "000000000c0408",
      "'": "0c040800000000",
      "-": "0000001f000000",
    };
    const span = 52,
      rows = 9,
      cell = 16,
      canvas = document.createElement("canvas"),
      ctx = canvas.getContext("2d"),
      map = new T.CanvasTexture(canvas);
    canvas.width = span * cell;
    canvas.height = rows * cell;
    map.colorSpace = T.SRGBColorSpace;
    const width = 2.5,
      geo = new T.PlaneGeometry(width, (width * rows) / span, 40, 6),
      a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const root = (v) => Math.sign(v) * Math.abs(v) ** (1 / 0.66),
        sx = root(a.getX(i) / 1.64),
        sy = root((a.getY(i) + 0.03) / 1.02);
      a.setZ(i, 0.65 + 0.8 * Math.max(0, 1 - sx * sx - sy * sy) ** 0.33);
    }
    const strip = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    );
    strip.renderOrder = 1;
    head.add(strip);
    let line = null,
      gag = null,
      talk = 0,
      voice = 0,
      drawn = "",
      last = 0;
    // Turn the text into 7-dot columns, trimming the gaps around punctuation
    function columns(text) {
      const out = [];
      for (const ch of text
        .toUpperCase()
        .replace(/[’‘]/g, "'")
        .replace(/…/g, "...")) {
        if (ch === " ") {
          out.push(0, 0, 0);
          continue;
        }
        const hex = glyphs[ch];
        if (!hex) continue;
        let cols = [0, 1, 2, 3, 4].map((c) =>
          [0, 1, 2, 3, 4, 5, 6].reduce(
            (bits, r) =>
              bits |
              (((parseInt(hex.slice(r * 2, r * 2 + 2), 16) >> (4 - c)) & 1) <<
                r),
            0,
          ),
        );
        if (!/[A-Z]/.test(ch)) cols = cols.filter(Boolean);
        out.push(...cols, 0);
      }
      return out;
    }
    // Draw every dot of the 7-row strip, lit where `lit(column, row)` says so
    function draw(lit) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let c = 0; c < span; c++) {
        for (let r = 0; r < 7; r++) {
          const x = (c + 0.5) * cell,
            y = (r + 1.5) * cell,
            on = lit(c, r);
          ctx.fillStyle = on ? "rgba(255,150,60,.3)" : "rgba(255,170,85,.09)";
          ctx.beginPath();
          ctx.arc(x, y, cell * (on ? 0.62 : 0.36), 0, 7);
          ctx.fill();
          if (!on) continue;
          ctx.fillStyle = "#ffaa55";
          ctx.beginPath();
          ctx.arc(x, y, cell * 0.4, 0, 7);
          ctx.fill();
        }
      }
      map.needsUpdate = true;
    }
    window.addEventListener(
      "robo-say",
      (e) => {
        const cols = columns(e.detail.text);
        line = {
          cols,
          ms: Math.max(600, e.detail.ms),
          start: performance.now(),
          end: 0,
          travel: Math.max(0, cols.length - span),
          pad: Math.floor(Math.max(0, span - cols.length) / 2),
        };
        drawn = "";
      },
      { signal: events.signal },
    );
    window.addEventListener(
      "robo-reaction",
      (e) => {
        if (e.detail === "spin") gag = { shown: 0 };
      },
      { signal: events.signal },
    );
    const reboot = columns("REBOOT..."),
      rebootPad = Math.floor((span - reboot.length) / 2);
    // Dizzy swirl centred on one eye's spot in the strip
    function swirl(c, r, cx, turn) {
      const dx = c - cx,
        dy = r - 3,
        d = Math.hypot(dx, dy);
      if (d > 3.6) return false;
      if (d < 0.6) return true;
      const s = d / 3 - (Math.atan2(dy, dx) + turn) / (2 * Math.PI);
      return s - Math.floor(s) < 0.45;
    }
    // After a spin: swirl eyes, then "REBOOT...", then a filling progress bar
    function drawGag(ms) {
      if (ms < 1100) {
        const turn = ms * 0.012;
        draw((c, r) => swirl(c, r, 14, turn) || swirl(c, r, 37, -turn));
      } else if (ms < 1800) {
        if (drawn !== "reboot")
          draw((c, r) => ((reboot[c - rebootPad] || 0) >> r) & 1);
        drawn = "reboot";
        return;
      } else {
        const fill = 4 + Math.round(44 * Math.min(1, (ms - 1800) / 800));
        draw((c, r) => {
          if (c < 3 || c > 48 || r < 1 || r > 5) return false;
          if (r === 1 || r === 5 || c === 3 || c === 48) return true;
          return r >= 2 && r <= 4 && c >= 5 && c < fill;
        });
      }
      drawn = "gag";
    }
    // Fade the strip in or out, scroll it, close the eyes and move the belly bars
    function update(now, active) {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (active) document.body.dataset.faceText = "";
      else delete document.body.dataset.faceText;
      const speaking = !!document.body.dataset.speaking;
      if (line && !speaking && !line.end) line.end = now + (gag ? 0 : 800);
      if (line && speaking) line.end = 0;
      const saying = !!line && (speaking || now < line.end);
      if (line && !saying) line = null;
      if (gag && !saying && !gag.shown) gag.shown = now;
      const gagMs = gag?.shown ? now - gag.shown : -1;
      if (gagMs > 2700) gag = null;
      const showing = active && (saying || (!!gag && gagMs >= 0));
      const ease = Math.min(1, dt * 9);
      talk += ((showing ? 1 : 0) - talk) * ease;
      voice += ((active && saying ? 1 : 0) - voice) * ease;
      if (!showing && talk < 0.01) talk = 0;
      strip.material.opacity = talk;
      strip.visible = talk > 0;
      if (strip.visible && saying) {
        const u = Math.min(1, (now - line.start) / line.ms),
          from = line.travel ? Math.floor(line.travel * u) : -line.pad,
          key = "text" + from;
        if (key !== drawn) {
          draw((c, r) => ((line.cols[from + c] || 0) >> r) & 1);
          drawn = key;
        }
      } else if (strip.visible && gag && gagMs >= 0) drawGag(gagMs);
      for (const eye of eyes) {
        eye.scale.y *= 1 - 0.97 * talk;
        eye.visible = talk < 0.9;
      }
      grill.forEach((bar, j) => {
        bar.scale.y =
          1 + voice * (0.55 + 0.55 * Math.sin(now * 0.023 + j * 2.1));
      });
    }
    return { update };
  }
  function renderer() {
    const c = document.createElement("canvas");
    if (
      c.getContext("webgl2", { alpha: true, antialias: true }) ||
      c.getContext("webgl", { alpha: true, antialias: true })
    )
      return new T.WebGLRenderer({ canvas: c, alpha: true, antialias: true });
    const ctx = c.getContext("2d"),
      v = new T.Vector3();
    return {
      domElement: c,
      setPixelRatio() {},
      setSize(w) {
        c.width = c.height = w * 1.5;
      },
      render() {
        world.updateMatrixWorld();
        const s = c.width / 6;
        ctx.setTransform(s, 0, 0, -s, 3 * s, 3 * s);
        ctx.clearRect(-3, -3, 6, 6);
        if (orb.visible) {
          ctx.strokeStyle = wire.color.getStyle();
          ctx.globalAlpha = 0.28;
          ctx.lineWidth = 0.008;
          orb.children
            .filter((o) => o.isLine)
            .forEach((o) => {
              let a = o.geometry.attributes.position;
              ctx.beginPath();
              for (let i = 0; i < a.count; i++) {
                v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
                ctx.lineTo(v.x, v.y);
              }
              ctx.closePath();
              ctx.stroke();
            });
          ctx.globalAlpha = 1;
        }
        if (!bot.visible) return;
        let parts = [];
        bot.traverse((o) => {
          if (o.isMesh) parts.push(o);
        });
        parts.sort(
          (a, b) => a.matrixWorld.elements[14] - b.matrixWorld.elements[14],
        );
        for (let o of parts) {
          const a = o.geometry.attributes.position,
            pts = [];
          for (let i = 0; i < a.count; i += 2) {
            v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
            pts.push([v.x, v.y]);
          }
          pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
          function hull(arr) {
            let h = [];
            for (let p of arr) {
              while (h.length > 1) {
                let b = h.at(-1),
                  a = h.at(-2);
                if (
                  (b[0] - a[0]) * (p[1] - a[1]) >
                  (b[1] - a[1]) * (p[0] - a[0])
                )
                  break;
                h.pop();
              }
              h.push(p);
            }
            return h;
          }
          const outline = hull(pts).concat(hull(pts.reverse()));
          const [x, y] = o.matrixWorld.elements.slice(12),
            r = Math.max(
              0.001,
              ...outline.map(([u, v]) => Math.hypot(u - x, v - y)),
            );
          let g = ctx.createRadialGradient(
            x - r * 0.43,
            y + r * 0.55,
            0,
            x,
            y,
            1.1 * r,
          );
          let m = o.material,
            colors =
              m === white
                ? ["#fff", "#edece7", "#96948f", "#fafafa"]
                : m === hot
                  ? ["#ffbd83", hot.color.getStyle(), "#a53209", "#fc8a51"]
                  : m === led
                    ? ["#fff2a3", "#ffb356", "#ff812d", "#ff943a"]
                    : m === glass
                      ? ["#464644", "#121211", "#050504", "#434440"]
                      : ["#787673", "#30302e", "#121210", "#565656"];
          colors.forEach((color, i) =>
            g.addColorStop([0, 0.55, 0.87, 1][i], color),
          );
          ctx.fillStyle = g;
          ctx.beginPath();
          outline.forEach(([u, v]) => ctx.lineTo(u, v));
          ctx.closePath();
          ctx.fill();
        }
      },
    };
  }

  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    events.abort();
    modeButton.onclick =
      motion.onclick =
      box.onpointerdown =
      box.onpointerup =
      box.onpointercancel =
      box.onlostpointercapture =
        null;
    world.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    delete document.body.dataset.faceText;
    render.dispose?.();
    box.replaceChildren();
  };
}
