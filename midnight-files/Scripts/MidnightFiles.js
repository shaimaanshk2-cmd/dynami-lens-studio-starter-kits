// DYNAMI Midnight Files: fictional horror mystery, Lens Studio 5.x.
// Attach to the dossier Screen Image. Keep all text objects inside dossier.
// @input Component.Text stageText
// @input Component.Text clueText
// @input Component.Text questionText
// @input Component.Text answerA
// @input Component.Text answerB
// @input Component.Text answerC
// @input Asset.Texture choicePanel
// @input Asset.Texture singlePanel
// @input Asset.AudioTrackAsset openSound
// @input Asset.AudioTrackAsset clueSound
// @input Asset.AudioTrackAsset correctSound
// @input Asset.AudioTrackAsset wrongSound
// @input bool enableSound = true
// @input float soundVolume = 0.62

(function () {
    var cases =
[
  {
    "title": "Room 13",
    "intro": "A hotel guest is found dead. The elevator whispers your room number.",
    "roles": [
      "Receptionist",
      "Magician",
      "Pianist"
    ],
    "killer": 1,
    "solution": "The magician's crescent badge matches the ghost's evidence. Both other characters had confirmed alibis.",
    "questions": [
      {
        "clue": "The register says @0 signed in all night. A talking clock confirms it.",
        "ask": "Whose character has a confirmed alibi?",
        "answer": 0,
        "why": "The register AND clock confirm the receptionist."
      },
      {
        "clue": "@2 claims to have played piano. The piano played itself! Lobby footage shows the pianist eating cake the whole time.",
        "ask": "Whose silly alibi is still confirmed?",
        "answer": 2,
        "why": "The piano was a red herring. The lobby footage clears the pianist."
      },
      {
        "clue": "The ghost says the culprit wore a badge with a crescent. Receptionist: star. Magician: crescent. Pianist: sun.",
        "ask": "Which character matches the badge?",
        "answer": 1,
        "why": "The crescent badge belongs to the magician."
      }
    ]
  },
  {
    "title": "The Last Ward",
    "intro": "A spectral patient is found dead in an abandoned hospital. A ghost refuses to pay its bill.",
    "roles": [
      "Nurse",
      "Caretaker",
      "Doctor"
    ],
    "killer": 2,
    "solution": "The doctor matches the enchanted file clue, and both other characters have alibis.",
    "questions": [
      {
        "clue": "@1 was filmed arguing with a vending machine. The recording covers the incident.",
        "ask": "Which character has a confirmed alibi?",
        "answer": 1,
        "why": "The caretaker was on camera the whole time."
      },
      {
        "clue": "@0 says the spooky footsteps were a squeaky trolley; a witness agrees.",
        "ask": "Whose explanation checks out?",
        "answer": 0,
        "why": "The witness confirms the nurse's story."
      },
      {
        "clue": "The enchanted file says 'the culprit's badge is blue.' Nurse: green. Caretaker: red. Doctor: blue.",
        "ask": "Whose badge matches the clue?",
        "answer": 2,
        "why": "The doctor wears the blue badge."
      }
    ]
  },
  {
    "title": "The Haunted Wedding",
    "intro": "A guest is found dead at a wedding. The cake has started singing.",
    "roles": [
      "Photographer",
      "Florist",
      "DJ"
    ],
    "killer": 0,
    "solution": "The photographer matches the silver-tag clue. The DJ's horrible playlist was innocent.",
    "questions": [
      {
        "clue": "@2 was livestreaming a playlist of terrible love songs during the incident.",
        "ask": "Whose alibi is recorded?",
        "answer": 2,
        "why": "The DJ's uninterrupted livestream confirms the alibi."
      },
      {
        "clue": "@1 handed out flowers with the ghost bride, who confirms the story.",
        "ask": "Whose witness backs them up?",
        "answer": 1,
        "why": "The ghost bride confirms the florist's alibi."
      },
      {
        "clue": "The ghost bride says the culprit carries the only silver name tag. Photographer: silver. Florist: gold. DJ: bronze.",
        "ask": "Who has the matching tag?",
        "answer": 0,
        "why": "The photographer has the silver tag."
      }
    ]
  },
  {
    "title": "The Last Passenger",
    "intro": "A phantom passenger is found dead on a midnight train. Nobody bought a ticket.",
    "roles": [
      "Conductor",
      "Singer",
      "Cleaner"
    ],
    "killer": 1,
    "solution": "The singer matches the phantom ticket and the other two characters have alibis.",
    "questions": [
      {
        "clue": "@2 is shown on the train's magic mirror cleaning a seat that keeps screaming.",
        "ask": "Which character was seen elsewhere?",
        "answer": 2,
        "why": "The magic mirror confirms the cleaner's alibi."
      },
      {
        "clue": "@0 was counting invisible tickets. Two ghosts confirm the conductor never left.",
        "ask": "Whose strange story is confirmed?",
        "answer": 0,
        "why": "Two witnesses confirm the conductor's story."
      },
      {
        "clue": "The phantom ticket reads 'the culprit rhymes with ringer.' Conductor, Singer, Cleaner.",
        "ask": "Which role matches the rhyme?",
        "answer": 1,
        "why": "Singer rhymes with ringer."
      }
    ]
  },
  {
    "title": "The Midnight Cinema",
    "intro": "An actor is found dead at a haunted cinema. The audience is entirely skeletons.",
    "roles": [
      "Projectionist",
      "Usher",
      "Critic"
    ],
    "killer": 2,
    "solution": "The ghost screen identified the critic, while the projectionist and usher were cleared.",
    "questions": [
      {
        "clue": "@0 was recorded fixing a projector that only plays cat videos.",
        "ask": "Which character has a recorded alibi?",
        "answer": 0,
        "why": "The recording clears the projectionist."
      },
      {
        "clue": "@1 argued with a popcorn ghost. The concession camera confirms it.",
        "ask": "Whose alibi is verified?",
        "answer": 1,
        "why": "The concession footage clears the usher."
      },
      {
        "clue": "A cursed screen shows the culprit's role scrambled: T I C R I C. The skeletons boo.",
        "ask": "Unscramble the role.",
        "answer": 2,
        "why": "The letters spell CRITIC."
      }
    ]
  },
  {
    "title": "The Cursed Birthday",
    "intro": "A guest is found dead at a birthday party. The candles relight themselves.",
    "roles": [
      "Entertainer",
      "Baker",
      "Guest"
    ],
    "killer": 0,
    "solution": "The enchanted mirror identifies the entertainer. Both other characters had alibis.",
    "questions": [
      {
        "clue": "@1 spent the entire incident wrestling a cake that kept growing. A camera caught it.",
        "ask": "Whose alibi is confirmed?",
        "answer": 1,
        "why": "The kitchen camera clears the baker."
      },
      {
        "clue": "@2 was singing karaoke with a ghost. The ghost recorded the song.",
        "ask": "Which character has a witness?",
        "answer": 2,
        "why": "The recording confirms the guest's alibi."
      },
      {
        "clue": "In the mirror, birthday candles spell R E N I A T R E T N E. Read it backwards.",
        "ask": "Which role does the mirror reveal?",
        "answer": 0,
        "why": "The entertainer is the role spelled in the mirror."
      }
    ]
  },
  {
    "title": "The Haunted Museum",
    "intro": "A curator is found dead after closing. A portrait suddenly asks for Wi-Fi.",
    "roles": [
      "Guard",
      "Artist",
      "Guide"
    ],
    "killer": 2,
    "solution": "The guide matches the portrait's evidence, while the guard and artist are cleared.",
    "questions": [
      {
        "clue": "@1 was drawing a portrait that refused to sit still. The magic gallery camera confirms it.",
        "ask": "Who has a verified alibi?",
        "answer": 1,
        "why": "The gallery camera clears the artist."
      },
      {
        "clue": "@0 was reporting a haunted statue to security. The recording is continuous.",
        "ask": "Whose character is cleared by the recording?",
        "answer": 0,
        "why": "The security recording clears the guard."
      },
      {
        "clue": "The talking portrait says the culprit carries a yellow badge. Guard: black. Artist: purple. Guide: yellow.",
        "ask": "Which character matches the portrait's clue?",
        "answer": 2,
        "why": "The guide carries the yellow badge."
      }
    ]
  },
  {
    "title": "The Witch's Cafe",
    "intro": "A customer is found dead in a cursed cafe. The espresso machine speaks Latin.",
    "roles": [
      "Barista",
      "Fortune Teller",
      "Cashier"
    ],
    "killer": 1,
    "solution": "The fortune teller fits the crystal ball's clue and the other two characters had verified alibis.",
    "questions": [
      {
        "clue": "@2 was scanning a ghost's loyalty card. The receipt camera confirms the entire incident.",
        "ask": "Which character has a recorded alibi?",
        "answer": 2,
        "why": "The receipt camera clears the cashier."
      },
      {
        "clue": "@0 was serving a floating coffee cup. Three ghosts witnessed it.",
        "ask": "Whose story is confirmed by witnesses?",
        "answer": 0,
        "why": "The witnesses clear the barista."
      },
      {
        "clue": "The crystal ball says the culprit's job predicts tomorrow. Barista, Fortune Teller, Cashier.",
        "ask": "Which role fits the riddle?",
        "answer": 1,
        "why": "A fortune teller predicts the future."
      }
    ]
  },
  {
    "title": "The Frozen Manor",
    "intro": "A visitor is found dead in a frozen manor. The fireplace is complaining about the cold.",
    "roles": [
      "Butler",
      "Chef",
      "Gardener"
    ],
    "killer": 0,
    "solution": "The butler matches the enchanted fireplace clue. The chef and gardener are cleared.",
    "questions": [
      {
        "clue": "@2 held a conversation with a snowman that had opinions. The garden mirror recorded it.",
        "ask": "Which character has an alibi?",
        "answer": 2,
        "why": "The garden mirror clears the gardener."
      },
      {
        "clue": "@1 was making soup for a ghost. The enchanted kitchen clock confirms it.",
        "ask": "Whose alibi checks out?",
        "answer": 1,
        "why": "The kitchen clock confirms the chef's alibi."
      },
      {
        "clue": "The fireplace says the culprit's name tag starts with B. Butler, Chef, Gardener.",
        "ask": "Who matches the clue?",
        "answer": 0,
        "why": "Butler starts with B."
      }
    ]
  },
  {
    "title": "The Phantom Stream",
    "intro": "A streamer character is found dead in a haunted studio. The chat is still typing.",
    "roles": [
      "Editor",
      "Moderator",
      "Presenter"
    ],
    "killer": 1,
    "solution": "The moderator fits the ghost chat's clue. The editor and presenter were cleared.",
    "questions": [
      {
        "clue": "@0 was editing a clip of a ghost doing a dance. A continuous recorded screen confirms it.",
        "ask": "Who has a verified alibi?",
        "answer": 0,
        "why": "The recording clears the editor."
      },
      {
        "clue": "@2 was hosting a quiz for a ghost audience. The uninterrupted replay confirms it.",
        "ask": "Which other character is cleared?",
        "answer": 2,
        "why": "The quiz replay clears the presenter."
      },
      {
        "clue": "The ghost chat spells 'M O D' and says the culprit's job manages the chat.",
        "ask": "Which role fits the clue?",
        "answer": 1,
        "why": "The moderator manages the chat."
      }
    ]
  }
]    ;
    var state="menu", ready=false, panel=null, buttons=[], hitboxes=[], answerMap=[];
    var active=null, names=[], index=0, score=0, next="", timer=0, request=0;
    var deck=[], prevCase=-1, lock=0, audio=null, ownAudio=false, friendMode=false;
    var fallback=["Alex","Sam","Jamie"];
    function shuffle(list) {
        var a=list.slice();
        for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var v=a[i];a[i]=a[j];a[j]=v;}
        return a;
    }
    function drawCase() {
        if(!deck.length){deck=shuffle(cases.map(function(c,i){return i;}));}
        if(deck.length>1 && deck[0]===prevCase){var x=deck[0];deck[0]=deck[1];deck[1]=x;}
        prevCase=deck.shift();return cases[prevCase];
    }
    function cleanName(s) {
        if(typeof s!=="string")return "";
        return s.replace(/[\x00-\x1F\x7F-\x9F\u202A-\u202E\u2066-\u2069]/g,"").trim().split(/\s+/)[0].slice(0,18);
    }
    function sound(track) {
        if(!audio || !track || !script.enableSound)return;
        try { if(audio.isPlaying())audio.stop(true);audio.audioTrack=track;audio.volume=Math.max(0,Math.min(1,script.soundVolume));audio.play(1); }
        catch(e){ print("[Midnight Files] Audio unavailable.");audio=null; }
    }
    function put(t,s){t.text=String(s);}
    function wrap(s,max) {
        var words=String(s).split(/\s+/), lines=[], line="";
        for(var i=0;i<words.length;i++){
            if(line && line.length+words[i].length+1>max){lines.push(line);line=words[i];}
            else {line+=(line?" ":"")+words[i];}
        }
        if(line)lines.push(line);return lines.join("\n");
    }
    function show(stage,clue,question,options,mode) {
        state=mode; lock=0.20;
        panel.mainPass.baseTex=options.length>1?script.choicePanel:script.singlePanel;
        put(script.stageText,stage);put(script.clueText,wrap(clue,54));put(script.questionText,wrap(question,54));
        for(var i=0;i<3;i++){
            buttons[i].enabled=i<options.length;
            put(buttons[i],i<options.length?options[i]:"");
        }
        answerMap=options.slice();
    }
    function role(i){return active.roles[i];}
    function expand(s){return s.replace(/@(\d)/g,function(m,n){return names[Number(n)]+"'s character ("+role(Number(n))+")";});}
    function castChoice(i) {return role(i)+"  |  Played by "+names[i];}
    function menu() {
        request++;active=null;score=0;names=[];friendMode=false;
        show("CASE FILES","Fictional horror mystery. Friends are cast as actors, not real suspects.","Choose your cast",["PLAY WITH FRIENDS","PLAY FICTIONAL CAST","HOW TO PLAY"],"menu");
    }
    function help() {
        show("HOW TO PLAY","Read three clues. Tap each answer, then identify the fictional culprit. Correct clues earn 100; the final answer earns 200.","Ready, detective?",["BACK TO CAST"],"help");
    }
    function startCase(selectedNames,hasFriends) {
        request++;
        active=drawCase();names=selectedNames.slice();friendMode=hasFriends;index=0;score=0;
        var cast=active.roles.map(function(r,i){return r+": "+names[i];}).join("  |  ");
        var label=hasFriends?"FRIENDS CAST":"FICTIONAL CAST";
        show(label+" / "+active.title.toUpperCase(),active.intro,cast,["OPEN CASE"],"intro");sound(script.openSound);
    }
    function startFiction(){ startCase(shuffle(fallback),false); }
    function startFriends(){
        var id=++request;
        show("FRIENDS CAST","Finding available friend display names on this device...","Preparing fictional cast",[],"loading");
        timer=3.5;
        try {
            if(!global.userContextSystem || typeof global.userContextSystem.getAllFriends!=="function"){startFiction();return;}
            global.userContextSystem.getAllFriends(function(friends){
                if(id!==request || state!=="loading")return;
                var valid=[], seen={};
                if(friends){for(var i=0;i<friends.length;i++){
                    var n=cleanName(friends[i] && friends[i].displayName);
                    var key="$"+n.toLowerCase();
                    if(n && !seen[key]){seen[key]=true;valid.push(n);}
                }}
                if(valid.length<3){startFiction();return;}
                startCase(shuffle(valid).slice(0,3),true);
            });
        } catch(e){startFiction();}
    }
    function header(){return active.title.toUpperCase()+"  /  "+score+" PTS";}
    var order=[];
    function showQuestion() {
        var q=active.questions[index];
        order=shuffle([0,1,2]);
        show(header()+"  /  "+(index+1)+"/3",expand(q.clue),q.ask,order.map(castChoice),"question");
        sound(script.clueSound);
    }
    function answer(button){
        var q=active.questions[index], right=order[button]===q.answer;
        if(right)score+=100;
        show(header(),q.why,right?"CORRECT +100":"NOT QUITE",["NEXT "+(index<2?"CLUE":"DEDUCTION")],"feedback");
        sound(right?script.correctSound:script.wrongSound);
    }
    function finalQuestion(){
        order=shuffle([0,1,2]);
        show(header(),"Review: "+active.questions.map(function(q){return q.why;}).join(" "),"Which FICTIONAL role is the culprit?",order.map(function(i){return role(i);}),"final");
        sound(script.clueSound);
    }
    function finalAnswer(button){
        var right=order[button]===active.killer;if(right)score+=200;
        var rank=score===500?"MASTER DETECTIVE":score>=400?"SHARP SLEUTH":score>=200?"ROOKIE DETECTIVE":"GHOST BAIT";
        show(rank+"  /  "+score+"/500",active.solution,right?"CASE CLOSED":"CASE STILL OPEN",["NEXT CASE"],"end");
        sound(right?script.correctSound:script.wrongSound);
    }
    function onTap(e) {
        if(!ready || lock>0 || state==="loading")return;
        var p=e.getTouchPosition(), b=-1;
        for(var i=0;i<answerMap.length;i++){if(hitboxes[i].containsScreenPoint(p)){b=i;break;}}
        if(b<0)return;
        if(state==="menu"){if(b===0)startFriends();else if(b===1)startFiction();else help();}
        else if(state==="help" || state==="end")menu();
        else if(state==="intro")showQuestion();
        else if(state==="question")answer(b);
        else if(state==="feedback"){index++;if(index<3)showQuestion();else finalQuestion();}
        else if(state==="final")finalAnswer(b);
    }
    function update(e){
        if(!ready)return;
        var dt=Math.max(0,e.getDeltaTime());lock=Math.max(0,lock-dt);
        if(state==="loading"){timer-=dt;if(timer<=0)startFiction();}
    }
    script.createEvent("OnStartEvent").bind(function(){
        buttons=[script.answerA,script.answerB,script.answerC];
        if(!script.stageText || !script.clueText || !script.questionText || !buttons[0] || !buttons[1] || !buttons[2] || !script.choicePanel || !script.singlePanel){
            print("[Midnight Files] Assign 6 text and 2 panel texture inputs.");return;
        }
        panel=script.getSceneObject().getComponent("Component.Image");
        if(!panel){print("[Midnight Files] Attach script to dossier Screen Image.");return;}
        for(var i=0;i<3;i++){
            var st=buttons[i].getSceneObject().getComponent("Component.ScreenTransform");
            if(!st){print("[Midnight Files] Answers must be Screen Text objects.");return;}hitboxes.push(st);
        }
        if(global.touchSystem){global.touchSystem.touchBlocking=true;}
        if(script.enableSound){
            try {
                audio=script.getSceneObject().getComponent("Component.AudioComponent");
                if(!audio){audio=script.getSceneObject().createComponent("Component.AudioComponent");ownAudio=true;}
            } catch(e){audio=null;print("[Midnight Files] Optional sound unavailable.");}
        }
        ready=true;menu();print("[Midnight Files] Ready.");
    });
    script.createEvent("TouchStartEvent").bind(onTap);
    script.createEvent("UpdateEvent").bind(update);
    script.createEvent("OnDestroyEvent").bind(function(){
        request++;ready=false;
        if(audio && ownAudio){try{if(audio.isPlaying())audio.stop(true);audio.destroy();}catch(e){}}
        names=[];
    });
})();
