const $ = s => document.querySelector(s);
const esc = s => s.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const grid = $("#grid"), lb = $("#lb");
let list = [], idx = 0, filter = "Tout";

/* Textes issus de data.js */
$(".logo img").src = SITE.avatar;
/* Favicon rond (avatar rogné en cercle + fin contour cacao) */
const fav = document.querySelector("link[rel=icon]");
fav.href = SITE.avatar;                      // repli : avatar carré si le rognage échoue
const fi = new Image(); fi.crossOrigin = "anonymous";
fi.onload = () => { try {
  const S = 64, c = document.createElement("canvas"); c.width = c.height = S;
  const x = c.getContext("2d");
  x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2);
  x.save(); x.clip(); x.drawImage(fi, 0, 0, S, S); x.restore();
  x.lineWidth = 3; x.strokeStyle = "#2B1A12"; x.stroke();
  fav.type = "image/png"; fav.href = c.toDataURL("image/png");
} catch (e) {} };
fi.src = SITE.avatar;
$("#price").textContent = $("#price2").textContent = SITE.price + "€";
$("#dc").textContent = "@" + SITE.discord;
$("#yr").textContent = new Date().getFullYear();
{ /* « depuis +X ans » calculé depuis SITE.since */
  const [Y, M, D] = SITE.since.split("-").map(Number), now = new Date();
  let y = now.getFullYear() - Y;
  if (now < new Date(now.getFullYear(), M - 1, D)) y--;
  $("#since").textContent = y >= 2 ? `depuis +${y} ans` : y === 1 ? "depuis +1 an" : `depuis ${Y}`;
}
$("#marq").textContent = ("MINIATURES YOUTUBE ✦ " + SITE.name.toUpperCase() + " ✦ ").repeat(10);

const imgSrc = f => SITE.imgBase + encodeURIComponent(f);
let shown = 0;
const card = (m, i, d) => `<li class="card" style="--i:${d}"><button data-i="${i}" aria-label="Agrandir : ${esc(m.title)}">
    <span class="n">N°${String(i + 1).padStart(2, "0")}</span>${m.tag ? `<span class="tg">${esc(m.tag)}</span>` : ""}
    <img src="${imgSrc(m.file)}" data-f="${esc(m.file)}" alt="${esc(m.title)}" loading="lazy">
    <span class="cap"><b>${esc(m.title)}</b><i>par ${esc(m.creator)}</i></span></button></li>`;
function render(more) {
  if (!more) { list = MINIATURES.filter(m => filter === "Tout" || m.creator === filter); shown = 0; grid.innerHTML = ""; }
  const next = Math.min(list.length, shown + (SITE.perPage || 9));
  grid.insertAdjacentHTML("beforeend", list.slice(shown, next).map((m, k) => card(m, shown + k, k)).join(""));
  shown = next;
  const left = list.length - shown;
  $("#more").hidden = !left; $("#more").textContent = `Voir plus (+${left})`;
  $("#count").textContent = list.length;
}
$("#more").onclick = () => render(true);
grid.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.closest("li")?.classList.add("broken"); }, true);   // image absente → carte « introuvable »
grid.addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if (b) show(+b.dataset.i); });

/* Filtres par créateur (auto) */
const chips = $("#chips");
["Tout", ...new Set(MINIATURES.map(m => m.creator))].forEach(c => {
  const b = document.createElement("button");
  b.textContent = c; b.setAttribute("aria-pressed", c === filter);
  b.onclick = () => { filter = c; chips.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); render(); };
  chips.append(b);
});

/* Lightbox */
const lbi = lb.querySelector("img");
function show(i) {
  idx = (i + list.length) % list.length;
  const m = list[idx];
  lbi.src = imgSrc(m.file);
  lbi.alt = m.title;
  lb.querySelector("p b").textContent = m.title;
  lb.querySelector("p small").textContent = "par " + m.creator + (m.tag ? " · " + m.tag : "");
  if (!lb.open) lb.showModal();
}
lb.addEventListener("click", e => {
  const a = e.target.closest("[data-a]")?.dataset.a;
  if (a === "close" || e.target === lb) lb.close();
  if (a === "prev") show(idx - 1);
  if (a === "next") show(idx + 1);
});
addEventListener("keydown", e => { if (!lb.open) return; if (e.key === "ArrowLeft") show(idx - 1); if (e.key === "ArrowRight") show(idx + 1); });
let x0; lb.addEventListener("touchstart", e => x0 = e.touches[0].clientX, {passive:true});
lb.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) show(idx + (d < 0 ? 1 : -1)); });

/* Toast + copie du Discord */
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2200); }
$("#copy").onclick = () => navigator.clipboard.writeText(SITE.discord).then(() => toast("Pseudo copié ✓ Ajoute moi sur Discord"), () => toast("Discord : " + SITE.discord));

