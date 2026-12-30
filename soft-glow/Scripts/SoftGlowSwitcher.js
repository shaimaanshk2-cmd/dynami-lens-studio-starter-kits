// Soft Glow | Lens Studio JavaScript
// Attach this to an always-enabled empty Scene Object named SoftGlowController.
// Assign four distinct Color Correction Scene Objects, NOT textures or materials.

//@input SceneObject softPink
//@input SceneObject peachGlow
//@input SceneObject dreamyGlow
//@input SceneObject naturalGlow
//@input int startPreset = 0 {"widget":"combobox","values":[{"label":"Soft Pink","value":0},{"label":"Peach Glow","value":1},{"label":"Dreamy Glow","value":2},{"label":"Natural Glow","value":3}]}
//@input bool captureTaps = true
//@input bool debugLog = false

var names = ["Soft Pink", "Peach Glow", "Dreamy Glow", "Natural Glow"];
var effects = [script.softPink, script.peachGlow, script.dreamyGlow, script.naturalGlow];
var index = 0;
var ready = false;
var lastTap = -100;

function validInputs() {
    for (var i = 0; i < effects.length; i++) {
        if (!effects[i]) {
            print("[Soft Glow] Missing Scene Object: " + names[i]);
            return false;
        }
        for (var j = 0; j < i; j++) {
            if (effects[i] === effects[j] ||
                (effects[i].isSame && effects[i].isSame(effects[j]))) {
                print("[Soft Glow] Assign four different Scene Objects.");
                return false;
            }
        }
    }
    return true;
}

function setPreset(value) {
    if (!ready || typeof value !== "number" || !isFinite(value)) {
        return false;
    }
    index = ((Math.floor(value) % effects.length) + effects.length) % effects.length;
    for (var i = 0; i < effects.length; i++) {
        effects[i].enabled = (i === index);
    }
    if (script.debugLog) {
        print("[Soft Glow] " + names[index]);
    }
    return true;
}

function nextPreset() {
    return setPreset(index + 1);
}

// Optional API for a future on-screen button.
script.api.setPreset = setPreset;
script.api.nextPreset = nextPreset;
script.api.getPreset = function () { return index; };

function initialize() {
    if (!validInputs()) { return; }
    ready = true;
    setPreset(script.startPreset);
    if (script.captureTaps && global.touchSystem) {
        global.touchSystem.touchBlocking = true;
        // Retain the common native camera-switch and pinch-zoom gestures.
        global.touchSystem.enableTouchBlockingException("TouchTypeDoubleTap", true);
        global.touchSystem.enableTouchBlockingException("TouchTypeScale", true);
    }
}

script.createEvent("OnStartEvent").bind(initialize);
script.createEvent("TapEvent").bind(function () {
    if (!ready) { return; }
    var now = getTime();
    if (now - lastTap < 0.25) { return; }
    lastTap = now;
    nextPreset();
});
