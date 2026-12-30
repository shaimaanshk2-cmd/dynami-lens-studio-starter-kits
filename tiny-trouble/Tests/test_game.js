// Node.js test harness: simulates documented Lens Studio events and components,
// not the Snapchat runtime. Run node Tests/test_game.js from the kit.
const vm=require("vm"), fs=require("fs"), assert=require("assert"), path=require("path");
const source=fs.readFileSync(path.join(__dirname,"../Scripts/TinyTrouble.js"),"utf8");
function boot(){
 const events={}, tracked={cb:null}, vec=(x,y)=>({x,y});
 const tr={scale:{x:1,y:1,z:1}, anchors:{getSize:()=>vec(.7,.4),setCenter(p){this.center=p}},screenPointToParentPoint:p=>vec(p.x*2-1,1-p.y*2),containsScreenPoint:p=>p.x>.4&&p.x<.6};
 const head={faceIndex:0,onLandmarksUpdate:{add(f){tracked.cb=f;return 1},remove(){}},getTransform:()=>({up:{x:roll}})};
 let roll=0, visible=true;
 const zipp={enabled:true,mainPass:{},getSceneObject:()=>({getComponent:()=>tr})};
 const text=()=>({text:""});
 const script={headBinding:head,zippImage:zipp,statsText:text(),promptText:text(),hintText:text(),idleTexture:"idle",thiefTexture:"thief",happyTexture:"happy",panicTexture:"panic",heightOffset:.48,roundSeconds:3.2,enableFullScreenTap:true,catchAnywhere:false,createEvent(n){return {bind(f){events[n]=f}}}};
 const math=Object.create(Math);math.random=()=>.999999;
 const global={touchSystem:{enableTouchBlockingException(){}}};
 vm.runInNewContext(source,{script,global,Math:math,print:()=>{},vec2:function(x,y){this.x=x;this.y=y},vec3:function(x,y,z){this.x=x;this.y=y;this.z=z},isFinite});
 events.OnStartEvent();
 function advance(s){for(let t=0;t<s;t+=.02){if(visible){let pts=[];pts[30]=vec(.5,.55);tracked.cb(pts)}events.UpdateEvent({getDeltaTime:()=>.02});}}
 function tap(x=.5){events.TouchStartEvent({getTouchPosition:()=>vec(x,.3)})}
 advance(.04);
 return {script,events,zipp,advance,tap,setRoll:r=>roll=r,setVisible:v=>visible=v,global};
}
let g=boot();
assert.equal(g.script.promptText.text,"MEET ZIPP!");
assert(g.global.touchSystem.touchBlocking);
g.tap(); assert.equal(g.zipp.mainPass.baseTex,"thief");
g.tap(.2); assert.equal(g.script.promptText.text,"STOP THE THIEF!");
g.tap(); assert.equal(g.script.promptText.text,"NICE SAVE! +100");
g.advance(.7); assert.equal(g.script.promptText.text,"DON'T LET HIM WIN!");
g.events.SmileStartedEvent();g.advance(.7);assert.equal(g.script.promptText.text,"HE'S ESCAPING!");
g.setRoll(.3);g.advance(.04);assert.equal(g.script.promptText.text,"NICE SAVE! +100");
g.advance(.7);assert.equal(g.script.promptText.text,"HE'S NAPPING!");
g.advance(1.1);assert.equal(g.script.promptText.text,"NICE SAVE! +100");
g.advance(.7);assert.equal(g.script.promptText.text,"ZIPPOCALYPSE!");
g.tap();g.tap();g.tap();g.advance(.7);assert.equal(g.script.promptText.text,"PERFECT PARENT");assert(g.script.hintText.text.includes("500/500"));
g.advance(.8);g.tap();assert.equal(g.script.promptText.text,"STOP THE THIEF!");
g.advance(3.95);assert(g.script.statsText.text.includes("2/3"));g.advance(3.95);g.advance(3.95);assert.equal(g.script.promptText.text,"ZIPP OWNS YOU");
g=boot();g.tap();g.setVisible(false);g.events.FaceLostEvent();g.advance(5);assert.equal(g.zipp.enabled,false);assert.equal(g.script.promptText.text,"STOP THE THIEF!");g.setVisible(true);g.advance(.1);g.tap();assert.equal(g.script.promptText.text,"NICE SAVE! +100");
console.log("PASS: startup, full-screen touch, hit/miss, smile, tilt, stillness, triple-tap, 500-point ending, restart, timeout, life loss, face-loss pause/resume.");
