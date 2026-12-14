const T = require("three"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
let clock = 1000;
const el = () => ({
  style: {},
  firstElementChild: { getBoundingClientRect: () => ({ top: 1500 }) },
  setAttribute() {},
  append() {},
  insertBefore() {},
  addEventListener() {},
  removeEventListener() {},
  getBoundingClientRect: () => ({
    width: 600,
    height: 600,
    left: 0,
    top: 1200,
  }),
  setPointerCapture() {},
  contains: () => true,
  replaceChildren() {},
});
for (const innerWidth of [320, 390, 760, 1440]) {
  const performance = { now: () => clock },
    window = el(),
    localStorage = {},
    document = {
      getElementById: el,
      body: { dataset: {} },
      querySelector: el,
      createElement: el,
      documentElement: el(),
    },
    ResizeObserver = class {
      observe() {}
      disconnect() {}
    },
    matchMedia = () => ({}),
    getComputedStyle = () => ({
      getPropertyValue: (k) =>
        k === "--bar" ? (innerWidth <= 760 ? "98" : "76") : "#ff6600",
    }),
    innerHeight = innerWidth === 320 ? 568 : 900,
    requestAnimationFrame = () => {},
    cancelAnimationFrame = () => {};
  let scrollY = 0;
  const source = fs.readFileSync("app/scene.js", "utf8");
  const spoken = new Set();
  window.dispatchEvent = (e) => {
    spoken.add(e.type === "robo-enter" ? e.type : e.detail);
    return false;
  };
  eval(
    source.slice(
      source.indexOf("const tags"),
      source.indexOf("function renderer()"),
    ) +
      `function renderer(){return {domElement:el(),render(){}}}
modeButton.onclick();assert.equal(document.body.dataset.kit,'Graphite');modeButton.onclick();assert.equal(document.body.dataset.kit,'Ivory')
function tick(dt){clock+=dt;frame(clock);assert(Number.isFinite(bot.position.x+bot.position.y+head.rotation.z))}
function check(a){assert.equal(action,a);tick(235);if(a==="wave"){assert(arms[0].arm.rotation.z < -1.5);assert(arms[1].arm.rotation.z < .6)}console.log(a,bot.position.y);tick(2000)}
const e={button:0,pointerId:1,clientX:300,clientY:1350}
tick(1)
if(innerWidth<=760){
 skills.firstElementChild.getBoundingClientRect=()=>({top:innerHeight+60})
 tick(20);assert(bot.visible&&!orb.visible)
 skills.firstElementChild.getBoundingClientRect=()=>({top:1500})
}
const mouse={...e,isPrimary:true,pointerType:"mouse",type:"pointermove"},finger={...e,isPrimary:true,pointerType:"touch"}
greetOnContact({...mouse,clientX:1,clientY:1201})
assert(!spoken.has("robo-enter"))
greetOnContact({...finger,type:"pointerdown"})
assert(!spoken.has("robo-enter"))
greetOnContact({...finger,type:"pointerup"})
assert(spoken.has("robo-enter"))
spoken.delete("robo-enter")
greetOnContact(mouse)
assert(spoken.has("robo-enter"))
for(let k=1;k<=3;k++){
 for(let j=0;j<k;j++){box.onpointerdown(e);tick(50);box.onpointerup(e);tick(75)}
 tick(300)
 if(k<3) check(k===1?'wave':'spin')
 else {
   assert.equal(action,'clockOut')
   tick(200)
   assert(head.rotation.x > .5 && eyes[0].scale.y < .45)
   assert(bot.rotation.x === 0)
   tick(600)
   assert(bot.rotation.x < 0 && bot.rotation.x > -1)
   assert.equal(bot.rotation.z,0)
   tick(800)
   assert(bot.rotation.x < -1 && bot.position.y < -1)
   assert.equal(bot.rotation.z,0)
   assert(bot.rotation.y === 0)
   assert(eyes[0].scale.y < .1)
   move(e);tick(21000);assert.equal(action,'clockOut')
   box.onpointerdown(e);box.onpointerup(e);tick(450);assert.equal(action,"rise");assert(bot.position.y > 0);assert(spoken.has("rise"));tick(250)
   assert.equal(action,'');assert.equal(bot.rotation.z,0)
 }
}
move(e);tick(610);assert(!spoken.has('pat'))
box.onpointerdown(e);tick(510);check('hold');box.onpointerup(e);tick(400)
box.onpointerdown(e);move({...e,pointerType:'touch',clientY:1450});tick(20);assert.notEqual(action,'drag');box.onpointercancel(e);tick(600)
box.onpointerdown(e);move({...e,clientX:355});tick(600);assert.equal(action,'drag');box.onpointerup(e);check('spring')
move({...e,clientX:20});tick(40);move(e);assert.equal(action,'');assert(!spoken.has('startle'))
tick(21000);check('sleep');move(e);check('wake')
tick(21000);check('sleep');box.onpointerdown(e);box.onpointerup(e);assert.equal(count,0);check('wake')
for(const name of ["wave","spin","hold","drag","wake","rise"])assert(spoken.has(name) && fs.existsSync("public/robo/"+name+".mp3"))
tick(600);assert.equal(action,'');assert.equal(bot.position.x,0)

scrollY=1000
const offset=innerWidth<=760?98:76
if(innerWidth<=760){
 for(const top of [innerHeight,innerHeight*.75,innerHeight*.5,offset]){
   skills.firstElementChild.getBoundingClientRect=()=>({top})
   tick(20);assert(orb.visible&&!bot.visible)
 }
 work.firstElementChild.getBoundingClientRect=()=>({top:innerHeight})
 tick(20);assert(bot.visible&&!orb.visible)
 work.firstElementChild.getBoundingClientRect=()=>({top:1500})
}
skills.getBoundingClientRect=()=>({top:offset})
tick(20);assert(orb.visible&&!bot.visible)
work.firstElementChild.getBoundingClientRect=()=>({top:offset})
work.getBoundingClientRect=()=>({top:offset})
tick(20);assert(bot.visible&&!orb.visible)
`,
  );
}
