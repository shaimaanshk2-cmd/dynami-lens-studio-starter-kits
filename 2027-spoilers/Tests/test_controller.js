/* Node mock of the exact Lens Studio script; no camera tracking is needed. */
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const code = fs.readFileSync(path.join(__dirname,"../Scripts/Spoilers2027.js"),"utf8");
const source = JSON.parse(fs.readFileSync(path.join(__dirname,"../Scripts/predictions_source.json"),"utf8"));
const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
assert.strictEqual(new Set(Object.values(source).flat()).size,100);
assert(!code.includes("MouthOpenedEvent"));
function setup(options={}) {
 const events={}, logs=[];
 const txt=()=>({text:"",textFill:{color:null}});
 const script={monthText:txt(),predictionText:txt(),instructionText:txt(),progressText:txt(),statusText:txt(),spinSeconds:1.3,enableFullScreenTap:true,createEvent(name){return{bind(fn){events[name]=fn}}},...options};
 const touchSystem={touchBlocking:false};
 vm.runInNewContext(code,{script,global:{touchSystem},vec4:function(...args){this.values=args},print:x=>logs.push(x)});
 function emit(name,data){if(events[name])events[name](data)}
 function tick(n){for(let i=0;i<n;i++)emit("UpdateEvent",{getDeltaTime:()=>1/60})}
 emit("OnStartEvent");
 return{script,emit,tick,touchSystem,logs,events};
}
function play(g) {
 const {script:s,emit,tick,touchSystem}=g;
 const final=[];
 for(let i=0;i<12;i++){
  emit("TapEvent");
  assert.strictEqual(s.monthText.text,months[i]);
  assert.strictEqual(s.statusText.text,"Shuffling...");
  assert.strictEqual(s.instructionText.text,"Wait for it...");
  assert.strictEqual(touchSystem.touchBlocking,false);
  tick(20); emit("TapEvent"); tick(20); emit("TapEvent");
  assert.strictEqual(s.monthText.text,months[i]);
  tick(50);
  const kind=s.statusText.text.toLowerCase(), value=s.predictionText.text;
  assert(source[kind].some(v=>v===value));
  final.push([kind,value]);
  assert.strictEqual(s.progressText.text,"●".repeat(i+1)+"○".repeat(11-i)+"   "+(i+1)+"/12");
  assert.strictEqual(s.instructionText.text,i===11?"Tap to replay":"Tap for "+months[i+1]);
  // Wait 60 simulated seconds: result never advances or changes without a tap.
  tick(3600); assert.strictEqual(s.monthText.text,months[i]);
  assert.strictEqual(s.predictionText.text,value);
  assert.strictEqual(touchSystem.touchBlocking,true);
 }
 assert.strictEqual(new Set(final.map(x=>x[1])).size,12);
 for(const kind of Object.keys(source))assert.strictEqual(final.filter(x=>x[0]===kind).length,3);
 return JSON.stringify(final);
}
const g=setup();
assert(g.events.TapEvent); assert(!g.events.MouthOpenedEvent);
assert.strictEqual(g.script.instructionText.text,"Tap to start");
g.tick(600); assert.strictEqual(g.script.monthText.text,"Your 2027");
const first=play(g), second=play(g);assert.notStrictEqual(first,second);
for(let i=0;i<100;i++)play(g);
g.emit("OnDisableEvent");assert.strictEqual(g.touchSystem.touchBlocking,false);
g.emit("OnEnableEvent");assert.strictEqual(g.touchSystem.touchBlocking,true);
g.emit("OnDestroyEvent");assert.strictEqual(g.touchSystem.touchBlocking,false);
const missing=setup({monthText:null});assert(missing.logs[0].includes("Assign all five"));
console.log("PASS: 102 complete simulated 12-month games (1,224 locked monthly results), every month held for 60 simulated seconds, tap-only start/advance/replay, ignored mid-spin taps, four balanced categories, no duplicate final outcomes, valid 100-prediction pool and touch cleanup.");