/* Avis clients */
$("#avis").hidden = !REVIEWS.length;
const reviewsHTML = REVIEWS.map((r, i) => `<li class="review${i % 2 ? " alt" : ""}">${r.extra ? `<span class="sticker">${esc(r.extra)}</span>` : ""}<blockquote>${esc(r.text)}</blockquote><cite>${r.avatar ? `<img class="av" src="${esc(r.avatar)}" alt="" width="52" height="52" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<span><b>${esc(r.author)}</b>${r.from ? `<small>${esc(r.from)}</small>` : ""}</span></cite></li>`).join("");

/* Avis : défilement INFINI (7 copies de la liste ; on se replace discrètement sur la liste du milieu)
   + sur PC, si ça déborde de l'écran, dérive lente et continue (pause au survol / au toucher) */
const rv = $("#reviews"), ra = $("#rarrows");
const SPEED = 28;                                                   // px/seconde (dérive PC)
const HOME = 3;                                                     // la liste « du milieu » parmi les 7
const fine = matchMedia("(hover: hover) and (pointer: fine)"), still = matchMedia("(prefers-reduced-motion: reduce)");
let loop = false, drifting = false, touching = false, setW = 0, pos = 0, last = 0, raf = 0, paused = false, onscreen = false, resumeT, wt, lastW = 0;

function norm(force) {                                              // se replace sur la liste du milieu (copies identiques → invisible)
  if (!loop || (touching && !force)) return 0;
  const sl = rv.scrollLeft, base = HOME * setW;
  const t = base + (((sl - base) % setW) + setW) % setW, d = t - sl;
  if (Math.abs(d) < 1) return 0;
  rv.style.scrollSnapType = "none";                                 // évite que l'accroche « rebondisse » pendant le saut
  rv.scrollLeft = t;
  requestAnimationFrame(() => { rv.style.scrollSnapType = ""; });
  return d;
}
function guard() {                                                  // urgence : on approche d'un bord, même en plein élan
  const sl = rv.scrollLeft, max = rv.scrollWidth - rv.clientWidth;
  if (sl < setW * .25 || sl > max - setW * .25) norm(true);
}
function tick(t) {
  raf = requestAnimationFrame(tick);
  const dt = Math.min(t - last, 64); last = t;
  if (paused) return;
  pos += SPEED * dt / 1000; rv.scrollLeft = pos; pos += norm();
}
function run() {
  cancelAnimationFrame(raf);
  if (drifting && onscreen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
}
function hold(ms) { paused = true; clearTimeout(resumeT); if (ms) resumeT = setTimeout(resume, ms); }
function resume() { paused = false; pos = rv.scrollLeft; }

function setupReviews() {
  lastW = innerWidth;
  rv.innerHTML = reviewsHTML;
  const n = rv.children.length;
  // boucle si ça déborde (PC) OU, sur téléphone, dès qu'il y a au moins 2 avis (même si sur PC ça tiendrait à l'écran)
  loop = n > 1 && (rv.scrollWidth > rv.clientWidth + 4 || matchMedia("(max-width: 700px)").matches);
  ra.hidden = !loop;
  if (loop) {
    const copies = Array.from({ length: 6 }, () => [...rv.children].slice(0, n).map(el => { const c = el.cloneNode(true); c.setAttribute("aria-hidden", "true"); return c; }));
    rv.prepend(...copies.slice(0, HOME).flat()); rv.append(...copies.slice(HOME).flat());
    setW = rv.children[n].offsetLeft - rv.children[0].offsetLeft;
    rv.scrollLeft = HOME * setW;
  }
  drifting = loop && fine.matches && !still.matches;
  rv.classList.toggle("loop", loop); rv.classList.toggle("drift", drifting);
  resume(); run();
}
rv.addEventListener("scroll", () => { guard(); clearTimeout(wt); wt = setTimeout(norm, 150); }, { passive: true });
rv.addEventListener("scrollend", () => norm());
const untouch = () => { touching = false; clearTimeout(wt); wt = setTimeout(norm, 150); };
rv.addEventListener("touchstart", () => { touching = true; }, { passive: true });
rv.addEventListener("touchend", untouch, { passive: true });
rv.addEventListener("touchcancel", untouch, { passive: true });
rv.addEventListener("mouseenter", () => hold());
rv.addEventListener("mouseleave", resume);
rv.addEventListener("wheel", () => hold(2500), { passive: true });
rv.addEventListener("pointerdown", () => hold(3000));
rv.addEventListener("keydown", () => hold(4000));
ra.onclick = e => { const b = e.target.closest("button"); if (!b) return; hold(3500); rv.scrollBy({ left: +b.dataset.d * rv.clientWidth * .8, behavior: "smooth" }); };
new IntersectionObserver(([e]) => { onscreen = e.isIntersecting; run(); }).observe(rv);
document.addEventListener("visibilitychange", run);
let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth !== lastW) setupReviews(); }, 200); });
setupReviews();

/* Compteur de vues : monte de 0 à SITE.views quand il apparaît à l'écran (une seule fois) */
{
  const el = $("#views"), v = SITE.views;
  const [u, s] = v >= 1e6 ? [1e6, "M"] : v >= 1e3 ? [1e3, "K"] : [1, ""];
  const t = Math.round(v / u * 10) / 10, dec = Number.isInteger(t) ? 0 : 1;
  const fmt = n => n.toFixed(dec).replace(".", ",") + s;
  el.textContent = fmt(t);
  $(".views").setAttribute("aria-label", "+" + fmt(t) + " vues générées");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = fmt(0);
    new IntersectionObserver((es, ob) => es.forEach(e => {
      if (!e.isIntersecting) return;
      ob.disconnect();
      const t0 = performance.now() + 350, D = 1800;
      const tick = now => {
        const p = Math.max(0, Math.min((now - t0) / D, 1));
        el.textContent = fmt(t * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }), { threshold: .5 }).observe(el);
  }
}

render();

/* Menu burger (mobile) */
const bar = $(".bar"), bt = $(".burger");
const setMenu = o => { bar.classList.toggle("open", o); bt.setAttribute("aria-expanded", o); bt.setAttribute("aria-label", o ? "Fermer le menu" : "Ouvrir le menu"); };
bt.onclick = () => setMenu(!bar.classList.contains("open"));
$("#menu").addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("click", e => { if (!bar.contains(e.target)) setMenu(false); });
addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });