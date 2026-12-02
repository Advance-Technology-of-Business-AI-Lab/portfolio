"use strict";

(() => {
    const stage = document.getElementById("runtime");
    const controls = document.getElementById("replay-ui-controls");
    const buttons = [...controls.querySelectorAll("[data-replay-ui]")];
    const motionButton = document.getElementById("replay-motion");
    const status = document.getElementById("replay-ui-status");
    const progress = document.getElementById("replay-progress");
    const frame = document.getElementById("frame");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
    const versions = {aurora: "极光实验室", orbit: "星轨控制台"};
    const preferenceKey = "portfolio.pocket.replay-ui.v1";
    let transition = null;
    let versionRequest = 0;
    let lastRecord = "";
    let hovered = null;
    let pointerFrame = 0;
    let pointer = null;
    let saved = {};
    try {
        saved = JSON.parse(localStorage.getItem(preferenceKey) || "{}");
        if (!saved || typeof saved !== "object") saved = {};
    } catch {
        // Private browsing and disabled storage still support in-page switching.
    }
    const requested = new URL(location.href).searchParams.get("replay-ui");
    let version = Object.hasOwn(versions, requested) ? requested
        : Object.hasOwn(versions, saved.version) ? saved.version : "aurora";
    let motionRequested = saved.motion !== false;

    function persist() {
        try {
            localStorage.setItem(preferenceKey, JSON.stringify({version, motion: motionRequested}));
        } catch { /* Storage is optional. */ }
    }

    function motionEnabled() {
        return motionRequested && !reduced.matches;
    }

    function resetPointer() {
        if (hovered) {
            hovered.style.removeProperty("--tilt-x");
            hovered.style.removeProperty("--tilt-y");
            hovered.classList.remove("has-pointer");
            hovered = null;
        }
    }

    function updateMotion() {
        const enabled = motionEnabled();
        stage.dataset.motion = enabled ? "on" : "off";
        motionButton.disabled = reduced.matches;
        motionButton.setAttribute("aria-pressed", String(enabled));
        motionButton.textContent = reduced.matches ? "系统已减少动态效果"
            : enabled ? "动态效果：开" : "动态效果：关";
        status.textContent = versions[version] + " · " + (enabled ? "动效运行中" : "静态显示");
        if (!enabled) {
            transition?.skipTransition();
            stage.getAnimations({subtree:true}).forEach(animation => animation.cancel());
            resetPointer();
        }
    }

    function applyVersion(next) {
        version = next;
        stage.dataset.ui = next;
        buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.replayUi === next)));
        resetPointer();
        updateMotion();
        persist();
    }

    function chooseVersion(next) {
        if (!Object.hasOwn(versions, next) || next === version && !transition) return;
        const request = ++versionRequest;
        transition?.skipTransition();
        const update = () => { if (request === versionRequest) applyVersion(next); };
        if (typeof document.startViewTransition === "function" && motionEnabled() && !document.hidden) {
            const current = document.startViewTransition(update);
            transition = current;
            current.ready.catch(() => {});
            stage.dataset.transitioning = "true";
            controls.setAttribute("aria-busy", "true");
            current.finished.catch(() => {}).finally(() => {
                if (transition === current) {
                    transition = null;
                    stage.dataset.transitioning = "false";
                    controls.setAttribute("aria-busy", "false");
                }
            });
        } else {
            transition = null;
            stage.dataset.transitioning = "false";
            controls.setAttribute("aria-busy", "false");
            update();
        }
        const url = new URL(location.href);
        url.searchParams.set("replay-ui", next);
        try { history.replaceState(history.state, "", url); } catch { /* Optional on local files. */ }
    }

    function updateStep(detail, animate = true) {
        progress.setAttribute("aria-valuemax", String(detail.total));
        progress.setAttribute("aria-valuenow", String(detail.step + 1));
        progress.setAttribute("aria-valuetext", `${detail.step + 1} / ${detail.total}`);
        stage.style.setProperty("--replay-progress", String((detail.step + 1) / detail.total));
        stage.dataset.playing = String(detail.playing);
        if (animate && motionEnabled() && typeof frame.animate === "function") {
            frame.getAnimations().forEach(animation => animation.cancel());
            frame.animate([
                {opacity:0.35, transform:"translateY(8px)", filter:"blur(3px)"},
                {opacity:1, transform:"translateY(0)", filter:"blur(0)"},
            ], {duration:420, easing:"cubic-bezier(.2,.8,.2,1)"});
            if (detail.key !== lastRecord) {
                stage.querySelectorAll("#metrics > div").forEach((row, index) => {
                    row.animate([{opacity:0, transform:"translateY(9px)"}, {opacity:1, transform:"translateY(0)"}],
                        {duration:380, delay:index * 55, fill:"backwards", easing:"ease-out"});
                });
            }
        }
        lastRecord = detail.key;
    }

    buttons.forEach((button, index) => {
        button.addEventListener("click", () => chooseVersion(button.dataset.replayUi));
        button.addEventListener("keydown", event => {
            const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
            if (!offset) return;
            event.preventDefault();
            const next = buttons[(index + offset + buttons.length) % buttons.length];
            next.focus();
            chooseVersion(next.dataset.replayUi);
        });
    });
    motionButton.addEventListener("click", () => {
        motionRequested = !motionRequested;
        updateMotion();
        persist();
    });
    reduced.addEventListener("change", updateMotion);
    stage.addEventListener("replay:step", event => updateStep(event.detail));
    stage.addEventListener("pointermove", event => {
        if (!motionEnabled() || !finePointer.matches || event.pointerType === "touch") return;
        pointer = {target:event.target, x:event.clientX, y:event.clientY};
        if (pointerFrame) return;
        pointerFrame = requestAnimationFrame(() => {
            pointerFrame = 0;
            if (!motionEnabled() || !pointer) return;
            const card = pointer.target.closest(".replay-features button");
            if (hovered !== card) resetPointer();
            if (!card) return;
            hovered = card;
            const rect = card.getBoundingClientRect();
            const x = Math.max(0, Math.min(1, (pointer.x - rect.left) / rect.width));
            const y = Math.max(0, Math.min(1, (pointer.y - rect.top) / rect.height));
            card.style.setProperty("--card-x", `${x * 100}%`);
            card.style.setProperty("--card-y", `${y * 100}%`);
            card.style.setProperty("--tilt-x", `${(0.5 - y) * 5}deg`);
            card.style.setProperty("--tilt-y", `${(x - 0.5) * 5}deg`);
            card.classList.add("has-pointer");
        });
    });
    stage.addEventListener("pointerleave", () => {pointer = null; resetPointer();});

    applyVersion(version);
    const parts = document.getElementById("step-count").textContent.split("/").map(Number);
    updateStep({step:Math.max(0, parts[0] - 1), total:parts[1] || 1, playing:false, key:"initial"}, false);
    controls.hidden = false;
})();
