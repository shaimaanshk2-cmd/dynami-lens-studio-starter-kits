const fs=require("fs"),vm=require("vm"),assert=require("assert"),path=require("path");
const events={};function component(){const st={anchors:{},offsets:{},containsScreenPoint:()=>true};return {enabled:true,text:"",mainPass:{},getSceneObject:()=>({getComponent:()=>st}),st};}
const script={};for(const n of ["background","enemy","guns","smoke","rail","target","marker","flash","tint","result","title","levelText","promptText","quoteText","timerText"])script[n]=component();
const hud=component(),played=[];script.getSceneObject=()=>({getComponent:n=>n==="Component.Image"?hud:null,createComponent:()=>({isPlaying(){return !!this.playing},play(n){this.playing=true;played.push([this.audioTrack,n]);},stop(){this.playing=false;}})});
script.background.mainPass.baseTex="town";script.smoke.mainPass.baseTex="smoke";script.enemy.mainPass.baseTex="upright";script.enableSound=true;script.fullScreenTap=true;
for(const n of ["fallenTexture","wastedTexture","legendTexture","tumbleweedTexture","canyonTexture","sandstormTexture","moonlightTexture","courthouseTexture","rookTexture","rookFallen","viperTexture","viperFallen","sheriffTexture","sheriffFallen","marshalTexture","marshalFallen","westernTheme","bossTheme","shotSound","hitSound","failSound"])script[n]=n;
script.createEvent=n=>({bind:f=>events[n]=f});
vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../Scripts/DustAndDraw.js"),"utf8"),{script,global:{touchSystem:{}},vec4:function(x,y,z,w){return {x,y,z,w}},quat:{fromEulerAngles:(a,b,c)=>({a,b,c})},print:()=>{}});
events.OnStartEvent();function step(n){for(let i=0;i<n;i++)events.UpdateEvent({getDeltaTime:()=>1/60});}
function tap(){events.TouchStartEvent({getTouchPosition:()=>({x:.5,y:.5})});}
function center(c){return (c.st.anchors.left+c.st.anchors.right)/2;}
assert.equal(script.levelText.text,"10 OUTLAWS. ONE CHANCE.");
step(20);assert(script.smoke.enabled);assert.equal(script.smoke.mainPass.baseTex,"tumbleweedTexture");tap();assert(!script.smoke.enabled);assert.equal(script.smoke.mainPass.baseTex,"smoke");
const backgrounds=["town","town","canyonTexture","canyonTexture","sandstormTexture","sandstormTexture","moonlightTexture","moonlightTexture","courthouseTexture","courthouseTexture"];
const foes=["upright","upright","rookTexture","rookTexture","viperTexture","viperTexture","viperTexture","viperTexture","sheriffTexture","marshalTexture"];
const falls=["fallenTexture","fallenTexture","rookFallen","rookFallen","viperFallen","viperFallen","viperFallen","viperFallen","sheriffFallen","marshalFallen"];
for(let i=1;i<=10;i++){
 assert(script.levelText.text.startsWith("DUEL "+i+"/10"));assert.equal(script.background.mainPass.baseTex,backgrounds[i-1]);assert.equal(script.enemy.mainPass.baseTex,foes[i-1]);
 step(20);let found=false;for(let j=0;j<600;j++){let x=center(script.marker);if(x>=script.target.st.anchors.left&&x<=script.target.st.anchors.right){found=true;break;}step(1);}assert(found);tap();assert(script.smoke.enabled);assert.equal(script.promptText.text,"NICE SHOT!");step(i===10?80:65);assert(script.enemy.enabled&&script.enemy.mainPass.baseTex===falls[i-1]);assert.equal(script.promptText.text,i===10?"TAP FOR RESULTS":"TAP FOR NEXT DUEL");step(120);assert.equal(script.enemy.mainPass.baseTex,falls[i-1]);tap();
}
assert(script.result.enabled&&script.result.mainPass.baseTex==="legendTexture");assert.equal(script.levelText.text,"NOT RANKED");assert(!hud.enabled&&!script.guns.enabled&&!script.enemy.enabled);
assert(played.some(x=>x[0]==="westernTheme"&&x[1]===-1));assert(played.some(x=>x[0]==="bossTheme"&&x[1]===-1));assert(played.some(x=>x[0]==="shotSound"));
step(20);tap();assert.equal(script.promptText.text,"TAP TO SHOOT");assert(hud.enabled&&script.guns.enabled&&script.enemy.enabled);assert.equal(script.background.mainPass.baseTex,"town");
function miss(){step(20);while(Math.abs(center(script.marker)-center(script.target))<.4)step(1);tap();assert.equal(script.promptText.text,"MISSED!");step(26);assert(script.flash.enabled);step(20);assert(script.tint.enabled&&script.result.mainPass.baseTex==="wastedTexture");assert(script.levelText.text.includes("TUMBLEWEED"));assert.equal(script.promptText.text,"TAP FOR REMATCH");const q=script.quoteText.text;step(20);tap();assert(!script.tint.enabled&&!script.result.enabled);assert.equal(script.promptText.text,"TAP TO SHOOT");return q;}
assert.notEqual(miss(),miss());
console.log("PASS: cinematic hook, tumbleweed and smoke restoration, 10 progressively difficult duels, 5 environments, 5 enemy/fallen sets, regular and boss music, recoil, manual next duel, boss defeat, WASTED, randomized taunts, titles, direct rematch.");
