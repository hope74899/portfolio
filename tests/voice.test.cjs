const ts = require(process.cwd() + "/node_modules/typescript"),
  fs = require("fs"),
  assert = require("assert");
let src = fs.readFileSync("app/RoboVoice.tsx", "utf8");
let js = ts.transpile(src, {
  jsx: ts.JsxEmit.React,
  module: ts.ModuleKind.CommonJS,
  target: ts.ScriptTarget.ES2022,
});
// Simulate browser audio and advance time without real delays
function mount(error, muted = false, session = new Map()) {
  const handlers = {},
    refs = [],
    state = [],
    calls = [],
    said = [],
    timers = new Map();
  let now = 0,
    cleanup;
  function advance(ms) {
    now += ms;
    for (const [callback, due] of timers)
      if (due <= now) {
        timers.delete(callback);
        callback();
      }
  }
  const events = {
    addEventListener(name, fn) {
      handlers[name] = fn;
    },
    removeEventListener(name) {
      delete handlers[name];
    },
  };
  const document = { ...events, body: { dataset: {} } };
  const window = {
    ...events,
    dispatchEvent(e) {
      said.push(e);
    },
    setTimeout(fn, delay) {
      timers.set(fn, now + delay);
      return fn;
    },
    speechSynthesis: {
      speak(u) {
        u.onstart();
      },
      cancel() {},
    },
  };
  const audio = {
    pause() {},
    play() {
      calls.push(this.src);
      return error ? Promise.reject({ name: error }) : Promise.resolve();
    },
  };
  const react = {
    useEffect(fn) {
      cleanup = fn();
    },
    useState(initial) {
      const i = state.push(initial) - 1;
      return [initial, (value) => (state[i] = value)];
    },
    useRef(value) {
      const ref = { current: value ?? audio };
      refs.push(ref);
      return ref;
    },
  };
  const run = new Function(
    "exports",
    "require",
    "React",
    "window",
    "document",
    "sessionStorage",
    "localStorage",
    "SpeechSynthesisUtterance",
    "clearTimeout",
    js + ";exports.default()",
  );
  run(
    {},
    () => react,
    { createElement() {} },
    window,
    document,
    {
      getItem: (key) => session.get(key),
      setItem: (key, value) => session.set(key, value),
    },
    { roboMuted: muted ? "1" : "0" },
    class {},
    (fn) => timers.delete(fn),
  );
  return {
    handlers,
    advance,
    calls,
    said,
    state,
    document,
    audio,
    cleanup,
    intro: refs[1].current,
    mute: refs[2].current,
  };
}
async function test() {
  const enter = (v) => v.handlers["robo-enter"]({ preventDefault() {} });
  const session = new Map();
  {
    const v = mount(null, false, session);
    v.advance(12000);
    v.handlers["robo-reaction"]({ detail: "wave" });
    assert.equal(v.calls.length, 0);
    enter(v);
    v.handlers["robo-reaction"]({ detail: "pat" });
    await new Promise(setImmediate);
    v.audio.onended();
    enter(v);
    v.mute();
    v.mute();
    enter(v);
    assert.deepEqual(v.calls, ["/robo/intro.mp3?v=3"]);
    v.intro();
    assert.equal(v.calls.length, 2);
    await new Promise(setImmediate);
    v.audio.onended();
    for (const detail of ["wave", "spin", "hold", "spring", "wake"]) {
      v.handlers["robo-reaction"]({ detail });
      assert.equal(v.calls.at(-1), "/robo/" + detail + ".mp3?v=3");
    }
    v.cleanup();
    assert.equal(Object.keys(v.handlers).length, 0);
  }
  const reload = mount(null, false, session);
  assert.equal(reload.calls.length, 0);
  enter(reload);
  enter(reload);
  await new Promise(setImmediate);
  reload.audio.onended();
  enter(reload);
  reload.handlers["robo-reaction"]({ detail: "pat" });
  assert.equal(reload.calls.length, 1);
  reload.intro();
  assert.equal(reload.calls.length, 2);
  const silent = mount(null, true);
  enter(silent);
  silent.mute();
  assert.equal(silent.calls.length, 0);
  enter(silent);
  assert.equal(silent.calls.length, 1);
  silent.document.hidden = true;
  silent.handlers.visibilitychange();
  assert.equal(silent.state[1], "");
  const rest = mount();
  rest.handlers["robo-reaction"]({ detail: "clockOut" });
  assert.equal(rest.state[1], "");
  rest.handlers["robo-reaction"]({ detail: "rise" });
  await new Promise(setImmediate);
  assert.equal(rest.calls[0], "/robo/rise.mp3?v=3");
  assert.equal(rest.state[1], "rise");
  const face = rest.said.at(-1);
  assert.equal(face.type, "robo-say");
  assert.equal(face.detail.text, "Woo! Fully charged. Let’s go!");
  assert(face.detail.ms > 0);
  rest.mute();
  rest.handlers["robo-reaction"]({ detail: "rise" });
  assert.equal(rest.state[1], "");
  assert.equal(rest.calls.length, 1);
  rest.cleanup();
  const manual = mount();
  manual.intro();
  await new Promise(setImmediate);
  manual.audio.onended();
  enter(manual);
  assert.equal(manual.calls.length, 1);
  for (const error of [null, "NotAllowedError", "NotSupportedError"]) {
    const v = mount(error);
    v.intro();
    await new Promise(setImmediate);
    if (error === "NotAllowedError") {
      assert.match(v.state[2], /Tap/);
      v.handlers["robo-reaction"]({ detail: "wave" });
      assert.equal(v.calls.length, 1);
      enter(v);
      assert.equal(v.calls.length, 2);
    } else assert.equal(v.state[1], "intro");
    v.cleanup();
  }
  console.log("Voice checks passed");
}
test();
