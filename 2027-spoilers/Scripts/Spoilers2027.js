// 2027 SPOILERS - Lens Studio 5.x JavaScript
// One controller; no third-party packages.
// @input Component.Text monthText
// @input Component.Text predictionText
// @input Component.Text instructionText
// @input Component.Text progressText
// @input Component.Text statusText
// @input float spinSeconds = 1.3
// @input bool enableFullScreenTap = true

(function () {
    "use strict";
    var predictions = {
    "blessed": [
        "You get married!",
        "Your crush texts first",
        "You land your dream job",
        "Your salary doubles",
        "You become a millionaire",
        "Your visa gets approved",
        "You move to a penthouse",
        "You win free concert tickets",
        "Your glow-up goes viral",
        "You get a surprise bonus",
        "Your side hustle takes off",
        "Your debt disappears",
        "You travel for free",
        "Your ex regrets everything",
        "You meet your soulmate",
        "You buy your dream car",
        "Your boss finally notices you",
        "You get a paid vacation",
        "You find your lost money",
        "You eat for free all week",
        "You become the favorite cousin",
        "Your parents say they're proud",
        "Your dream collab happens",
        "Your rent goes down",
        "You finally sleep eight hours"
    ],
    "cooked": [
        "Unemployed again",
        "You get fired",
        "Your crush gets engaged",
        "Your rent goes up",
        "Your bank balance hits zero",
        "Your Wi-Fi dies mid-call",
        "Your ex blocks you again",
        "Your interview gets cancelled",
        "Your alarm betrays you",
        "You lose your favorite hoodie",
        "Your phone screen cracks",
        "Your vacation gets cancelled",
        "You get left on read",
        "Your package goes missing",
        "Your boss says 'quick call'",
        "Your promotion goes to someone else",
        "You miss the last bus",
        "Your haircut goes very wrong",
        "Your date brings a friend",
        "Your group chat ignores you",
        "Your fridge stops working",
        "Your food delivery is wrong",
        "You lose at rock paper scissors",
        "Your character dies in a game",
        "Your unpaid bills come back"
    ],
    "plot twist": [
        "You accidentally go viral",
        "Your ex becomes your boss",
        "You marry your best friend",
        "Your pet becomes famous",
        "You discover a secret admirer",
        "You become a wedding guest VIP",
        "You move to another country",
        "You become a gym person",
        "You start a podcast",
        "You get adopted by a cat",
        "You become a landlord's favorite",
        "You find old embarrassing photos",
        "You switch careers overnight",
        "You become the group therapist",
        "You meet your online bestie",
        "You get mistaken for a celebrity",
        "You delete every dating app",
        "You start a very random business",
        "You become a morning person",
        "You take a solo trip",
        "You reunite with an old friend",
        "You inherit a very weird lamp",
        "You get invited to a fancy party",
        "You accidentally match your ex",
        "Your villain era begins"
    ],
    "chaos": [
        "Your bank account holds a funeral",
        "You become a professional overthinker",
        "You argue with a pigeon",
        "You date someone for their Wi-Fi",
        "You go broke buying iced coffee",
        "You become CEO of procrastination",
        "You get ghosted by a chatbot",
        "Your cat steals your chair",
        "You fight a printer and lose",
        "You become a meme template",
        "You accidentally like a 2016 post",
        "You lose a debate to a child",
        "You become a certified yapper",
        "You cry over an ad",
        "You sleep through your own plans",
        "You start beef with your alarm",
        "You get humbled by a treadmill",
        "You buy a plant and it quits",
        "Your social battery officially dies",
        "You become a fridge investigator",
        "You get friendzoned by your crush",
        "Your playlist exposes you",
        "You become a professional napper",
        "You RSVP then regret it",
        "Absolutely nothing happens"
    ]
};
    var categories = ["blessed", "cooked", "plot twist", "chaos"];
    var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    // Dark inks on cream/coral; light labels for purple and black fields.
    var colors = {
        "blessed": [0.02, 0.30, 0.12, 1],
        "cooked": [0.54, 0.03, 0.10, 1],
        "plot twist": [0.30, 0.08, 0.60, 1],
        "chaos": [0.40, 0.20, 0.00, 1],
        "neutral": [0.055,0.035,0.07,1]
    };
    var state = "boot";
    var run = [], index = 0, elapsed = 0, nextSpin = 0, lastPreview = "";
    
    var oldTouchBlocking = false, touchChanged = false;
    var spinTime = Math.max(0.7, Math.min(4, Number(script.spinSeconds) || 1.3));

    function setText(component, value) { if (component) { component.text = value; } }
    function colorText(component, kind) {
        if (!component) { return; }
        var c = colors[kind] || colors.neutral;
        component.textFill.color = new vec4(c[0], c[1], c[2], c[3]);
    }
    function shuffle(items) {
        var a = items.slice();
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
        }
        return a;
    }
    function makeRun() {
        // Exactly three from each category, without replacement. Shuffle month assignments.
        var a = [];
        for (var k = 0; k < categories.length; k++) {
            var kind = categories[k], pool = shuffle(predictions[kind]);
            for (var j = 0; j < 3; j++) { a.push({kind: kind, text: pool[j]}); }
        }
        return shuffle(a);
    }
    function preview() {
        var kind = categories[Math.floor(Math.random() * categories.length)];
        var list = predictions[kind];
        var value = list[Math.floor(Math.random() * list.length)];
        if (value === lastPreview) { value = list[(list.indexOf(value) + 1) % list.length]; }
        lastPreview = value;
        setText(script.predictionText, value);
    }
    function setTouch(active) {
        if (!script.enableFullScreenTap) { return; }
        if (active && !touchChanged) {
            oldTouchBlocking = global.touchSystem.touchBlocking;
            global.touchSystem.touchBlocking = true;
            touchChanged = true;
        } else if (!active && touchChanged) {
            global.touchSystem.touchBlocking = oldTouchBlocking;
            touchChanged = false;
        }
    }
    function progress() {
        var dots = "";
        for (var i = 0; i < 12; i++) { dots += i <= index ? "●" : "○"; }
        setText(script.progressText, dots + "   " + (index + 1) + "/12");
    }
    function ready() {
        state = "ready";
        setText(script.monthText, "Your 2027");
        setText(script.predictionText, "Blessed or cooked?");
        colorText(script.predictionText, "neutral");
        setText(script.statusText, "Ready?");
        colorText(script.statusText, "neutral");
        setText(script.instructionText, "Tap to start");
        setText(script.progressText, "○○○○○○○○○○○○   0/12");
        setTouch(true);
    }
    function beginMonth() {
        state = "spinning";
        elapsed = 0; nextSpin = 0; lastPreview = "";
        setText(script.monthText, months[index]);
        setText(script.statusText, "Shuffling...");
        colorText(script.statusText, "neutral");
        colorText(script.predictionText, "neutral");
        setText(script.instructionText, "Wait for it...");
        progress();
        preview();
        // Restore Snapchat's previous touch handling while spinning.
        setTouch(false);
    }
    function startGame() {
        if (state !== "ready" && state !== "done") { return; }
        run = makeRun(); index = 0;
        beginMonth();
    }
    function reveal() {
        var result = run[index];
        setText(script.predictionText, result.text);
        colorText(script.predictionText, result.kind);
        setText(script.statusText, result.kind.charAt(0).toUpperCase() + result.kind.slice(1));
        colorText(script.statusText, result.kind);
        // Unlike the original, there is no automatic progression.
        if (index === months.length - 1) {
            state = "done";
            setText(script.instructionText, "Tap to replay");
        } else {
            state = "revealed";
            setText(script.instructionText, "Tap for " + months[index + 1]);
        }
        setTouch(true);
    }
    function update(ev) {
        if (state !== "spinning") { return; }
        elapsed += Math.min(0.1, Math.max(0, ev.getDeltaTime()));
        if (elapsed >= spinTime) {
            reveal();
        } else if (elapsed >= nextSpin) {
            preview();
            nextSpin = elapsed + 0.055 + 0.13 * Math.pow(elapsed / spinTime, 2);
        }
    }
    function onTap() {
        if (state === "ready" || state === "done") { startGame(); }
        else if (state === "revealed") { index++; beginMonth(); }
        // Rapid taps while spinning are ignored.
    }
    function initialize() {
        if (!script.monthText || !script.predictionText || !script.instructionText || !script.progressText || !script.statusText) {
            print("[2027 Spoilers] Assign all five Text component inputs in the Inspector.");
            return;
        }
        ready();
        script.createEvent("TapEvent").bind(onTap);
        script.createEvent("UpdateEvent").bind(update);
    }
    script.createEvent("OnStartEvent").bind(initialize);
    script.createEvent("OnDisableEvent").bind(function () { setTouch(false); });
    script.createEvent("OnDestroyEvent").bind(function () { setTouch(false); });
    script.createEvent("OnEnableEvent").bind(function () {
        if (state === "ready" || state === "revealed" || state === "done") { setTouch(true); }
    });
})();
