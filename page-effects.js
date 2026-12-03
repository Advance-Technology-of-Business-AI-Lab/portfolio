"use strict";

(() => {
    const root = document.documentElement;
    const control = document.getElementById("page-effects-control");
    if (!control) return;
    const versions = [...control.querySelectorAll("[data-page-ui]")];
    const motionButton = document.getElementById("page-motion");
    const status = document.getElementById("page-effects-status");
    const canvas = document.getElementById("page-effects-canvas");
    const ctx = canvas.getContext("2d");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const names = {spatial:"立体浮游", flow:"流光连线"};
    const key = "portfolio.page-effects.v1";
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}"); if (!saved || typeof saved !== "object") saved = {}; } catch { /* Optional storage. */ }
    const url = new URL(location.href);
    const legacy = {aurora:"spatial", orbit:"flow"}[url.searchParams.get("replay-ui")];
    const requested = url.searchParams.get("page-ui") || legacy;
    let version = Object.hasOwn(names, requested) ? requested : Object.hasOwn(names, saved.version) ? saved.version : "spatial";
    let motion = saved.motion !== false;
    let width = innerWidth, height = innerHeight, raf = 0, last = 0;
    let pointer = {x:.5, y:.5};
    let image = null, pointerRaf = 0, readingRaf = 0;
    let heroVisible = true, returnFocus = false;
    const particles = Array.from({length:30}, (_, i) => ({
        x:(i * .61803398875) % 1, y:(i * .41421356237) % 1, depth:.25 + (i % 7) / 10, phase:i * 1.7,
    }));
    const sections = [...document.querySelectorAll('main > section[id], footer[id]')];
    const next = document.getElementById("page-next");
    const header = document.querySelector(".site-header");
    const pending = new Set();
    const active = () => motion && !reduced.matches;

    function persist() {
        try { localStorage.setItem(key, JSON.stringify({version, motion})); } catch { /* Page switching still works. */ }
    }
    function draw(time = 0) {
        if (!ctx) return;
        const phase = active() ? time * .00018 : 0;
        ctx.clearRect(0, 0, width, height);
        const points = particles.slice(0, version === "spatial" ? 18 : 30).map(p => ({
            x:p.x * width + Math.sin(phase + p.phase) * 16 + (pointer.x - .5) * 18 * p.depth,
            y:((p.y * height + Math.cos(phase * .8 + p.phase) * 20 - (active() ? scrollY * p.depth * .025 : 0)) % height + height) % height,
            r:1 + p.depth * 1.7,
        }));
        ctx.lineWidth = .7;
        for (let i = 0; i < points.length; i++) {
            const a = points[i];
            for (let j = i + 1; j < points.length; j++) {
                const b = points[j], distance = Math.hypot(a.x - b.x, a.y - b.y);
                if (distance < 175) {
                    ctx.strokeStyle = `rgba(98,135,195,${(1 - distance / 175) * .17})`;
                    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
                }
            }
            ctx.fillStyle = i % 3 === 0 ? "rgba(158,142,204,.28)" : "rgba(103,143,204,.25)";
            ctx.beginPath();
            if (version === "spatial") {
                ctx.moveTo(a.x, a.y - a.r * 2);ctx.lineTo(a.x + a.r * 1.7, a.y - a.r);
                ctx.lineTo(a.x + a.r * 1.7, a.y + a.r);ctx.lineTo(a.x, a.y + a.r * 2);
                ctx.lineTo(a.x - a.r * 1.7, a.y + a.r);ctx.lineTo(a.x - a.r * 1.7, a.y - a.r);ctx.closePath();
            } else ctx.arc(a.x,a.y,a.r,0,Math.PI*2);
            ctx.fill();
        }
        if (version === "flow") {
            for (const side of [.06,.94]) {
                const x = width * side, wave = Math.sin(phase) * 24;
                ctx.strokeStyle = "rgba(125,151,201,.12)";
                ctx.beginPath();ctx.moveTo(x,-20);ctx.bezierCurveTo(x+wave+55,height*.3,x-wave-55,height*.7,x,height+20);ctx.stroke();
                const t = (phase * .18 + side) % 1, u = 1 - t;
                const px = u*u*u*x + 3*u*u*t*(x+wave+55) + 3*u*t*t*(x-wave-55) + t*t*t*x;
                const py = u*u*u*(-20) + 3*u*u*t*height*.3 + 3*u*t*t*height*.7 + t*t*t*(height+20);
                ctx.fillStyle = "rgba(104,140,210,.45)";ctx.beginPath();ctx.arc(px,py,2.7,0,Math.PI*2);ctx.fill();
            }
        }
    }
    function tick(time) {
        raf = 0;
        if (!active() || document.hidden || !ctx) return;
        if (time - last > 32) {draw(time);last = time;}
        raf = requestAnimationFrame(tick);
    }
    function start() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        draw(performance.now());
        if (active() && !document.hidden && ctx) raf = requestAnimationFrame(tick);
    }
    function resetImage() {
        if (!image) return;
        image.style.removeProperty("--image-tilt-x");image.style.removeProperty("--image-tilt-y");image.style.removeProperty("--image-scale");image = null;
    }
    function apply() {
        root.dataset.pageUi = version;
        root.dataset.pageMotion = active() ? "on" : "off";
        versions.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.pageUi === version)));
        motionButton.disabled = reduced.matches;
        motionButton.setAttribute("aria-pressed", String(active()));
        motionButton.textContent = reduced.matches ? "系统已减少动态效果" : active() ? "动态效果：开" : "动态效果：关";
        status.textContent = names[version] + " · " + (active() ? "动效运行中" : "静态显示");
        if (!active()) {
            resetImage();
            document.getElementById('frame')?.getAnimations?.().forEach(animation=>animation.cancel());
            pending.forEach(element => element.classList.remove("page-reveal-pending"));pending.clear();
        }
        persist();start();
    }
    function choose(value) {
        if (!Object.hasOwn(names,value)) return;
        version = value;apply();
        const address = new URL(location.href);address.searchParams.set("page-ui",version);address.searchParams.delete("replay-ui");
        try {history.replaceState(history.state,"",address);} catch { /* Local-file preview. */ }
    }
    versions.forEach((button,index) => {
        button.addEventListener("click",() => choose(button.dataset.pageUi));
        button.addEventListener("keydown", event => {
            const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
            if (!direction) return;
            event.preventDefault();const target = versions[(index + direction + versions.length) % versions.length];target.focus();choose(target.dataset.pageUi);
        });
    });
    motionButton.addEventListener("click",() => {motion = !motion;apply();});
    reduced.addEventListener("change",apply);
    document.addEventListener("visibilitychange",() => {
        root.dataset.pagePaused = String(document.hidden);
        document.querySelectorAll('.page-hero-decor *').forEach(element => element.style.animationPlayState = document.hidden || !heroVisible ? 'paused' : '');
        start();
    });
    function reading() {
        readingRaf = 0;
        const progress = Math.min(1, Math.max(0, scrollY / Math.max(1,root.scrollHeight-innerHeight)));
        root.style.setProperty("--page-progress",String(progress));
        document.getElementById('page-read-progress').setAttribute('aria-valuenow',String(Math.round(progress*100)));
        const cutoff = header.offsetHeight + Math.min(180,innerHeight*.25);
        const target = sections.find(section => section.getBoundingClientRect().top > cutoff);
        next.href = target ? '#' + (target.id || 'main') : '#main';
        next.setAttribute('aria-label',target ? '下一节：' + (target.querySelector('h1,h2')?.textContent.trim() || '首页') : '回到首页');
        if (!active()) draw();
    }
    addEventListener("scroll",() => {if (!readingRaf) readingRaf = requestAnimationFrame(reading);},{passive:true});
    next.addEventListener('click',reading);
    function resize() {
        width = innerWidth;height = innerHeight;const ratio = Math.min(devicePixelRatio || 1,1.5);
        canvas.width = Math.round(width*ratio);canvas.height = Math.round(height*ratio);
        ctx?.setTransform(ratio,0,0,ratio,0,0);
        root.style.setProperty('--page-header-height',header.offsetHeight+'px');reading();start();
    }
    addEventListener('resize',resize,{passive:true});
    if (typeof ResizeObserver === 'function') new ResizeObserver(() => root.style.setProperty('--page-header-height',header.offsetHeight+'px')).observe(header);
    document.querySelectorAll('[data-image-preview]').forEach(link => link.setAttribute('data-page-tilt',''));
    document.addEventListener('pointermove',event => {
        if (!active() || !fine.matches || event.pointerType==='touch') return;
        pointer = {x:event.clientX/width,y:event.clientY/height};
        const link = event.target.closest('[data-page-tilt]');
        if (link !== image) resetImage();
        if (link && !pointerRaf) {
            image = link;
            const x = event.clientX,y = event.clientY;
            pointerRaf = requestAnimationFrame(() => {
                pointerRaf = 0;if (!image || !active()) return;
                const rect = image.getBoundingClientRect(), strength = version==='spatial' ? 4 : 1.8;
                image.style.setProperty('--image-tilt-x',((.5-(y-rect.top)/rect.height)*strength)+'deg');
                image.style.setProperty('--image-tilt-y',(((x-rect.left)/rect.width-.5)*strength)+'deg');
                image.style.setProperty('--image-scale','1.018');
            });
        }
        const round = event.target.closest('.page-round-action');
        if (round) {
            const rect = round.getBoundingClientRect();
            round.style.setProperty('--magnet-x',((event.clientX-rect.left)/rect.width-.5)*7+'px');
            round.style.setProperty('--magnet-y',((event.clientY-rect.top)/rect.height-.5)*7+'px');
        }
    },{passive:true});
    document.addEventListener('pointerleave',resetImage);
    document.querySelectorAll('.page-round-action').forEach(button => button.addEventListener('pointerleave',() => {button.style.removeProperty('--magnet-x');button.style.removeProperty('--magnet-y');}));
    document.addEventListener('pointerdown',event => {if (!control.contains(event.target)) control.open=false;});
    control.addEventListener('keydown',event => {if (event.key==='Escape') {control.open=false;control.querySelector('summary').focus();}});
    const opener = document.getElementById('page-hero-open');
    const viewer = document.querySelector('.image-viewer');
    const heroImage = document.querySelector('.hero-preview [data-image-preview]');
    opener?.addEventListener('click',() => {if (heroImage) {returnFocus=true;heroImage.click();}});
    viewer?.addEventListener('close',() => {if (returnFocus) {returnFocus=false;opener?.focus({preventScroll:true});}});
    if (typeof IntersectionObserver==='function') {
        const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
            if (entry.isIntersecting) {entry.target.classList.remove('page-reveal-pending');pending.delete(entry.target);reveal.unobserve(entry.target);}
        }),{threshold:.08});
        document.querySelectorAll('.project-heading,.evidence,.detail-card,.validation-chart').forEach(element => {
            if (element.closest('.hero') || element.closest('[hidden]')) return;
            element.classList.add('page-reveal');
            if (active() && element.getBoundingClientRect().top>innerHeight) {element.classList.add('page-reveal-pending');pending.add(element);}
            reveal.observe(element);
        });
        const hero = document.querySelector('.hero');
        if (hero) new IntersectionObserver(entries => {
            heroVisible=entries[0].isIntersecting;
            document.querySelectorAll('.page-hero-decor *').forEach(element => element.style.animationPlayState = document.hidden || !heroVisible ? 'paused' : '');
        }).observe(hero);
    }
    document.getElementById('runtime')?.addEventListener('replay:step',() => {
        reading();const frame=document.getElementById('frame');
        if (active() && typeof frame.animate==='function') {
            frame.getAnimations().forEach(animation=>animation.cancel());
            frame.animate([{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'ease-out'});
        }
    });
    if (!ctx) canvas.hidden=true;
    control.hidden=false;if (opener && heroImage) opener.hidden=false;next.hidden=false;document.getElementById('page-read-progress').hidden=false;apply();resize();
})();
