const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const grid = $("#grid"), lb = $("#lb");
let list = [], idx = 0, filter = "Tout";

/* Langue : les textes anglais fixes sont dans les attributs data-en de index.html */
const EN = document.documentElement.lang === "en";
const L = (fr, en) => EN ? en : fr;
const titleOf = m => (EN && m.titleEn) || m.title;
const tagOf = m => !EN || !m.tag ? m.tag : m.tagEn || { "Entraînement": "Practice", "Vidéo Non Sortie": "Unreleased video" }[m.tag] || m.tag;
if (EN) {
  document.querySelectorAll("[data-en]").forEach(e => e.innerHTML = e.dataset.en);
  document.querySelectorAll("[data-en-label]").forEach(e => e.setAttribute("aria-label", e.dataset.enLabel));
  document.title = "chocolatEnPoudre — Thumbnail designer";
  $('meta[name="description"]').content = "Thumbnails that actually work.";
}

/* Textes issus de data.js */
const sized = (u, n) => u.replace(/([?&]size=)\d+/, (_, p) => p + n).replace(/=s\d+(?=-|$)/, "=s" + n);   // Discord (?size=) et YouTube (=s160-…) : on demande la bonne taille
const av = px => sized(SITE.avatar, px);   // demande à Discord la bonne taille (le logo fait 32 px)
$(".logo img").src = av(64);
/* Favicon rond (avatar rogné en cercle + fin contour cacao) */
const fav = document.querySelector("link[rel=icon]");
fav.href = av(64);                      // repli : avatar carré si le rognage échoue
const fi = new Image(); fi.crossOrigin = "anonymous";
fi.onload = () => { try {
  const S = 64, c = document.createElement("canvas"); c.width = c.height = S;
  const x = c.getContext("2d");
  x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2);
  x.save(); x.clip(); x.drawImage(fi, 0, 0, S, S); x.restore();
  x.lineWidth = 3; x.strokeStyle = "#2B1A12"; x.stroke();
  fav.type = "image/png"; fav.href = c.toDataURL("image/png");
} catch (e) {} };
fi.src = av(64);
$("#price").textContent = $("#price2").textContent = L(SITE.price + "€", "€" + SITE.price);
$("#dc").textContent = "@" + SITE.discord;
$("#yr").textContent = new Date().getFullYear();
{ /* « depuis +X ans » calculé depuis SITE.since */
  const [Y, M, D] = SITE.since.split("-").map(Number), now = new Date();
  let y = now.getFullYear() - Y;
  if (now < new Date(now.getFullYear(), M - 1, D)) y--;
  $("#since").textContent = y >= 2 ? L(`depuis +${y} ans`, `for ${y}+ years`) : y === 1 ? L("depuis +1 an", "for 1+ year") : L(`depuis ${Y}`, `since ${Y}`);
}
{ /* Bande qui défile : phrases de BAND (data.js) ; {price} et {views} remplacés */
  const k = v => { const [u, s] = v >= 1e6 ? [1e6, "M"] : v >= 1e3 ? [1e3, "K"] : [1, ""]; return String(Math.round(v / u * 10) / 10).replace(".", L(",", ".")) + s; };
  const items = typeof BAND !== "undefined" ? BAND : ["Miniatures YouTube", "{price}€ la miniature", "Retours illimités", "{views} vues générées", "Paiement PayPal", "Modifs possibles après paiement"];
  const marq = $("#marq");
  marq.innerHTML = items.map(x => typeof x === "string" ? x : (EN && x.en) || x.fr).map(t => `<span>${esc(t.replace("{price}", SITE.price).replace("{views}", "+" + k(SITE.views)))}</span>`).join("").repeat(6);
  if ("ResizeObserver" in window) new ResizeObserver(([e]) => { marq.style.animationDuration = Math.max(20, e.contentRect.width / 2 / 90) + "s"; }).observe(marq);   // ~90 px/s, sans lire la mise en page
}

