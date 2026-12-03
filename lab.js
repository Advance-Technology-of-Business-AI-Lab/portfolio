"use strict";

(() => {
    const get = id => document.getElementById("lab-" + id);
    const lab = document.querySelector("[data-lab]");
    if (!lab) return;
    const cases = lab.dataset.labPage ? labCases.filter(item => item.system === lab.dataset.labPage) : labCases;
    if (!cases.length) return;
    const caseSelect = get("case");
    const timeline = get("path");
    const position = get("position");
    const decisions = get("decisions");
    const play = get("play");
    let activeCase = cases[0];
    let stepIndex = 0;
    let outcome = null;
    let timer = null;
    let architecture = activeCase.system;
    let selectedNode = "";

    function currentSteps() {
        return outcome ? activeCase.steps.concat(activeCase[outcome]) : activeCase.steps;
    }

    function makeNode(label, callback) {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.addEventListener("click", callback);
        item.append(button);
        return item;
    }

    function showNode(id) {
        const [name, description] = labArchitectures[architecture].nodes[id];
        selectedNode = id;
        get("node-title").textContent = name;
        get("node-description").textContent = description;
        for (const button of lab.querySelectorAll("[data-lab-node]")) {
            button.setAttribute("aria-pressed", String(button.dataset.labNode === id));
        }
    }

    function showArchitecture(system) {
        architecture = system;
        const spec = labArchitectures[system];
        for (const button of lab.querySelectorAll("[data-lab-system]")) {
            button.setAttribute("aria-pressed", String(button.dataset.labSystem === system));
        }
        const make = id => {
            const item = makeNode(spec.nodes[id][0], () => showNode(id));
            item.firstElementChild.dataset.labNode = id;
            return item;
        };
        get("track").replaceChildren(...spec.track.map(make));
        get("fork").replaceChildren(...spec.fork.nodes.map(make));
        get("fork-label").textContent = spec.nodes[spec.fork.from][0] + " 的分支";
        get("architecture-note").textContent = spec.note;
        showNode(system === activeCase.system ? currentSteps()[stepIndex][1] : spec.track[0]);
    }

    function clearPlayback() {
        window.clearInterval(timer);
        timer = null;
    }

    function renderStep() {
        const steps = currentSteps();
        const [title, component, description, output] = steps[stepIndex];
        get("step").textContent = title;
        get("component").textContent = labArchitectures[activeCase.system].nodes[component][0];
        get("description").textContent = description;
        get("output").textContent = output;
        const humanPosition = (stepIndex + 1) + " / " + steps.length;
        get("counter").textContent = humanPosition;
        position.value = String(stepIndex);
        position.setAttribute("aria-valuetext", humanPosition + " " + title);
        get("prev").disabled = stepIndex === 0;
        get("next").disabled = stepIndex === steps.length - 1;
        decisions.hidden = !activeCase.decision || stepIndex !== activeCase.steps.length - 1;
        play.textContent = timer !== null ? "暂停" : get("next").disabled ? "重新播放" : "播放";
        for (const [index, node] of Array.from(timeline.children).entries()) {
            node.firstElementChild.setAttribute("aria-current", index === stepIndex ? "step" : "false");
        }
        if (architecture === activeCase.system && selectedNode !== component) showNode(component);
    }

    function goTo(index) {
        clearPlayback();
        stepIndex = index;
        renderStep();
    }

    function buildSteps() {
        const steps = currentSteps();
        timeline.replaceChildren(...steps.map(([title], i) => makeNode(title, () => goTo(i))));
        position.max = String(steps.length - 1);
    }

    function loadCase() {
        clearPlayback();
        activeCase = cases.find(item => item.id === caseSelect.value);
        outcome = null;
        stepIndex = 0;
        get("evidence").textContent = activeCase.evidence;
        get("summary").textContent = activeCase.summary;
        get("advisor-link").hidden = activeCase.id !== "budget";
        showArchitecture(activeCase.system);
        buildSteps();
        renderStep();
    }

    caseSelect.replaceChildren(...cases.map(item => new Option(item.label, item.id)));
    caseSelect.addEventListener("change", loadCase);
    position.addEventListener("input", () => goTo(Number(position.value)));
    get("prev").addEventListener("click", () => goTo(stepIndex - 1));
    get("next").addEventListener("click", () => goTo(stepIndex + 1));
    get("reset").addEventListener("click", loadCase);
    play.addEventListener("click", () => {
        if (timer !== null) clearPlayback();
        else {
            if (get("next").disabled) stepIndex = 0;
            timer = window.setInterval(() => {
                stepIndex += 1;
                if (stepIndex === currentSteps().length - 1) clearPlayback();
                renderStep();
            }, 1150);
        }
        renderStep();
    });

    for (const button of lab.querySelectorAll("[data-lab-system]")) {
        button.addEventListener("click", () => showArchitecture(button.dataset.labSystem));
    }
    for (const button of decisions.querySelectorAll("[data-lab-choice]")) {
        button.addEventListener("click", () => {
            outcome = button.dataset.labChoice;
            buildSteps();
            goTo(activeCase.steps.length);
            get("step").tabIndex = -1;
            get("step").focus();
        });
    }

    function openLinkedCase() {
        const linked = cases.find(item => window.location.hash === "#case-" + item.id);
        if (!linked) return;
        caseSelect.value = linked.id;
        loadCase();
        lab.closest("section").scrollIntoView();
    }

    loadCase();
    lab.hidden = false;
    window.addEventListener("hashchange", openLinkedCase);
    openLinkedCase();
})();
