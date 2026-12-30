const assert=require('assert'),fs=require('fs'),vm=require('vm'),path=require('path');
const scriptCode=fs.readFileSync(path.join(__dirname,'../Scripts/MidnightFiles.js'),'utf8');
const cases=JSON.parse(fs.readFileSync(path.join(__dirname,'../cases.json'),'utf8'));
function boot(mode){
  const events={},sounds=[],box={mainPass:{}}, audio={isPlaying:()=>false,play(){sounds.push(this.audioTrack)},stop(){},destroy(){}};
  const obj={getComponent:t=>t==="Component.Image"?box:null,createComponent:()=>audio};
  function txt(n){return {text:"",enabled:true,getSceneObject:()=>({getComponent:()=>({containsScreenPoint:p=>p.x===n})})};}
  let pending;
  const script={stageText:txt(),clueText:txt(),questionText:txt(),answerA:txt(0),answerB:txt(1),answerC:txt(2),choicePanel:"choices",singlePanel:"single",openSound:"open",clueSound:"clue",correctSound:"correct",wrongSound:"wrong",enableSound:true,soundVolume:.62,getSceneObject:()=>obj,createEvent(n){return {bind(f){events[n]=f;}}}};
  let global={touchSystem:{},userContextSystem:{getAllFriends(cb){pending=cb;if(mode==="friends")cb([{displayName:"Maya"},{"displayName":"Ari"},{"displayName":"Rene"},{"displayName":"Maya"},{displayName:""}]);if(mode==="few")cb([{displayName:"Ari"}]);}}};
  if(mode==="none")delete global.userContextSystem;
  vm.runInNewContext(scriptCode,{script,global,Math,print:()=>{}});
  events.OnStartEvent();
  function tick(dt=.25){events.UpdateEvent({getDeltaTime:()=>dt});}
  function tap(i){tick();events.TouchStartEvent({getTouchPosition:()=>({x:i})});}
  return {script,global,box,sounds,tick,tap,resolve:a=>pending(a)};
}
function currentCase(g){return cases.find(c=>g.script.stageText.text.includes(c.title.toUpperCase()));}
function selectRole(g,role){let i=[g.script.answerA,g.script.answerB,g.script.answerC].findIndex(t=>t.text.startsWith(role));assert(i>=0);g.tap(i);}
let g=boot("friends"),seen=new Set();
for(let i=0;i<10;i++){
  g.tap(0);let c=currentCase(g);assert(c);assert(g.script.stageText.text.includes("FRIENDS CAST"));seen.add(c.title);
  assert(/Maya|Ari|Rene/.test(g.script.questionText.text));g.tap(0);
  for(let j=0;j<3;j++){assert(g.script.answerA.text.includes("Played by"));selectRole(g,c.roles[c.questions[j].answer]);assert(g.script.questionText.text.includes("CORRECT"));g.tap(0);}
  assert(g.script.questionText.text.includes("FICTIONAL"));selectRole(g,c.roles[c.killer]);assert(g.script.stageText.text.includes("500/500"));assert.equal(g.script.questionText.text,"CASE CLOSED");assert(!/Maya|Ari|Rene/.test(g.script.clueText.text));g.tap(0);
}
assert.equal(seen.size,10);
for(const m of ["few","none","pending"]){
 g=boot(m);g.tap(0);
 if(m==="pending"){g.tick(4);g.resolve([{displayName:"X"},{displayName:"Y"},{displayName:"Z"}]);}
 assert(g.script.stageText.text.includes("FICTIONAL CAST"));
}
g=boot("none");g.tap(1);let c=currentCase(g);g.tap(0);selectRole(g,c.roles[(c.questions[0].answer+1)%3]);assert.equal(g.script.questionText.text,"NOT QUITE");
assert(g.sounds.includes("wrong"));console.log("PASS: 10 unique cases, 30 clue answers, 10 accusations, scores, friend casting, fallback, late callback ignored, wrong answer and audio triggers.");
