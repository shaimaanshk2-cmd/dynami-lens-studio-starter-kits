// Tiny Trouble Audio v2 — attach to hud_panel; disable old TinyTroubleSound.
// @input Component.Text promptText
// @input Asset.AudioTrackAsset startSound
// @input Asset.AudioTrackAsset challengeSound
// @input Asset.AudioTrackAsset successSound
// @input Asset.AudioTrackAsset failSound
// @input Asset.AudioTrackAsset endSound
// @input float volume = 0.65

(function () {
    var player = null, previous = "", ready = false, owned = false;
    function play(track) {
        if (!ready || !player || !track) return;
        if (player.isPlaying()) player.stop(true);
        player.audioTrack = track;
        player.volume = Math.max(0, Math.min(1, script.volume));
        player.play(1);
    }
    function category(t) {
        if (t === "MEET ZIPP!") return "idle";
        if (t === "STOP THE THIEF!" || t === "DON'T LET HIM WIN!" ||
            t === "HE'S ESCAPING!" || t === "HE'S NAPPING!" ||
            t === "ZIPPOCALYPSE!") return "challenge";
        if (t.indexOf("NICE SAVE!") === 0) return "success";
        if (t === "ZIPP GOT YOU!") return "failure";
        if (t === "PERFECT PARENT" || t === "CERTIFIED BABYSITTER" ||
            t === "ABSOLUTE DISASTER" || t === "ZIPP OWNS YOU") return "end";
        return "";
    }
    script.createEvent("OnStartEvent").bind(function () {
        if (!script.promptText || !script.startSound || !script.challengeSound ||
            !script.successSound || !script.failSound || !script.endSound) {
            print("[Tiny Trouble Audio Auto] Assign PromptText and all five sounds."); return;
        }
        var object = script.getSceneObject();
        try {
            player = object.getComponent("Component.AudioComponent");
            if (!player) {
                player = object.createComponent("Component.AudioComponent");
                owned = true;
            }
            if (!player) throw new Error("No Audio component");
            player.enabled = true;
            if (player.isPlaying()) player.stop(true);
        } catch (e) {
            print("[Tiny Trouble Audio Auto] Audio setup failed: " + e); return;
        }
        previous = String(script.promptText.text || "");
        ready = true;
        print("[Tiny Trouble Audio Auto] Ready. Tap to play.");
    });
    script.createEvent("UpdateEvent").bind(function () {
        if (!ready) return;
        var now = String(script.promptText.text || "");
        if (now === previous) return;
        var from = category(previous), to = category(now);
        previous = now;
        if (to === "challenge") play(from === "idle" || from === "end" || from === "" ?
            script.startSound : script.challengeSound);
        else if (to === "success") play(script.successSound);
        else if (to === "failure") play(script.failSound);
        else if (to === "end") play(script.endSound);
    });
    script.createEvent("OnDestroyEvent").bind(function () {
        ready = false;
        if (player && owned) {
            try { if (player.isPlaying()) player.stop(true); player.destroy(); } catch (e) {}
        }
    });
})();
