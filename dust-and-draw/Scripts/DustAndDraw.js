// DUST & DRAW — original fictional Western arcade duel.
// Attach to HUD Screen Image; all inputs are siblings in Full Frame Region.
// @input Component.Image background
// @input Component.Image enemy
// @input Component.Image guns
// @input Component.Image smoke
// @input Component.Image rail
// @input Component.Image target
// @input Component.Image marker
// @input Component.Image flash
// @input Component.Image tint
// @input Component.Image result
// @input Component.Image title
// @input Component.Text levelText
// @input Component.Text promptText
// @input Component.Text quoteText
// @input Component.Text timerText
// @input Asset.LeaderboardModule leaderboardModule
// @input Asset.Texture fallenTexture
// @input Asset.Texture wastedTexture
// @input Asset.Texture legendTexture
// @input Asset.Texture tumbleweedTexture
// @input Asset.Texture canyonTexture
// @input Asset.Texture sandstormTexture
// @input Asset.Texture moonlightTexture
// @input Asset.Texture courthouseTexture
// @input Asset.Texture rookTexture
// @input Asset.Texture rookFallen
// @input Asset.Texture viperTexture
// @input Asset.Texture viperFallen
// @input Asset.Texture sheriffTexture
// @input Asset.Texture sheriffFallen
// @input Asset.Texture marshalTexture
// @input Asset.Texture marshalFallen
// @input Asset.AudioTrackAsset westernTheme
// @input Asset.AudioTrackAsset bossTheme
// @input Asset.AudioTrackAsset shotSound
// @input Asset.AudioTrackAsset hitSound
// @input Asset.AudioTrackAsset failSound
// @input bool enableSound = true
// @input bool fullScreenTap = true
(function(){
 var state="menu",level=1,completed=0,clock=0,age=0,delay=0,ready=false;
 // Stopwatch is independent of animation frame clamping.
 var elapsed=0,runStart=0,timing=false,finalMs=0,requestId=0,rankWait=0;
 var x=0,y=0,ex=0,ey=0,width=0,height=0,tolerance=.145;
 var smokeAge=99,smokeX=0,smokeY=0,flashAge=99,side=1,audio=null,music=null,musicTrack=null,hud=null;
 var names=["Dusty Cole","Cactus Jackal","Red Rook","Silas Flint","Sand Viper","Hollow Boone","Copper Hawk","Night Rider","Sheriff Mercer","Midnight Marshal"];
 var quotes=["Too slow, tumbleweed.","Should've stayed at the saloon.","This town eats rookies for breakfast.","Even the crows saw that miss.","Nice hat. Shame about your timing.","The desert doesn't give second chances.","My shadow draws faster than you.","Better luck at the next sunrise.","You blinked. I didn't.","That's how legends meet the dust."];
 var extraQuotes=["My grandma draws faster than you.","Go home, cowboy. Your milk's getting cold.","Even my horse saw that coming.","You aiming at the moon, partner?","Nice hat. Did it come with aiming lessons?","That was a mighty expensive warning shot.","The tumbleweed got here first.","You got beaten by a man in fancy boots.","Should've stuck to chicken farming.","I'll name my next horse after your aim.","Well butter my biscuits, that was slow.","The saloon piano has better timing.","You blinked twice. I only needed once.","That bullet just filed for a holiday.","Next time, bring your glasses."];
 var lastQuote=-1,menuClock=0,baseBackground=null,smokeBase=null,uprightTexture=null,activeFallen=null;
 var stageNames=["SUNSET SALOON","SUNSET SALOON","CANYON MINE","CANYON MINE","DUST STORM","DUST STORM","MOONLIT TOWN","MOONLIT TOWN","SHERIFF'S SQUARE","FINAL SHOWDOWN"];
 function achievement(n){return n===10?"OUTLAW LEGEND":n===9?"MOST WANTED":n>=7?"GUNSLINGER":n>=5?"BOUNTY HUNTER":n>=3?"ROOKIE COWBOY":"TUMBLEWEED";}
 function taunt(){var n=Math.floor(Math.random()*extraQuotes.length);if(n===lastQuote)n=(n+1)%extraQuotes.length;lastQuote=n;return extraQuotes[n];}
 var positions=[0,-.18,.19,-.31,.33,-.12,.25,-.38,.4,0];
 function st(c){return c.getSceneObject().getComponent("Component.ScreenTransform");}
 function rect(c,l,r,b,t){var a=st(c);a.anchors.left=l;a.anchors.right=r;a.anchors.bottom=b;a.anchors.top=t;a.offsets.left=0;a.offsets.right=0;a.offsets.bottom=0;a.offsets.top=0;}
 function box(c,cx,cy,w,h){rect(c,cx-w/2,cx+w/2,cy-h/2,cy+h/2);}
 function vis(c,v){c.enabled=v;}
 function color(c,r,g,b,a){try{c.mainPass.baseColor=new vec4(r,g,b,a);}catch(e){}}
 function text(c,v){c.text=v;}
 function fmt(ms){return (ms/1000).toFixed(3)+"s";}
 function validNumber(n){return typeof n==="number"&&isFinite(n);}
 function lensTime(){try{if(typeof getTime==="function"){var t=getTime();if(validNumber(t))return t;}}catch(e){}return null;}
 function refreshTime(raw){if(!timing)return;var t=lensTime();if(t!==null&&runStart!==null)elapsed=Math.max(elapsed,t-runStart);else elapsed+=raw||0;}
 function timerDisplay(){if(script.timerText)text(script.timerText,"TIME  "+fmt(Math.round(elapsed*1000)));}
 function beginTimer(){elapsed=0;finalMs=0;runStart=lensTime();timing=true;timerDisplay();}
 function stopTimer(){refreshTime(0);timing=false;finalMs=Math.max(1,Math.round(elapsed*1000));timerDisplay();}
 function scoreOf(record){try{if(record&&validNumber(record.score)&&record.score>0)return record.score;}catch(e){}return null;}
 function rankOf(record){try{if(record&&validNumber(record.globalExactRank)&&record.globalExactRank>=1)return Math.floor(record.globalExactRank);}catch(e){}return null;}
 function percentileOf(record){try{var p=record&&record.globalRankPercentile;if(validNumber(p)&&p>0&&p<=100)return p<.01?"TOP <0.01%":"TOP "+Number(p.toFixed(2))+"%";}catch(e){}return "";}
 function audioPlay(track){if(!audio||!track||!script.enableSound)return;try{if(audio.isPlaying())audio.stop(true);audio.audioTrack=track;audio.play(1);}catch(e){}}
 function stopMusic(){if(!music)return;try{music.stop(true);}catch(e){}musicTrack=null;}
 function playMusic(track){if(!music||!track||!script.enableSound)return;try{if(musicTrack===track&&music.isPlaying())return;music.stop(true);music.audioTrack=track;music.volume=.32;music.recordingVolume=.32;music.play(-1);musicTrack=track;}catch(e){print("[Dust & Draw] Music unavailable: "+e);}}
 function frameZoom(scale,dx,dy){box(script.background,dx||0,dy||0,2*scale,2*scale);}
 function setState(s){state=s;age=0;delay=.22;}
 function showAim(b){vis(script.rail,b);vis(script.target,b);vis(script.marker,b);}
 function moveGuns(recoil){box(script.guns,0,-recoil,2,2);}
 function rotateSmoke(a){try{st(script.smoke).rotation=quat.fromEulerAngles(0,0,a);}catch(e){}}
 function hideFX(){if(smokeBase)script.smoke.mainPass.baseTex=smokeBase;rotateSmoke(0);frameZoom(1,0,0);smokeAge=99;flashAge=99;vis(script.smoke,false);vis(script.flash,false);vis(script.tint,false);moveGuns(0);}
 function setupEnemy(){
  ex=positions[level-1];height=.43-(level-1)*.013;width=height*1.18;ey=-.30+height/2;
  var env=level<=2?baseBackground:level<=4?script.canyonTexture:level<=6?script.sandstormTexture:level<=8?script.moonlightTexture:script.courthouseTexture;
  var foe=level<=2?uprightTexture:level<=4?script.rookTexture:level<=8?script.viperTexture:level===9?script.sheriffTexture:script.marshalTexture;
  var fallen=level<=2?script.fallenTexture:level<=4?script.rookFallen:level<=8?script.viperFallen:level===9?script.sheriffFallen:script.marshalFallen;
  script.background.mainPass.baseTex=env||baseBackground;activeFallen=fallen||script.fallenTexture;
  script.enemy.mainPass.baseTex=foe||uprightTexture;box(script.enemy,ex,ey,width,height);vis(script.enemy,true);
  if(level>=5&&level<=6)color(script.enemy,.83,.68,.45,.88);
  else if(level>=7&&level<=8)color(script.enemy,.69,.78,1,1);
  else color(script.enemy,1,1,1,1);
  tolerance=.145-(level-1)*.009;
  var lineY=ey+height*.13;box(script.rail,0,lineY,1.72,.032);box(script.target,ex,lineY,tolerance*2,.056);
 }
 function moveAim(){
  var speed=.61+(level-1)*.09,p=((clock*speed)%2+2)%2;x=(p<1?p:2-p)*1.72-.86;y=ey+height*.13;
  box(script.marker,x,y,.095,.054);color(script.marker,1,Math.abs(x-ex)<=tolerance?1:.84,Math.abs(x-ex)<=tolerance?.60:.43,1);
 }
 // Victory artwork is a 1024 x 1536 sign. Set Result image Stretch mode
 // to Stretch in Lens Studio so these text slots scale with its artwork.
 var poster={left:-.90,right:.90,bottom:-.70,top:.82};
 function posterRow(c,x1,x2,y1,y2){if(!c)return;var w=poster.right-poster.left,h=poster.top-poster.bottom;rect(c,poster.left+w*x1/1024,poster.left+w*x2/1024,poster.top-h*y2/1536,poster.top-h*y1/1536);}
 function gameLayout(){
  rect(script.result,-.94,.94,-.02,.34);
  rect(script.levelText,-.94,.94,.55,.70);
  if(script.timerText)rect(script.timerText,-.94,.94,.43,.55);
  rect(hud,-.91,.91,-.65,-.36);
  rect(script.promptText,-.85,.85,-.50,-.38);
  rect(script.quoteText,-.86,.86,-.63,-.50);
  vis(hud,true);
 }
 function victoryLayout(){
  rect(script.result,poster.left,poster.right,poster.bottom,poster.top);
  posterRow(script.timerText,110,914,804,929);
  posterRow(script.levelText,110,914,1010,1099);
  posterRow(script.quoteText,110,914,1157,1231);
  posterRow(script.promptText,110,914,1292,1410);
  vis(hud,false);vis(script.guns,false);vis(script.enemy,false);
 }
 function showMenu(){
  requestId++;gameLayout();timing=false;elapsed=0;finalMs=0;timerDisplay();level=1;completed=0;clock=0;hideFX();setupEnemy();showAim(false);vis(script.title,true);vis(script.result,false);vis(script.guns,true);
  menuClock=0;stopMusic();playMusic(script.westernTheme);if(script.timerText)text(script.timerText,"BEAT THE WORLD");text(script.levelText,"10 OUTLAWS. ONE CHANCE.");text(script.promptText,"TAP TO DRAW");text(script.quoteText,"Stop the sight in the gold zone");setState("menu");delay=0;
 }
 function startRound(){
  hideFX();setupEnemy();showAim(true);vis(script.result,false);vis(script.title,false);vis(script.guns,true);clock=.025;moveAim();
  playMusic(level===10?(script.bossTheme||script.westernTheme):script.westernTheme);
  text(script.levelText,"DUEL "+level+"/10  •  "+names[level-1]);text(script.promptText,level===10?"FINAL DUEL • SHOOT":"TAP TO SHOOT");text(script.quoteText,stageNames[level-1]+" • Gold zone = hit");setState("aim");
 }
 function restartRun(){showMenu();beginTimer();startRound();}
 function smokeAt(cx,cy){if(smokeBase)script.smoke.mainPass.baseTex=smokeBase;rotateSmoke(0);smokeX=cx;smokeY=cy;smokeAge=0;vis(script.smoke,true);color(script.smoke,1,1,1,.86);box(script.smoke,cx,cy,.25,.16);}
 function flashAt(cx,cy){flashAge=0;vis(script.flash,true);color(script.flash,1,1,1,.95);box(script.flash,cx,cy,.16,.09);}
 function fire(){
  var hit=Math.abs(x-ex)<=tolerance;
  if(!hit||level===10)stopTimer();
  side=-side;smokeAt(side*.29,-.31);flashAt(side*.29,-.36);audioPlay(script.shotSound);
  showAim(false);text(script.quoteText,"");text(script.promptText,hit?"NICE SHOT!":"MISSED!");setState(hit?"hit":"miss");
 }
 function defeat(){
  vis(script.tint,true);color(script.tint,1,1,1,.68);vis(script.result,true);script.result.mainPass.baseTex=script.wastedTexture;
  frameZoom(1,0,0);stopMusic();text(script.levelText,achievement(completed)+"  •  "+completed+"/10");text(script.promptText,"TAP FOR REMATCH");text(script.quoteText,names[level-1]+": “"+taunt()+"”");setState("lost");audioPlay(script.failSound);
 }
 function victory(){
  stopMusic();hideFX();victoryLayout();vis(script.result,true);script.result.mainPass.baseTex=script.legendTexture;text(script.levelText,"NOT RANKED");if(script.timerText)text(script.timerText,fmt(finalMs));
  text(script.promptText,script.leaderboardModule?"CLAIM YOUR RANK":"RIDE AGAIN");
  text(script.quoteText,script.leaderboardModule?"Think you’re faster? Share your time. Tap elsewhere to replay.":"Think you’re faster? Share your result.");setState("won");
 }
 function rankFail(id,status){
  if(id!==requestId||state!=="ranking")return;
  print("[Dust & Draw] Leaderboard unavailable: "+status);
  text(script.levelText,"RANK UNAVAILABLE");
  text(script.promptText,"RETRY RANK");
  text(script.quoteText,"Rank unavailable • Tap elsewhere to replay");
  setState("won");
 }
 function showRank(id,others,current){
  if(id!==requestId||state!=="ranking")return;
  var rank=rankOf(current),pct=percentileOf(current),best=scoreOf(current),top=[];
  if(rank===null&&!pct&&best===null){rankFail(id,"no current user record");return;}
  text(script.levelText,(rank?"#"+rank:"GLOBAL LEADERBOARD")+(pct?"  •  "+pct:""));
  if(script.timerText)text(script.timerText,fmt(finalMs));
  var all=(others||[]).slice();if(current)all.push(current);
  all.sort(function(a,b){return (rankOf(a)||1e12)-(rankOf(b)||1e12);});
  var seen={};
  for(var i=0;i<all.length;i++){var r=rankOf(all[i]),score=scoreOf(all[i]);if(r!==null&&r<=3&&score!==null&&!seen[r]){seen[r]=true;top.push("#"+r+" "+fmt(score));}}
  text(script.promptText,"RIDE AGAIN");
  text(script.quoteText,(best!==null?"PERSONAL BEST "+fmt(best):"")+(top.length?"\n"+top.join("  •  "):(rank||pct?"":"\nRank pending")));
  setState("ranked");
 }
 function requestRank(){
  if(!script.leaderboardModule||finalMs<1){showMenu();return;}
  var id=++requestId;rankWait=0;setState("ranking");
  text(script.levelText,"CHECKING…");text(script.promptText,"LOADING RANK…");text(script.quoteText,"Checking your personal best");
  var fail=function(status){rankFail(id,status);};
  var active=function(){return id===requestId&&state==="ranking";};
  try{
   var c=Leaderboard.CreateOptions.create();c.name="DustAndDrawCinematicV5";c.ttlSeconds=0;c.orderingType=Leaderboard.OrderingType.Ascending;
   var opts=function(){var o=Leaderboard.RetrievalOptions.create();o.usersType=Leaderboard.UsersType.Global;o.usersLimit=3;return o;};
   script.leaderboardModule.getLeaderboard(c,function(board){
    if(!active())return;
    try{board.getLeaderboardInfo(opts(),function(others,current){
     if(!active())return;
     var best=scoreOf(current);
     if(best!==null&&best<=finalMs){showRank(id,others,current);return;}
     try{board.submitScore(finalMs,function(record){
      if(!active())return;
      try{board.getLeaderboardInfo(opts(),function(updated,me){
       if(!active())return;
       var returnedBest=scoreOf(record),refreshedBest=scoreOf(me);
       showRank(id,updated,returnedBest!==null&&(refreshedBest===null||returnedBest<refreshedBest)?record:me);
      },function(status){if(scoreOf(record)!==null)showRank(id,[],record);else fail(status);});}catch(e){if(scoreOf(record)!==null)showRank(id,[],record);else fail(e);}
     },fail);}catch(e){fail(e);}
    },fail);}catch(e){fail(e);}
   },fail);
  }catch(e){fail(e);}
 }
 function onTap(e){
  if(!ready||delay>0)return;
  var onPrompt=st(script.promptText).containsScreenPoint(e.getTouchPosition());
  if(state==="won"){if(script.leaderboardModule&&onPrompt)requestRank();else restartRun();return;}
  if(state==="ranking")return;
  if(!script.fullScreenTap&&!onPrompt)return;
  if(state==="menu"){beginTimer();startRound();}else if(state==="aim")fire();else if(state==="roundclear"){if(level===10)victory();else{level++;startRound();}}else if(state==="lost"||state==="ranked")restartRun();
 }
 function update(e){
  if(!ready)return;var raw=Math.max(0,e.getDeltaTime()),dt=Math.min(.1,raw);age+=dt;delay=Math.max(0,delay-dt);
  if(timing){refreshTime(raw);timerDisplay();}
  if(state==="ranking"){rankWait+=raw;if(rankWait>=10)rankFail(requestId,"timeout");}
  if(state==="menu"){
   menuClock+=dt;
   var intro=1-Math.min(1,menuClock/1.25),ease=intro*intro;
   frameZoom(1+.12*ease,0,0);
   box(script.enemy,ex,ey+.22*ease,width*(1+2.1*ease),height*(1+2.1*ease));
   moveGuns(.82*ease);
   // A moving dusty gust uses the existing smoke sprite, not a gun effect.
   if(menuClock<1.25){var travel=menuClock/1.25;vis(script.smoke,true);if(script.tumbleweedTexture){script.smoke.mainPass.baseTex=script.tumbleweedTexture;box(script.smoke,-1.13+2.26*travel,-.27+.025*Math.abs(Math.sin(travel*18)),.19,.11);rotateSmoke(-travel*12.56);color(script.smoke,1,1,1,1);}else{box(script.smoke,-1.13+2.26*travel,-.28,.38,.15);color(script.smoke,.85,.66,.42,.45*Math.sin(Math.PI*travel));}}
   else vis(script.smoke,false);
  }
  if(state==="aim"){clock+=dt;moveAim();}
  if(smokeAge<1){smokeAge+=dt;box(script.smoke,smokeX,smokeY+.16*smokeAge,.25+.34*smokeAge,.16+.25*smokeAge);color(script.smoke,1,1,1,.86*Math.max(0,1-smokeAge));if(smokeAge>=1)vis(script.smoke,false);}
  if(flashAge<.13){flashAge+=dt;color(script.flash,1,1,1,Math.max(0,1-flashAge/.13));if(flashAge>=.13)vis(script.flash,false);}
  if(state==="hit"||state==="miss"||state==="counter"){
   var recoil=Math.max(0,1-age/.24);moveGuns(.065*recoil);
   frameZoom(1+.035*recoil,.025*Math.sin(age*65)*recoil,.011*Math.cos(age*54)*recoil);
  }
  if(state==="hit"){
   var fallDuration=level===10?.60:.30;
   if(age<fallDuration){
    var down=Math.min(1,age/fallDuration);
    var h=height*(1-.45*down);
    box(script.enemy,ex,-.30+h/2,width,h);color(script.enemy,1,1-.18*down,1-.28*down,1);
   } else {
    script.enemy.mainPass.baseTex=activeFallen||script.fallenTexture;
    var bodyH=height*.38;
    box(script.enemy,ex,-.30+bodyH/2,height*1.75,bodyH);
    color(script.enemy,1,1,1,1);vis(script.enemy,true);
   }
   if(age>=(level===10?1.12:.85)){
    completed++;audioPlay(script.hitSound);
    text(script.levelText,"DUEL "+level+"/10  •  "+completed+" CLEARED");
    text(script.promptText,level===10?"TAP FOR RESULTS":"TAP FOR NEXT DUEL");
    text(script.quoteText,level===10?"OUTLAW LEGEND • Think you’re faster?":names[level-1]+" is down. "+achievement(completed));
    setState("roundclear");
   }
  }else if(state==="miss"&&age>=.42){smokeAt(ex+.08,ey);flashAt(ex+.08,ey);audioPlay(script.shotSound);setState("counter");}
  else if(state==="counter"&&age>=.25)defeat();
 }
 script.createEvent("OnStartEvent").bind(function(){
  var list=[script.background,script.enemy,script.guns,script.smoke,script.rail,script.target,script.marker,script.flash,script.tint,script.result,script.title,script.levelText,script.promptText,script.quoteText];
  for(var i=0;i<list.length;i++)if(!list[i]||!st(list[i])){print("[Dust & Draw] Connect every visual/text input.");return;}
  if(!script.fallenTexture||!script.wastedTexture||!script.legendTexture){print("[Dust & Draw] Assign Fallen, Wasted and Legend textures.");return;}
  baseBackground=script.background.mainPass.baseTex;smokeBase=script.smoke.mainPass.baseTex;uprightTexture=script.enemy.mainPass.baseTex;if(!uprightTexture){print("[Dust & Draw] Assign outlaw texture to Enemy first.");return;}
  hud=script.getSceneObject().getComponent("Component.Image");if(!hud){print("[Dust & Draw] Attach to HUD.");return;}
  rect(script.background,-1,1,-1,1);rect(script.tint,-1,1,-1,1);rect(script.title,-.84,.84,.68,.87);rect(script.result,-.94,.94,-.02,.34);
  rect(script.levelText,-.94,.94,.55,.70);if(script.timerText&&st(script.timerText))rect(script.timerText,-.94,.94,.43,.55);else print("[Dust & Draw] Optional Timer Text is not assigned.");rect(hud,-.91,.91,-.65,-.36);rect(script.promptText,-.85,.85,-.50,-.38);rect(script.quoteText,-.86,.86,-.63,-.50);
  if(global.touchSystem)global.touchSystem.touchBlocking=script.fullScreenTap;
  if(script.enableSound){try{audio=script.getSceneObject().getComponent("Component.AudioComponent");if(!audio)audio=script.getSceneObject().createComponent("Component.AudioComponent");audio.volume=.85;audio.recordingVolume=.85;music=script.getSceneObject().createComponent("Component.AudioComponent");}catch(e){}}
  ready=true;showMenu();print("[Dust & Draw] Ready.");
 });
 script.createEvent("TouchStartEvent").bind(onTap);script.createEvent("UpdateEvent").bind(update);
})();
