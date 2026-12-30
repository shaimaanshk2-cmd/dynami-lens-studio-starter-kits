// DYNAMI — Tiny Trouble v1.0 | Lens Studio 5.x
// Attach to the HUD Screen Image. Assign the actual instance inputs.
// @input Component.Head headBinding
// @input Component.Image zippImage
// @input Component.Text statsText
// @input Component.Text promptText
// @input Component.Text hintText
// @input Asset.Texture idleTexture
// @input Asset.Texture thiefTexture
// @input Asset.Texture happyTexture
// @input Asset.Texture panicTexture
// @input float heightOffset = 0.48
// @input float roundSeconds = 3.2
// @input bool enableFullScreenTap = true
// @input bool catchAnywhere = false

(function(){
    var head, zipp, st, ready = false, face = false, smile = false, point = null;
    var last = null, baseScale = null, clock = 0, state = "idle", round = 0;
    var lives = 3, score = 0, time = 0, feedback = 0, taps = 0, stillTime = 0;
    var lastPoint = null, startRoll = 0, lastRoll = 0;
    var gameTime = 0, waitTap = 0, deck = [], active = null, texture = null;
    var listener = null, modern = false, lostTime = 0, roundLimit = 3.2;
    var pool = [
        {type:"catch", title:"STOP THE THIEF!", hint:"Tap Zipp to take back your sock", pose:"thief"},
        {type:"smile", title:"DON'T LET HIM WIN!", hint:"Smile to distract Zipp", pose:"idle"},
        {type:"tilt", title:"HE'S ESCAPING!", hint:"Tilt your head to either side", pose:"panic"},
        {type:"still", title:"HE'S NAPPING!", hint:"Keep your head still for 1 second", pose:"idle"},
        {type:"spam", title:"ZIPPOCALYPSE!", hint:"Quick! Tap the screen 3 times", pose:"panic"}
    ];
    function clamp(v,a,b){return Math.min(b,Math.max(a,v));}
    function text(t,s){if(t.text!==s){t.text=s;}}
    function pose(name) {
        var tex = {idle:script.idleTexture, thief:script.thiefTexture, happy:script.happyTexture, panic:script.panicTexture}[name] || script.idleTexture;
        if(tex && tex!==texture){zipp.mainPass.baseTex=tex; texture=tex;}
    }
    function hearts(){return "LIVES "+lives+"/3";}
    function stats(){
        var label=state==="round" ? "  |  "+Math.ceil(Math.max(0,time))+"s" : "";
        text(script.statsText, hearts()+"  |  "+score+" PTS"+label);
    }
    function idle(){
        state="idle"; round=0; lives=3; score=0; gameTime=0; waitTap=0; active=null;
        pose("idle"); stats(); text(script.promptText,"MEET ZIPP!");
        text(script.hintText,"Tap to start");
    }
    function shuffle(){
        var a=pool.slice();
        for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)), x=a[i];a[i]=a[j];a[j]=x;}
        return a;
    }
    function start(){
        if(!face || !point){text(script.hintText,"Show your face, then tap"); return;}
        score=0; lives=3; round=0; gameTime=0; deck=shuffle(); beginRound();
    }
    function getRoll(){
        // Default Lens Studio camera world axes: head-up X gives head roll.
        var up=head.getTransform().up;
        return up && isFinite(up.x) ? up.x : 0;
    }
    function beginRound(){
        if(round>=deck.length || lives<=0){endGame();return;}
        round++; active=deck[round-1]; time=roundLimit; taps=0; stillTime=0;
        lastPoint=point ? {x:point.x,y:point.y} : null;
        startRoll=getRoll(); lastRoll=startRoll; state="round"; pose(active.pose);
        text(script.promptText,active.title);
        text(script.hintText,active.type==="smile" && smile ? "Relax, then smile again" : active.hint);
        stats();
    }
    function resolve(win){
        if(state!=="round")return;
        if(win){score+=100;pose("happy");text(script.promptText,"NICE SAVE! +100");}
        else {lives--;pose("panic");text(script.promptText,"ZIPP GOT YOU!");}
        text(script.hintText,round+" / "+deck.length+" challenges");
        state="feedback"; feedback=0.65; stats();
    }
    function endGame(){
        state="end"; active=null; waitTap=0.75;
        var title=score===500?"PERFECT PARENT":score>=300?"CERTIFIED BABYSITTER":score>=200?"ABSOLUTE DISASTER":"ZIPP OWNS YOU";
        pose(score>=300?"happy":"panic"); stats();
        text(script.promptText,title);
        text(script.hintText,"Score "+score+"/500  •  Tap to retry");
    }
    function setPoint(p){
        if(!p || !isFinite(p.x) || !isFinite(p.y))return;
        point={x:p.x,y:p.y}; face=true; lostTime=0;
    }
    function follow(dt){
        if(!face || !point){zipp.enabled=false;last=null;return;}
        zipp.enabled=true;
        var target=st.screenPointToParentPoint(new vec2(point.x,point.y));
        var size=st.anchors.getSize();
        var mx=Math.max(0,1-Math.abs(size.x)*0.55-0.025);
        var my=Math.max(0,1-Math.abs(size.y)*0.55-0.025);
        var bob=0.012*Math.sin(clock*6);
        var dx= state==="round" && active && active.type==="tilt" ? 0.06*Math.sin(clock*13) : 0;
        var x=clamp(target.x+dx,-mx,mx);
        var y=clamp(target.y+script.heightOffset+bob,-my,my);
        if(!last){last=new vec2(x,y);}
        var a=1-Math.exp(-dt*14);
        last=new vec2(last.x+(x-last.x)*a,last.y+(y-last.y)*a);
        st.anchors.setCenter(last);
        var pulse=state==="feedback" ? 1+0.08*Math.sin(Math.PI*feedback/0.65) : 1+0.025*Math.sin(clock*6);
        st.scale=new vec3(baseScale.x*pulse,baseScale.y*pulse,baseScale.z);
    }
    function onTouch(e){
        if(!ready || waitTap>0)return;
        if(state==="idle" || state==="end"){start();return;}
        if(state!=="round" || !face)return;
        if(active.type==="catch"){
            var p=e.getTouchPosition();
            if(script.catchAnywhere || st.containsScreenPoint(p))resolve(true);
        } else if(active.type==="spam"){
            taps++;
            if(taps>=3)resolve(true);
            else text(script.hintText,"Tap "+(3-taps)+" more time"+(taps===2?"":"s")+"!");
        }
    }
    function update(e){
        if(!ready)return;
        var dt=Math.max(0,e.getDeltaTime());
        clock+=dt; waitTap=Math.max(0,waitTap-dt);
        // Legacy fallback used by older Lens Studio projects.
        if(!modern && typeof head.getLandmark==="function" && head.getSceneObject().isEnabledInHierarchy){
            var p=head.getLandmark(30); if(p)setPoint(p);
        }
        lostTime+=dt;
        if(lostTime>0.6){face=false;point=null;smile=false;}
        follow(dt);
        if(state==="idle" || state==="end")return;
        if(!face){
            text(script.hintText,"Move your face into view");
            stillTime=0; lastPoint=null; return;
        }
        gameTime+=dt;
        if(gameTime>=20){endGame();return;}
        if(state==="feedback"){
            feedback-=dt;
            if(feedback<=0)beginRound();
            return;
        }
        time-=dt; if(time<=0){resolve(false);return;}
        var roll=getRoll();
        if(active.type==="tilt" && Math.abs(roll-startRoll)>0.18){resolve(true);return;}
        if(active.type==="still" && point){
            var d=lastPoint ? Math.sqrt(Math.pow(point.x-lastPoint.x,2)+Math.pow(point.y-lastPoint.y,2)) : 1;
            if(d<0.007 && Math.abs(roll-lastRoll)<0.025){stillTime+=dt;}else{stillTime=0;}
            lastPoint={x:point.x,y:point.y};lastRoll=roll;
            if(stillTime>=1.0){resolve(true);return;}
            text(script.hintText,"Hold still  "+Math.floor(stillTime*100)+"%");
        } else if(active.type!=="spam"){
            text(script.hintText,active.type==="smile" && smile ? "Relax, then smile again" : active.hint);
        }
        stats();
    }
    function bindFace(name, f){
        var event=script.createEvent(name);event.faceIndex=head.faceIndex;event.bind(f);
    }
    function initialize(){
        head=script.headBinding;zipp=script.zippImage;
        if(!head || !zipp || !script.statsText || !script.promptText || !script.hintText || !script.idleTexture || !script.thiefTexture || !script.happyTexture || !script.panicTexture){
            print("[Tiny Trouble] Assign all 9 component/texture inputs in the HUD instance Inspector.");return;
        }
        st=zipp.getSceneObject().getComponent("Component.ScreenTransform");
        if(!st){print("[Tiny Trouble] Zipp must be a Screen Image.");return;}
        baseScale=st.scale;
        roundLimit=clamp(Number(script.roundSeconds)||3.2,2,3.2);
        if(script.enableFullScreenTap && global.touchSystem){global.touchSystem.touchBlocking=true;global.touchSystem.enableTouchBlockingException("TouchTypeDoubleTap",false);}
        if(head.onLandmarksUpdate && typeof head.onLandmarksUpdate.add==="function"){
            listener=head.onLandmarksUpdate.add(function(points){if(points && points[30])setPoint(points[30]);});
            modern=true;
        }
        bindFace("FaceLostEvent",function(){face=false;point=null;smile=false;last=null;});
        bindFace("SmileStartedEvent",function(){smile=true;if(ready && state==="round" && active.type==="smile" && face)resolve(true);});
        bindFace("SmileFinishedEvent",function(){smile=false;});
        script.createEvent("TouchStartEvent").bind(onTouch);
        script.createEvent("UpdateEvent").bind(update);
        ready=true;idle();print("[Tiny Trouble] Ready. Tap to start.");
    }
    script.createEvent("OnStartEvent").bind(initialize);
    script.createEvent("OnDestroyEvent").bind(function(){
        if(modern && listener!==null && head && head.onLandmarksUpdate && typeof head.onLandmarksUpdate.remove==="function"){head.onLandmarksUpdate.remove(listener);}
    });
})();