const imgSrc = f => SITE.imgBase + encodeURIComponent(SITE.imgExt ? f.replace(/\.\w+$/, "." + SITE.imgExt) : f);   // imgExt (facultatif) : ex. "webp" après conversion
const PX = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const loadImg = im => { if (im.dataset.srcset) im.srcset = im.dataset.srcset; im.src = im.dataset.src; im.removeAttribute("data-src"); im.removeAttribute("data-srcset"); };
const variant = (f, w) => SITE.imgBase + encodeURIComponent(f.replace(/\.\w+$/, "")) + "." + w + ".webp";   // NOM.480.webp
const imgSet = f => (SITE.imgWidths || []).map(w => variant(f, w) + " " + w + "w").concat(imgSrc(f) + " " + (SITE.imgFull || 1270) + "w").join(", ");
const SIZES = "(min-width:1200px) 30vw, (min-width:640px) 46vw, 92vw";                                       // largeur réelle d'une carte selon l'écran
const lazy = "IntersectionObserver" in window ? new IntersectionObserver((es, ob) => es.forEach(e => {   // charge une image seulement quand elle approche de l'écran
  if (!e.isIntersecting) return;
  loadImg(e.target); ob.unobserve(e.target);
}), { rootMargin: "300px 0px" }) : null;
const lazyLoad = () => grid.querySelectorAll("img[data-src]").forEach(im => lazy ? lazy.observe(im) : loadImg(im));
let shown = 0;
const card = (m, i, d) => `<li class="card" style="--i:${d}"><button data-i="${i}" aria-label="${L("Agrandir : ", "Enlarge: ")}${esc(titleOf(m))}">
    <span class="n">${L("N°", "No.")}${String(i + 1).padStart(2, "0")}</span>${m.tag ? `<span class="tg">${esc(tagOf(m))}</span>` : ""}
    <img src="${PX}" data-src="${imgSrc(m.file)}"${(SITE.imgWidths || []).length ? ` data-srcset="${imgSet(m.file)}" sizes="${SIZES}"` : ""} data-f="${esc(m.file)}" alt="${esc(titleOf(m))}" decoding="async">
    <span class="cap"><b>${esc(titleOf(m))}</b><i>${L("par", "by")} ${esc(m.creator)}</i></span></button></li>`;
function render(more) {
  if (!more) { list = MINIATURES.filter(m => filter === "Tout" || m.creator === filter); shown = 0; grid.innerHTML = ""; }
  const next = Math.min(list.length, shown + (SITE.perPage || 9));
  grid.insertAdjacentHTML("beforeend", list.slice(shown, next).map((m, k) => card(m, shown + k, k)).join(""));
  shown = next; lazyLoad();
  const left = list.length - shown;
  $("#more").hidden = !left; $("#more").textContent = L(`Voir plus (+${left})`, `Show more (+${left})`);
  $("#count").textContent = list.length;
}
$("#more").onclick = () => render(true);
const orig = f => SITE.imgBase + encodeURIComponent(f);                // fichier d'origine (ex. .png) si la version convertie (.webp) n'existe pas
grid.addEventListener("error", e => {
  const im = e.target; if (im.tagName !== "IMG") return;
  if (im.hasAttribute("srcset")) { im.removeAttribute("srcset"); im.removeAttribute("sizes"); im.src = imgSrc(im.dataset.f); }   // version réduite absente → taille pleine
  else if (SITE.imgExt && !im.dataset.r) { im.dataset.r = 1; im.src = orig(im.dataset.f); }
  else im.closest("li")?.classList.add("broken");                     // image absente → carte « introuvable »
}, true);
grid.addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if (b) show(+b.dataset.i); });

/* Filtres par créateur (auto) */
const chips = $("#chips");
["Tout", ...new Set(MINIATURES.map(m => m.creator).filter(Boolean))].forEach(c => {
  const b = document.createElement("button");
  b.textContent = c === "Tout" ? L("Tout", "All") : c; b.setAttribute("aria-pressed", c === filter);
  b.onclick = () => { filter = c; chips.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); render(); chips.scrollTo?.({ left: b.offsetLeft - chips.offsetLeft - (chips.clientWidth - b.offsetWidth) / 2, behavior: "smooth" }); };   // mobile : la chaîne choisie revient au centre
  chips.append(b);
});

