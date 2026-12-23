import { FLOWERS, MONTHS, nextSow, today, addDays, life } from "./data.js";
import { windy } from "./wind.js";
import { makeGarden } from "./garden.js";
const $ = s => document.querySelector(s), body = document.body, KEY = "twelve-packets", by = Object.fromEntries(FLOWERS.map(f => [f.id, f]));
let sown = {}; try { sown = JSON.parse(localStorage.getItem(KEY))?.sown || {}; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ sown })); } catch {} };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, nice = d => `${d.getDate()} ${MONTHS[d.getMonth()]}`, on = id => new Date(sown[id] + "T12:00");
const canNow = f => f.sow.includes(today().getMonth() + 1);
const wide = matchMedia("(min-width: 861px)"), still = matchMedia("(prefers-reduced-motion: reduce)");

// ---- packets ----
const rack = $(".rack"); let order = [...FLOWERS], active = "antirrhinum";
FLOWERS.forEach(f => { const li = document.createElement("li"); li.className = "strip"; li.dataset.id = f.id; li.dataset.flower = f.id;
  li.innerHTML = `<a href="#/${f.id}"><span class="pic"><img src="photos/${f.id}-1-s.webp" alt="" style="object-position:${f.fx[0] * 100}% 50%"></span><span class="tab"><svg class="tick" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${f.tab}</span><span class="go" aria-hidden="true">Open packet</span></span><span class="vh">${f.name}</span></a>`;
  li.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && wide.matches) choose(f.id); }); li.firstChild.addEventListener("focus", () => wide.matches && choose(f.id)); rack.append(li); });
const strip = id => rack.querySelector(`[data-id="${id}"]`);
function line(f) {
  if (sown[f.id]) { const l = life(f, on(f.id)); return `Sown on ${nice(on(f.id))}. Look for ${f.herb ? "the first leaves to pick" : "the first flowers"} around ${nice(l.first)}.`; }
  if (canNow(f)) return `You can sow it this month. ${f.herb ? "Leaves to pick" : "Flowers"} by about ${MONTHS[life(f, today()).first.getMonth()]}.`;
  return `Wait for warmer soil. Sow it from ${MONTHS[nextSow(f).getMonth()]}, for flowers by about ${MONTHS[life(f, nextSow(f)).first.getMonth()]}.`;
}
function layout() {
  order.forEach((f, i) => { const s = strip(f.id), im = s.querySelector("img"); s.classList.toggle("on", f.id === active && wide.matches); s.classList.toggle("sown", !!sown[f.id]); s.style.zIndex = i; });
  if (!wide.matches) { FLOWERS.forEach(f => { const s = strip(f.id); s.style.transform = s.style.width = ""; s.querySelector("img").style.transform = ""; }); order.forEach(f => rack.append(strip(f.id))); return; }
  const W = rack.clientWidth, big = Math.max(280, Math.min(520, W * .3)), w = (W - big) / (order.length - 1); let x = 0;
  order.forEach(f => { const s = strip(f.id), a = f.id === active, vis = a ? big : w; s.style.width = big + 1 + "px"; s.style.transform = `translateX(${x}px)`; s.querySelector("img").style.transform = a ? "none" : `translateX(${(w - big) / 2}px)`; x += vis; });
}
function choose(id) { active = id; if (view === "packets") { const f = by[id]; if (wide.matches) { body.dataset.flower = id; $(".band h1").textContent = f.name; $(".band p").textContent = line(f); } else intro(); } layout(); }
function intro() { const n = FLOWERS.filter(f => sown[f.id]).length, c = FLOWERS.filter(f => canNow(f) && !sown[f.id]).length; body.dataset.flower = "poppy"; $(".band h1").textContent = n === 12 ? "All twelve are sown" : n ? `${n} sown, ${12 - n} to go` : "Twelve packets to sow"; $(".band p").textContent = c ? `${c} of them can go in the soil this month.` : "Nothing to sow this month."; }
document.querySelectorAll("[data-sort]").forEach(b => b.addEventListener("click", () => { const k = b.dataset.sort; document.querySelectorAll("[data-sort]").forEach(o => o.setAttribute("aria-pressed", o === b)); order = [...FLOWERS]; if (k === "height") order.sort((a, b) => a.cm[1] - b.cm[1] || a.cm[0] - b.cm[0]); if (k === "sow") order.sort((a, b) => !!sown[a.id] - !!sown[b.id] || nextSow(a) - nextSow(b) || a.bloom[0] - b.bloom[0]); rack.classList.add("swap"); setTimeout(() => { layout(); rack.offsetWidth; rack.classList.remove("swap"); }, still.matches ? 0 : 180); }));

// ---- one packet ----
const wind = windy($(".stage canvas")); let shot = 1, openId = null;
const tall = cm => cm < 30 ? "ankle-high" : cm < 65 ? "knee-high" : cm < 110 ? "waist-high" : cm < 190 ? "head-high" : "taller than you";
function show(n) { shot = n; const f = by[openId], im = $(".stage img"); im.src = `photos/${f.id}-${n}${wind ? "-s" : ""}.webp`; im.alt = `${f.name} in flower`; im.style.objectPosition = `${f.fx[n - 1] * 100}% 50%`; wind?.show(`photos/${f.id}-${n}.webp`, f.fx[n - 1]); document.querySelectorAll(".shots button").forEach((b, i) => b.setAttribute("aria-pressed", i + 1 === n)); }
function packet(id) {
  openId = id; active = id; const f = by[id], m = today().getMonth() + 1; body.dataset.flower = id;
  $(".facts h1").textContent = f.name; $(".latin").textContent = `${f.latin}, sold as ${f.packet}`; $(".say").textContent = f.say;
  $(".nums").innerHTML = [["Seeds in the packet", f.seeds], [`Height, ${f.cm[1] > 190 ? "" : "up to "}${tall(f.cm[1])}`, f.cm[0] ? `${f.cm[0]}–${f.cm[1]} cm` : `to ${f.cm[1]} cm`], [f.herb ? "Days to first leaves" : f.est ? "Days to flower, roughly" : "Days to flower", `${f.bloom[0]}–${f.bloom[1]}`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
  $(".year").innerHTML = MONTHS.map((n, i) => `<li class="${f.sow.includes(i + 1) ? "can" : ""} ${i + 1 === m ? "now" : ""}"><i></i><span aria-hidden="true">${n[0]}</span><span class="vh">${n}${f.sow.includes(i + 1) ? ", good for sowing" : ""}</span></li>`).join("");
  $(".how").textContent = `${f.how}. Seedlings show in ${f.sprout[0]} to ${f.sprout[1]} days.${canNow(f) && [12, 1].includes(m) ? " October is the ideal month. Nights are cold now, so start it in a pot by a sunny window." : ""}`;
  $(".shots").innerHTML = [1, 2, 3].map(n => `<button type="button" aria-label="Photo ${n}"><img src="photos/${id}-${n}-s.webp" alt=""></button>`).join(""); document.querySelectorAll(".shots button").forEach((b, i) => b.addEventListener("click", () => show(i + 1)));
  const i = order.indexOf(f), p = order[(i + 11) % 12], n = order[(i + 1) % 12]; $(".prev").href = `#/${p.id}`; $(".prev").textContent = `Back to ${p.name}`; $(".prev").setAttribute("aria-label", `Previous packet: ${p.name}`); $(".next").href = `#/${n.id}`; $(".next").textContent = `Next, ${n.name}`; $(".next").setAttribute("aria-label", `Next packet: ${n.name}`);
  sowState(); show(1); scrollTo(0, 0);
}
function sowState() { const f = by[openId], s = sown[openId], b = $(".sow"); b.textContent = s ? "Not sown after all" : "I’ve sown this"; b.className = s ? "link sow" : "main sow"; $(".date").hidden = !s; $(".status").textContent = line(f); if (s) { $(".date input").value = s; $(".date input").max = iso(today()); } }
$(".sow").addEventListener("click", () => { sown[openId] ? delete sown[openId] : sown[openId] = iso(today()); save(); sowState(); });
$(".date input").addEventListener("change", e => { if (e.target.value) { sown[openId] = e.target.value; save(); $(".status").textContent = line(by[openId]); } });
let sx = null; $(".stage").addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" && !e.target.closest("button")) sx = e.clientX; }); addEventListener("pointerup", e => { if (sx !== null && Math.abs(e.clientX - sx) > 70) location.hash = $(e.clientX < sx ? ".next" : ".prev").getAttribute("href"); sx = null; }); addEventListener("pointercancel", () => sx = null);

// ---- garden ----
const plots = $(".plots"); plots.innerHTML = FLOWERS.map(f => `<li><a href="#/${f.id}" data-id="${f.id}" aria-label="${f.name}, open packet"><span>${f.tab}</span></a></li>`).join("");
const garden = makeGarden($(".garden canvas"), plots), range = $(".scrub input"), play = $(".play"); let run = 0;
function tell(d) { garden.set(d); const n = garden.inFlower(d), g = garden.growing(d), when = garden.date(d); range.value = d; range.setAttribute("aria-valuetext", `${nice(when)}, ${n.length} in flower`); $(".when h1").textContent = nice(when); $(".when p").textContent = n.length ? `${n.length} in flower${g ? `, ${g} still growing` : ""}` : g ? `${g} growing, none in flower yet` : d < 25 ? "Seeds in the soil" : "Resting"; }
const halt = () => { cancelAnimationFrame(run); run = 0; play.textContent = "Grow"; };
function grow(from, to) { halt(); if (garden.still) return tell(to); play.textContent = "Pause"; let d = from, last = performance.now(); const step = n => { d += (n - last) / 1000 * 30; last = n; tell(Math.min(to, d)); if (d < to) run = requestAnimationFrame(step); else halt(); }; run = requestAnimationFrame(step); }
play.addEventListener("click", () => run ? halt() : grow(+range.value >= 364 ? 0 : +range.value, 364)); range.addEventListener("input", () => { halt(); tell(+range.value); });
$(".months").innerHTML = Array.from({ length: 13 }, (_, i) => `<li>${MONTHS[(today().getMonth() + i) % 12].slice(0, 3)}</li>`).join("");

// ---- moving between views ----
let view = "";
function render() {
  const id = location.hash.replace(/^#\/?/, ""), next = by[id] ? "packet" : id === "garden" ? "garden" : "packets"; halt(); if (next !== "packet") wind?.stop(); garden.stop(); view = next; body.dataset.view = next;
  for (const v of ["packets", "packet", "garden"]) $(`.${v}`).hidden = v !== next; $(".sort").hidden = next !== "packets";
  document.querySelectorAll(".bar nav a").forEach(a => a.dataset.go === (next === "garden" ? "garden" : "packets") ? a.setAttribute("aria-current", next === "packet" ? "true" : "page") : a.removeAttribute("aria-current"));
  document.title = next === "packet" ? `${by[id].name}, Twelve Packets` : next === "garden" ? "Garden, Twelve Packets" : "Twelve Packets";
  if (next === "packet") { packet(id); wind?.start(); } else if (next === "garden") { garden.start(sown); grow(0, garden.peak()); } else choose(active);
}
let first = true; function go() {
  const id = location.hash.replace(/^#\/?/, ""), from = view === "packets" && by[id] ? strip(id).querySelector(".pic") : null;
  if (first || still.matches || !document.startViewTransition || !(from || (view === "packet" && !id))) { first = false; render(); return; }
  if (from) from.style.viewTransitionName = "photo"; const tr = document.startViewTransition(() => { if (from) from.style.viewTransitionName = ""; render(); if (!id) strip(active).querySelector(".pic").style.viewTransitionName = "photo"; }); tr.finished.finally(() => rack.querySelectorAll(".pic").forEach(p => p.style.viewTransitionName = "")); tr.ready.catch(() => {});
}
addEventListener("hashchange", go); addEventListener("resize", () => { if (view === "packets") choose(active); if (view === "garden") garden.size(); });
addEventListener("keydown", e => { if (view !== "packet" || e.target.matches("input") || $(".about").open) return; if (e.key === "ArrowRight") location.hash = $(".next").getAttribute("href"); if (e.key === "ArrowLeft") location.hash = $(".prev").getAttribute("href"); if (e.key === "Escape") location.hash = "#/"; });

// ---- about and credits ----
const about = $(".about"); $(".about-open").addEventListener("click", async () => { const ul = about.querySelector("ul"); if (!ul.children.length) { try { const list = await (await fetch("credits.json")).json(); ul.append(...list.map(p => { const li = document.createElement("li"), a = document.createElement("a"); a.href = p.page; a.textContent = `${by[p.id].name} ${p.n}`; a.rel = "noopener"; a.target = "_blank"; li.append(a, `, ${p.by} (${p.lic})`); return li; })); } catch { ul.textContent = "The credits did not load. Try again in a moment."; } } about.showModal(); });
about.querySelector("button").addEventListener("click", () => about.close()); about.addEventListener("click", e => { if (e.target === about) about.close(); });
go();
