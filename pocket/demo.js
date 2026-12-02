"use strict";

const modelField = document.querySelector("#model");
const environmentField = document.querySelector("#environment");
const scenarioField = document.querySelector("#scenario");
const noRecord = document.querySelector("#no-record");
const environmentDetails = document.querySelector("#environment-details");
const runPanel = document.querySelector("#run");
const timeline = document.querySelector("#steps");
const play = document.querySelector("#play");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const sample = document.querySelector("#image-sample");
const metrics = document.querySelector("#metrics");
const featureCards = document.querySelector("#replay-features");
const playableModels = replayModels.filter(model => Object.values(model.runs).some(runs => runs.length));

let run = null;
let step = 0;
let timer = null;

function setOptions(field, choices) {
    const previousValue = field.value;
    field.replaceChildren(...choices.map(choice => new Option(choice.label, choice.id)));
    if (choices.some(choice => choice.id === previousValue)) field.value = previousValue;
    field.disabled = choices.length === 0;
}

function selectedModel() {
    return replayModels.find(model => model.id === modelField.value);
}

function stop() {
    window.clearInterval(timer);
    timer = null;
}

function renderStep() {
    const [title, output, detail] = run.steps[step];
    document.querySelector("#step-count").textContent = (step + 1) + " / " + run.steps.length;
    document.querySelector("#frame-title").textContent = title;
    document.querySelector("#trace-output").textContent = output;
    document.querySelector("#frame-detail").textContent = detail;
    for (const [index, item] of Array.from(timeline.children).entries()) {
        item.firstElementChild.setAttribute("aria-current", index === step ? "step" : "false");
    }
    previous.disabled = step === 0;
    next.disabled = step === run.steps.length - 1;
    play.textContent = timer !== null ? "暂停" : next.disabled ? "重新播放" : "播放";
    document.getElementById("runtime").dispatchEvent(new CustomEvent("replay:step", {detail: {
        step, total: run.steps.length, playing: timer !== null,
        key: [modelField.value, environmentField.value, scenarioField.value].join("/"),
    }}));
}

function goTo(index) {
    stop();
    step = index;
    renderStep();
}

function showRun() {
    stop();
    step = 0;
    const model = selectedModel();
    const available = model.runs[environmentField.value] || [];
    run = available.find(entry => entry.id === scenarioField.value) || null;
    runPanel.hidden = run === null;
    noRecord.hidden = run !== null;
    noRecord.textContent = model.note || "";
    environmentDetails.textContent = environments[environmentField.value] || "";
    environmentDetails.hidden = !environmentField.value;
    for (const button of featureCards.querySelectorAll("button")) {
        button.setAttribute("aria-pressed", String(run?.feature === button.dataset.replayFeature));
    }
    if (!run) return;

    timeline.replaceChildren(...run.steps.map(([title], index) => {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = title;
        button.addEventListener("click", () => goTo(index));
        item.append(button);
        return item;
    }));
    sample.hidden = !run.image;
    if (run.image) {
        document.querySelector("#sample-color").style.backgroundColor = run.image.hex;
        document.querySelector("#sample-name").textContent = run.image.name;
    }
    metrics.replaceChildren(...run.metrics.map(([label, value]) => {
        const row = document.createElement("div");
        const term = document.createElement("dt");
        const description = document.createElement("dd");
        term.textContent = label;
        description.textContent = value;
        row.append(term, description);
        return row;
    }));
    document.querySelector("#record-note").textContent = run.note;
    renderStep();
}

function selectEnvironment() {
    setOptions(scenarioField, selectedModel().runs[environmentField.value] || []);
    showRun();
}

function selectModel() {
    const names = { desktop: "桌面 Linux", android: "Android 15 模拟器", wsl: "WSL Docker" };
    setOptions(environmentField, Object.entries(selectedModel().runs)
        .filter(([, runs]) => runs.length).map(([id]) => ({ id, label: names[id] || id })));
    selectEnvironment();
}

function buildFeatureCards() {
    const records = playableModels.flatMap(model => Object.entries(model.runs).flatMap(([environment, runs]) =>
        runs.map(entry => ({model, environment, entry}))));
    featureCards.replaceChildren(...replayFeatures.flatMap(feature => {
        const matches = records.filter(record => record.entry.feature === feature.id);
        if (!matches.length) return [];
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.replayFeature = feature.id;
        button.setAttribute("aria-pressed", "false");
        const title = document.createElement("strong");
        title.textContent = feature.label;
        const detail = document.createElement("span");
        detail.textContent = feature.detail;
        const count = document.createElement("span");
        count.className = "replay-feature-count";
        count.textContent = matches.length + " 条实测记录";
        button.append(title, detail, count);
        button.addEventListener("click", () => {
            const target = matches[0];
            modelField.value = target.model.id;
            selectModel();
            environmentField.value = target.environment;
            selectEnvironment();
            scenarioField.value = target.entry.id;
            showRun();
            document.querySelector("#frame-title").focus({preventScroll:true});
            document.querySelector("#replay-controls").scrollIntoView({block:"start"});
        });
        return [button];
    }));
    featureCards.hidden = false;
}

modelField.addEventListener("change", selectModel);
environmentField.addEventListener("change", selectEnvironment);
scenarioField.addEventListener("change", showRun);
previous.addEventListener("click", () => goTo(step - 1));
next.addEventListener("click", () => goTo(step + 1));
play.addEventListener("click", () => {
    if (timer !== null) {
        stop();
    } else {
        if (next.disabled) step = 0;
        timer = window.setInterval(() => {
            step += 1;
            if (step === run.steps.length - 1) stop();
            renderStep();
        }, 1250);
    }
    renderStep();
});

setOptions(modelField, playableModels);
buildFeatureCards();
selectModel();
document.querySelector("#replay-controls").hidden = false;