/* Lightbox */
const lbi = lb.querySelector("img");
lbi.onerror = () => { const f = list[idx]?.file; if (SITE.imgExt && f && !lbi.dataset.r) { lbi.dataset.r = 1; lbi.src = orig(f); } };
function show(i) {
  idx = (i + list.length) % list.length;
  const m = list[idx];
  lbi.dataset.r = ""; lbi.src = imgSrc(m.file);
  lbi.alt = titleOf(m);
  lb.querySelector("p b").textContent = titleOf(m);
  lb.querySelector("p small").textContent = L("par ", "by ") + m.creator + (m.tag ? " · " + tagOf(m) : "");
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
$("#copy").onclick = () => (navigator.clipboard?.writeText(SITE.discord) ?? Promise.reject()).then(() => toast(L("Pseudo copié ✓ Ajoute-moi sur Discord", "Username copied ✓ Add me on Discord")), () => toast(L("Discord : ", "Discord: ") + SITE.discord));

/* Avis clients */
$("#avis").hidden = !REVIEWS.length;
const reviewsHTML = REVIEWS.map((r, i) => `<li class="review${i % 2 ? " alt" : ""}">${r.extra ? `<span class="sticker">${esc(r.extra)}</span>` : ""}<blockquote>${esc(EN && r.en ? r.en : r.text)}</blockquote><cite>${r.avatar ? `<img class="av" src="${esc(sized(r.avatar, 128))}" srcset="${esc(sized(r.avatar, 64))} 1x, ${esc(sized(r.avatar, 128))} 2x" alt="" width="52" height="52" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<span><b>${esc(r.author)}</b>${r.from ? `<small>${esc(r.from)}</small>` : ""}${EN && r.en ? `<small class="tr">translated from French</small>` : ""}</span></cite></li>`).join("");

/* Avis : défilement INFINI (7 copies de la liste ; on se replace discrètement sur la liste du milieu)
   + si ça déborde de l'écran (PC et téléphone), défilement lent et continu (pause au survol / au doigt) */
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
  if (paused || touching) return;
  pos += SPEED * dt / 1000; rv.scrollLeft = pos; pos += norm();
}
function run() {
  cancelAnimationFrame(raf);
  if (drifting && onscreen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
}
function hold(ms) { paused = true; clearTimeout(resumeT); if (ms) resumeT = setTimeout(() => { if (!(fine.matches && rv.matches(":hover")) && !rv.matches(":focus-visible")) resume(); }, ms); }
function resume() { paused = false; pos = rv.scrollLeft; }

function setupReviews(fresh) {
  lastW = innerWidth;
  if (fresh) rv.innerHTML = reviewsHTML;                            // 1er appel : la liste d'origine est déjà posée
  const n = rv.children.length;
  const step = n > 1 ? rv.children[1].offsetLeft - rv.children[0].offsetLeft : 0;   // largeur d'un avis + espace
  // boucle si ça déborde (PC) OU, sur téléphone, dès qu'il y a au moins 2 avis (même si sur PC ça tiendrait à l'écran)
  loop = n > 1 && step > 0 && (rv.scrollWidth > rv.clientWidth + 4 || matchMedia("(max-width: 700px)").matches);
  ra.hidden = !loop;
  if (loop) {
    const copies = Array.from({ length: 6 }, () => [...rv.children].slice(0, n).map(el => { const c = el.cloneNode(true); c.setAttribute("aria-hidden", "true"); return c; }));
    rv.prepend(...copies.slice(0, HOME).flat()); rv.append(...copies.slice(HOME).flat());
    setW = n * step;
    rv.scrollLeft = HOME * setW;
  }
  drifting = loop && !still.matches;
  rv.classList.toggle("loop", loop); rv.classList.toggle("drift", drifting);
  resume(); run();
}
rv.addEventListener("scroll", () => { guard(); clearTimeout(wt); wt = setTimeout(norm, 150); }, { passive: true });
rv.addEventListener("scrollend", () => norm());
const untouch = () => { touching = false; clearTimeout(wt); wt = setTimeout(norm, 150); hold(2500); };   // repart 2,5 s après le doigt
rv.addEventListener("touchstart", () => { touching = true; }, { passive: true });
rv.addEventListener("touchend", untouch, { passive: true });
rv.addEventListener("touchcancel", untouch, { passive: true });
rv.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hold(); });   // souris seulement : sur téléphone un tap ne doit pas figer
rv.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") resume(); });
const sec = $("#avis");                                              // clavier : on fige la dérive tant que le focus est dans la section
sec.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) hold(); });   // navigation au clavier uniquement
sec.addEventListener("focusout", () => { if (!(fine.matches && rv.matches(":hover"))) resume(); });
rv.addEventListener("wheel", () => hold(2500), { passive: true });
rv.addEventListener("pointerdown", () => hold(3000));
rv.addEventListener("keydown", () => hold(4000));
ra.onclick = e => {                                                 // une flèche = exactement un avis (largeur d'un avis + espace), calé sur le bord
  const btn = e.target.closest("button"); if (!btn) return;
  hold(3500);
  const step = rv.children[1] ? rv.children[1].offsetLeft - rv.children[0].offsetLeft : rv.clientWidth;
  if (!step) return;
  const f = rv.scrollLeft / step;                                   // position actuelle, en nombre d'avis
  const i = +btn.dataset.d > 0 ? Math.floor(f + .02) + 1 : Math.ceil(f - .02) - 1;
  rv.scrollTo({ left: i * step, behavior: "smooth" });
};
new IntersectionObserver(([e]) => { onscreen = e.isIntersecting; run(); }).observe(rv);
document.addEventListener("visibilitychange", run);
let started = false, rt;
addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (started && innerWidth !== lastW) setupReviews(true); }, 200); });
rv.innerHTML = reviewsHTML;                                         // liste d'origine posée tout de suite, sans aucune mesure
new IntersectionObserver((es, ob) => {                              // boucle + dérive : montées seulement quand la section approche de l'écran
  if (es.some(e => e.isIntersecting)) { ob.disconnect(); started = true; setupReviews(); }
}, { rootMargin: "600px 0px" }).observe($("#avis"));

/* Compteur de vues : monte de 0 à SITE.views quand il apparaît à l'écran (une seule fois) */
{
  const el = $("#views"), v = SITE.views;
  const [u, s] = v >= 1e6 ? [1e6, "M"] : v >= 1e3 ? [1e3, "K"] : [1, ""];
  const t = Math.round(v / u * 10) / 10, dec = Number.isInteger(t) ? 0 : 1;
  const fmt = n => n.toFixed(dec).replace(".", L(",", ".")) + s;
  el.textContent = fmt(t);
  $(".views").setAttribute("aria-label", "+" + fmt(t) + L(" vues générées", " views generated"));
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
const setMenu = o => { bar.classList.toggle("open", o); bt.setAttribute("aria-expanded", o); bt.setAttribute("aria-label", o ? L("Fermer le menu", "Close menu") : L("Ouvrir le menu", "Open menu")); };
bt.onclick = () => setMenu(!bar.classList.contains("open"));
$("#menu").addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("click", e => { if (!bar.contains(e.target)) setMenu(false); });
addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
if (EN) bt.setAttribute("aria-label", "Open menu");

/* Bouton FR / EN : on retient le choix, on recharge dans la langue voulue au même endroit de la page */
document.querySelectorAll(".lang button").forEach(b => {
  const on = b.dataset.l === L("fr", "en");
  b.setAttribute("aria-pressed", on);
  b.onclick = () => {
    if (on) return;
    try { localStorage.setItem("lang", b.dataset.l); sessionStorage.setItem("y", scrollY); } catch (e) {}
    const u = new URL(location.href); u.searchParams.set("lang", b.dataset.l); location.replace(u.href);
  };
});
try { const y = sessionStorage.getItem("y"); if (y !== null) { sessionStorage.removeItem("y"); scrollTo({ top: +y, behavior: "instant" }); } } catch (e) {}
document.documentElement.classList.remove("wait");
