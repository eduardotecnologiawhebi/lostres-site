"use strict";
(() => {
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const hero = $(".abertura");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const limit = value => Math.min(Math.max(value, 0), 1);
  const ease = x => x * x * (3 - 2 * x);
  let paused = false;
  let active = !reduced.matches;
  let frame = 0, last = 0, time = 0;
  let render = null;
  let frozen = 0;
  let pointerOver = false, strength = 0;
  const stacked = matchMedia("(max-width:700px),(max-aspect-ratio:4/5)");
  let mouseX = 0, mouseY = 0, dx = 0, dy = 0;
  let needsLayout = true;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visivel");
        observer.unobserve(entry.target);
      }
    }
  }, {rootMargin:"0px 0px 3%"});
  document.querySelectorAll(".head, .gallery article, .story, .agency-copy p, .brands li, .manifesto .wrap, .footer-whatsapp").forEach(el => {
    el.classList.add("revela");
    observer.observe(el);
  });
  const cards = [...document.querySelectorAll(".frame")];
  for (const card of cards) {
    const image = card.querySelector("img");
    const ready = () => card.style.setProperty("--peca", 'url("' + image.getAttribute("src") + '")');
    if (image.complete) ready();
    else image.addEventListener("load", ready, {once: true});
  }
  const medal = $(".agency-award img");
  const orbits = [...document.querySelectorAll(".orbita img")];
  const heading = $(".chamada h1");
  const star = $(".ramo .astro");
  const pause = $(".pausa");
  const scene = $(".cena");
  const intro = $(".estatica");
  const visible = new Set();
  const onScreen = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? visible.add(e.target) : visible.delete(e.target));
    update();
  });
  document.querySelectorAll(".gallery article, .manifesto, .agency-award, .abertura").forEach(el => onScreen.observe(el));

  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    if (document.hidden) return;
    let progress = 0;
    const playing = active && !paused;
    if (hero && (visible.has(hero) || needsLayout)) {
      const box = hero.getBoundingClientRect();
      if (playing) frozen = limit(-box.top / box.height);
      progress = active ? frozen : 0;
      // A base do título acompanha o botão, sem fixar a página durante o efeito.
      const bottom = heading.getBoundingClientRect().bottom;
      const squeeze = limit(1 - bottom / heading.offsetHeight);
      heading.style.transform = 'scale(' + (playing ? 1 - Math.min(.43, squeeze) : 1) + ')';
      if (playing && box.bottom > 0 && box.top < innerHeight) {
        time += Math.min(50, now - (last || now)) / 1000;
        dx += (mouseX - dx) * .085;
        dy += (mouseY - dy) * .085;
        strength += ((pointerOver ? 1 : 0) - strength) * .11;
        schedule();
      }
      last = now;
      star.style.transform = 'rotate(' + (playing ? progress * 220 + time * 9 : 0) + 'deg)';
      if (needsLayout) hero.style.setProperty("--cortina", 1-limit(progress*7));
      if (render && box.bottom > 0 && box.top < innerHeight) {
        const opening = stacked.matches ? limit((progress-.16)/.84) : progress;
        render(opening, needsLayout, active);
      }
    }
    if (needsLayout) {
      for (const el of visible) {
        if (el === hero) continue;
        const box = el.getBoundingClientRect();
        const t = playing ? limit((innerHeight - box.top) / (innerHeight + box.height)) - .5 : 0;
        if (el.matches(".manifesto")) {
          orbits.forEach((img,i) => img.style.translate = '0 ' + t * (i === 1 ? -125 : 85) + '%');
        } else if (el.matches(".agency-award")) {
          medal.style.transform = 'translateY(' + t * 7 + '%) rotate(' + -t * 8 + 'deg)';
        } else {
          const img = el.querySelector("img");
          img.style.transform = 'scale(' + (1 + .135 * Math.abs(t)) + ')';
          if (hero) el.style.transform = innerWidth <= 640 ? "none" : 'translateY(' + t * (el.matches(":nth-child(even)") ? -60 : 48) + 'px)';
        }
      }
      needsLayout = false;
    }
  }
  function update() { needsLayout = true; schedule(); }
  function motion() {
    active = !reduced.matches;
    if (pause) pause.hidden = !active;
    update();
  }
  addEventListener("resize", update);
  addEventListener("scroll", update, {passive:true});
  document.addEventListener("visibilitychange", update);
  reduced.addEventListener("change", motion);
  motion();
  if (!hero) return;
  const strip = $(".faixa");
  for (let i = 0; i < 2; ++i) strip.append(strip.firstElementChild.cloneNode(true));
  pause.addEventListener("click", () => {
    paused = !paused;
    root.classList.toggle("pausado", paused);
    pause.title = paused ? "Retomar animações" : "Pausar animações";
    pause.setAttribute("aria-label", pause.title);
    pause.querySelector("path").setAttribute("d",paused ? "M4 2L14 8 4 14Z" : "M4 3h2.6v10H4zm5.4 0H12v10H9.4z");
    update();
  });
  hero.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    pointerOver = true;
    mouseX = 2 * e.clientX / innerWidth - 1;
    mouseY = 2 * e.clientY / innerHeight - 1;
  });
  hero.addEventListener("pointerleave", () => { pointerOver = false; mouseX = mouseY = 0; });

  const canvas = scene.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const [silver, blue] = intro.querySelectorAll("img");
  const spheres = ["esfera","prata"].map(id => {
    const img = new Image();
    img.src = "cena/" + id + ".webp";
    return img;
  });
  // Pré-calcula o desfoque de profundidade em texturas pequenas.
  function sprite(img,blur) {
    const buffer = document.createElement("canvas");
    buffer.width = buffer.height = 128;
    const c = buffer.getContext("2d");
    c.filter = 'blur(' + blur + 'px)';
    c.drawImage(img,20,20,88,88);
    return buffer;
  }
  const textures = [];
  // Coordenadas no sistema local da cápsula. O eixo X é a direção da abertura.
  let seed = 2919;
  const rand = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  const normal = () => (rand() + rand() + rand() + rand() - 2) * 1.72;
  const dust = [];
  function particle(x,y,z,r,kind,blur = 0) {
    dust.push({x,y,z,r,kind,blur,turn:rand()*6.28,speed:.27+rand()*.53,travel:.5+rand()*1.3});
  }
  for (let i = 0; i < 1480; ++i) {
    const drift = rand() ** 3;
    const y = normal() * (.66 + drift * 1.42);
    const x = normal() * (.2 + Math.abs(y) * .19 + drift * .17);
    const z = normal() * .53;
    const size = i < 950 ? .005 + rand() ** 3 * .024 : .028 + rand() ** 3 * .124;
    particle(x,y,z,size,rand() < .1 ? 1 : 0);
  }
  // As maiores esferas atravessam o quadro em planos diferentes.
  [
    [-1.53,-1.66,.5,.32,0],[-2.44,-1.83,-.55,.13,1],[-.45,-2.93,.56,.54,0],
    [-1.04,-2.53,.4,.095,0],[.74,-2.43,-.6,.25,1],[1.24,-3.33,-1.4,.35,0,1],
    [2.57,1.65,1.52,.63,0,1],[1.65,1.76,.55,.22,1],[.29,2.21,.22,.36,0],
    [.93,2.56,-.4,.12,0],[.35,3.67,1.5,.85,0,2],[-.72,1.75,.4,.17,1],
    [-1.45,2.52,.1,.58,0],[-2.44,1.7,-.5,.14,1],[-3.48,-1.21,2,.68,0,2],
    [1.15,-1.61,.4,.19,0],[-.22,-1.23,.8,.24,1],[.26,.89,1.15,.31,0]
  ].forEach(args => particle(...args));
  dust.sort((a,b) => a.z-b.z);
  const behind = dust.filter(p => p.z < .57);
  const front = dust.filter(p => p.z >= .57);
  let scale = 1, size = 0, centerX, centerY, unit;
  function draw(progress, layout, playing) {
    if (layout) {
      const bounds = scene.getBoundingClientRect();
      centerX = bounds.left + bounds.width/2;
      centerY = bounds.top + bounds.height/2;
      unit = bounds.width/7.2;
      const width = scene.offsetWidth;
      const next = Math.min(1780,Math.round(width * Math.min(Math.max(devicePixelRatio,1.3), 2)));
      if (size !== next) {
        size = next;
        canvas.width = size * 1.68;
        canvas.height = size * 1.3;
        scale = size / 7.2;
      }
    }
    const t = playing ? time : 0;
    const px = playing ? dx : 0, py = playing ? dy : 0;
    const enter = playing ? (1 - limit(time / 1.36)) ** 4 : 0;
    const split = 1 - (1 - limit(progress / .59)) ** 2.4;
    const wave = ease(limit(progress * 1.49));
    const angle = -.707 + Math.sin(t * .65) * .035 + .048 * px - .065 * py + split * .32 - enter * .58;
    const opening = 1.42 * split + .036 * Math.sin(t * 1.1) + enter * 1.38;
    ctx.resetTransform();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.translate(canvas.width/2,canvas.height/2);
    ctx.scale(scale,scale);
    ctx.translate(px*.106,py*.11+.06*Math.sin(t*1.25)+wave*.64);
    ctx.rotate(angle);
    const zoom = 1 + progress*.32 - enter*.28;
    ctx.scale(zoom,zoom);
    // Converte o ponteiro para o plano da cena e desloca as partículas ao redor dele.
    const x0 = ((px+1)*innerWidth/2-centerX)/unit - px*.106;
    const y0 = ((py+1)*innerHeight/2-centerY)/unit - py*.11-wave*.64;
    const cursorX = (x0*Math.cos(angle)+y0*Math.sin(angle))/zoom;
    const cursorY = (y0*Math.cos(angle)-x0*Math.sin(angle))/zoom;
    function sprinkle(set) {
      for (const p of set) {
        const a = p.turn + t * p.speed;
        const speed = (1 + p.travel * (split * .72 + wave * .8)) * (1 - enter*.63);
        const z = p.z + .14*Math.sin(a);
        const depth = 9 / (9-z);
        const spin = .05 * Math.cos(a) + wave*.86;
        const x = p.x * (speed + split) + (px*.27 + py*.18) * z + Math.sin(a)*.054;
        const y = p.y * speed + (py*.27 - px*.21) * z + Math.cos(a)*.09;
        let u = (x * Math.cos(spin) - y * Math.sin(spin)) * depth;
        let v = (x * Math.sin(spin) + y * Math.cos(spin)) * depth;
        if (playing && strength > .01) {
          const rx = u - cursorX, ry = v - cursorY;
          const force = strength * Math.max(0,1 - (rx*rx + ry*ry)/1.55) ** 3;
          u += (.95*rx - .36*ry)*force;
          v += (.95*ry + .36*rx)*force;
        }
        const d = p.r * depth * (1+wave*.45);
        if (d < .029) {
          ctx.fillStyle = p.kind ? "#a4cbff" : z > 0 ? "#2077ff" : "#0846bb";
          ctx.fillRect(u,v,d,d);
        } else {
          const w = p.blur ? d * 1.455 : d;
          ctx.drawImage(textures[p.blur][p.kind],u-w/2,v-w/2,w,w);
        }
      }
    }
    sprinkle(behind);
    for (const side of [-1,1]) {
      ctx.save();
      ctx.scale(side,1);
      ctx.translate(opening, side*split*.09);
      ctx.rotate((side === 1 ? .44 : .31)*split);
      ctx.drawImage(side === 1 ? blue : silver,0,-1.1,3.6,2.2);
      ctx.restore();
    }
    sprinkle(front);
  }
  Promise.all([silver,blue,...spheres].map(img => img.decode())).then(() => {
    textures.push(spheres, spheres.map(img => sprite(img,3)), spheres.map(img => sprite(img,8)));
    render = draw;
    draw(0,true,active && !paused);
    scene.classList.add("pronta");
    update();
  }).catch(() => { /* A composição em HTML permanece disponível. */ });
})();
