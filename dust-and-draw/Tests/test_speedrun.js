const fs=require("fs"),vm=require("vm"),assert=require("assert"),path=require("path");
function game(config={}){
 const events={};let seconds=0,submissions=[],reads=0,creates=0,opts=null;
 const component=()=>{const st={anchors:{},offsets:{},containsScreenPoint:p=>p.y===.75};return {enabled:true,text:"",mainPass:{},st,getSceneObject:()=>({getComponent:()=>st})}};
 const script={};for(const n of ["background","enemy","guns","smoke","rail","target","marker","flash","tint","result","title","levelText","promptText","quoteText","timerText"])script[n]=component();
 const hud=component();script.getSceneObject=()=>({getComponent:()=>hud});script.enemy.mainPass.baseTex="upright";script.fallenTexture="fallen";script.wastedTexture="wasted";script.legendTexture="legend";script.fullScreenTap=true;script.createEvent=n=>({bind:f=>events[n]=f});
 let current=config.best;
 const fakeTop=[{score:10000,globalExactRank:1},{score:12000,globalExactRank:2},{score:14000,globalExactRank:3}];
 const board={getLeaderboardInfo:(o,ok,fail)=>{reads++;assert.equal(o.usersType,"GLOBAL");assert.equal(o.usersLimit,3);if(config.readFail)fail("offline");else ok(fakeTop,current);},submitScore:(ms,ok,fail)=>{submissions.push(ms);assert(Number.isInteger(ms));if(config.submitFail)fail("offline");else{current={score:ms,globalExactRank:123,globalRankPercentile:1};ok(current);}}};
 if(!config.noModule)script.leaderboardModule={getLeaderboard:(o,ok,fail)=>{creates++;opts=o;if(config.timeout)return;if(config.fail)fail("offline");else ok(board);}};
 const Leaderboard={CreateOptions:{create:()=>({})},RetrievalOptions:{create:()=>({})},UsersType:{Global:"GLOBAL"},OrderingType:{Ascending:"ASCENDING"}};
 const context={script,global:{touchSystem:{}},Leaderboard,vec4:function(x,y,z,w){return {x,y,z,w}},print:()=>{}};
 if(!config.fallbackClock)context.getTime=()=>seconds;
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../Scripts/DustAndDraw.js"),"utf8"),context);
 events.OnStartEvent();function step(n=1,dt=1/60){for(let i=0;i<n;i++){seconds+=dt;events.UpdateEvent({getDeltaTime:()=>dt});}}
 function tap(prompt=true){events.TouchStartEvent({getTouchPosition:()=>({x:.5,y:prompt?.75:.2})});}
 function center(c){return (c.st.anchors.left+c.st.anchors.right)/2;}
 function finish(){step(20);tap();const start=seconds;for(let i=1;i<=10;i++){step(20);let found=false;for(let j=0;j<1000;j++){if(Math.abs(center(script.marker)-center(script.target))<=(script.target.st.anchors.right-script.target.st.anchors.left)/2){found=true;break;}step();}assert(found);tap();if(i===10){const t=script.timerText.text;assert.equal(t,"TIME  "+(Math.round((seconds-start)*1000)/1000).toFixed(3)+"s");step(60);assert.equal(script.timerText.text,t);}step(i===10?80:65);assert(script.enemy.mainPass.baseTex==="fallen");step(20);tap();}step(20);return Math.round((parseFloat(script.timerText.text))*1000);}
 return {script,step,tap,center,finish,submissions,stats:()=>({reads,creates,opts})};
}
let g=game(),time=g.finish();assert(time>0);assert(g.script.result.st.anchors.top===.82);assert(g.script.timerText.st.anchors.top>g.script.levelText.st.anchors.top);assert(g.script.levelText.st.anchors.bottom>g.script.quoteText.st.anchors.top);assert(g.script.quoteText.st.anchors.bottom>g.script.promptText.st.anchors.top);assert(!g.script.guns.enabled&&!g.script.enemy.enabled);assert.equal(g.submissions.length,0);g.tap();assert.deepEqual(g.submissions,[time]);assert.equal(g.stats().opts.orderingType,"ASCENDING");assert.equal(g.stats().opts.name,"DustAndDrawCinematicV5");assert.equal(g.script.levelText.text,"#123  •  TOP 1%");assert(g.script.quoteText.text.includes("#1 10.000s"));assert(g.script.quoteText.text.includes("PERSONAL BEST"));g.step(20);g.tap();assert.equal(g.script.timerText.text,"TIME  0.000s");
g=game({best:{score:1000,globalExactRank:1,globalRankPercentile:.01}});g.finish();g.tap();assert.equal(g.submissions.length,0);assert(g.script.quoteText.text.includes("PERSONAL BEST 1.000s"));
g=game();g.finish();g.tap(false);assert.equal(g.stats().creates,0);assert.equal(g.script.promptText.text,"TAP TO SHOOT");
for(const problem of ["fail","readFail","submitFail","timeout"]){g=game({[problem]:true});g.finish();g.tap();if(problem==="timeout")g.step(660);assert(g.script.quoteText.text.includes("Rank unavailable"));assert(!g.script.levelText.text.includes("TOP"));}
g=game({noModule:true});g.finish();g.tap();assert.equal(g.script.promptText.text,"TAP TO SHOOT");
g=game({fallbackClock:true});g.finish();g.tap();assert.equal(g.submissions.length,1);
g=game();g.step(20);g.tap();g.step(20);while(Math.abs(g.center(g.script.marker)-g.center(g.script.target))<.4)g.step();g.tap();const failed=g.script.timerText.text;g.step(90);assert.equal(g.script.timerText.text,failed);assert.equal(g.submissions.length,0);assert(g.script.result.mainPass.baseTex==="wasted");
g=game();g.step(20);g.tap();g.step(1,1.2);assert.equal(g.script.timerText.text,"TIME  1.200s");
console.log("PASS: stopwatch, final-hit stop, full inter-round time, failed-run stop, real rank callback, explicit opt-in, ascending milliseconds, best protection, offline/timeout, local fallback.");
