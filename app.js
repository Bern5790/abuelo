/* ============================================================
   EL ABUELO DE LAS GANGAS
   ------------------------------------------------------------
   Lo único que se toca a mano está aquí arriba, en CONFIG.
   El catálogo se carga de productos.json, que genera
   panel-web.html desde la exportación de Panel de Ventas.
   ============================================================ */

const CONFIG = {

  /* Tu WhatsApp: 34 + número, sin espacios ni guiones */
  telefono: "34691078885",

  /* Mensaje por defecto de los botones generales */
  mensaje: "Hola, te escribo desde la web. Me interesa un producto del catálogo.",

  /* Etiqueta que aparece sobre la foto según el estado del producto.
     Si no vendes producto con marcas, no uses la C. */
  etiquetas: {
    A: "Nuevo sin usar",
    B: "Revisado y probado",
    C: "Con detalle, más barato"
  },

  /* Cuántas ofertas salen en el carrusel del hero */
  ofertasEnPortada: 3
};

/* ---- Catálogo de ejemplo: se usa solo si no existe productos.json ---- */
const DEMO = [
  {ref:"EA-0001", nombre:"Mesas nido de roble (pack de 2)", cat:"Muebles",  estado:"A", tienda:129, precio:59,  img:"img/mesas-nido.webp",   detalle:"75 × 45 × 42 cm y 55 × 35 × 38 cm · Sin montar, tornillería completa"},
  {ref:"EA-0002", nombre:"Caseta de jardín 2 × 3 m",        cat:"Jardín",   estado:"A", tienda:219, precio:99,  img:"img/caseta-jardin.webp", detalle:"200 × 300 × 200 cm · Lona impermeable · Anclajes incluidos"},
  {ref:"EA-0003", nombre:"Escritorio esquinero en L",       cat:"Muebles",  estado:"A", tienda:185, precio:85,  img:"img/escritorio-l.jpg",     detalle:"150 × 138 × 75 cm · Acero negro · Tornillería completa"},
  {ref:"EA-0004", nombre:"Cocinita de madera XL",           cat:"Juguetes", estado:"A", tienda:119, precio:55,  img:"",                       detalle:"100 cm de alto · A partir de 3 años · Caja sin abrir"},
  {ref:"EA-0005", nombre:"Barbacoa de carbón con tapa",     cat:"Jardín",   estado:"B", tienda:129, precio:59,  img:"",                       detalle:"Ø 57 cm · Con ruedas y termómetro · Parrilla esmaltada"},
  {ref:"EA-0006", nombre:"Coche eléctrico 12V con mando",   cat:"Juguetes", estado:"B", tienda:249, precio:119, img:"",                       detalle:"108 × 62 cm · Batería y cargador probados · 2 plazas"}
];

/* ============================================================
   FUNCIONAMIENTO INTERNO
   ============================================================ */

let PRODUCTOS = DEMO;
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const eur = n => Number(n).toLocaleString("es-ES", {maximumFractionDigits:0}) + " €";
const slug = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
                    .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const esc = s => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");

function enlaceWA(texto){
  const tel = String(CONFIG.telefono).replace(/[^0-9]/g,"");
  if(!tel) return "#dudas";
  return "https://wa.me/" + tel + "?text=" + encodeURIComponent(texto || CONFIG.mensaje);
}

function ponerEnlacesWA(raiz = document){
  raiz.querySelectorAll("[data-wa]").forEach(a => {
    a.href = enlaceWA(a.dataset.wa || CONFIG.mensaje);
    a.target = "_blank"; a.rel = "noopener";
  });
}

/* ---------- carga del catálogo ---------- */
async function cargarCatalogo(){
  try{
    const r = await fetch("productos.json", {cache:"no-store"});
    if(!r.ok) throw new Error(r.status);
    const d = await r.json();
    const items = Array.isArray(d) ? d : (d.items || []);
    if(items.length) PRODUCTOS = items.map(p => {
      const principal = p.img === undefined ? ("fotos/" + p.ref + ".jpg") : p.img;
      /* imgs es la galería; si no viene, se usa la foto principal sola */
      const galeria = Array.isArray(p.imgs) && p.imgs.length ? p.imgs
                    : (principal ? [principal] : []);
      return {
        ref:     p.ref || "",
        nombre:  p.nombre || p.titulo || "",
        cat:     p.cat || "Otros",
        estado:  p.estado || p.grado || "A",
        tienda:  Number(p.tienda ?? p.pTienda) || 0,
        precio:  Number(p.precio) || 0,
        img:     galeria[0] || "",
        imgs:    galeria,
        detalle: [p.medidas ? p.medidas + " cm" : "", p.detalle || p.desc || ""]
                   .filter(Boolean).join(" · ")
      };
    });
  }catch(e){
    console.warn("productos.json no disponible; se muestran los ejemplos:", e);
  }
  /* los ejemplos también necesitan el array */
  PRODUCTOS = PRODUCTOS.map(p => p.imgs ? p : {...p, imgs: p.img ? [p.img] : []});
}

/* ---------- foto o marcador ---------- */
function marcadorFoto(){
  const d = document.createElement("div");
  d.className = "ficha-foto-vacia";
  d.textContent = "Foto pendiente";
  return d;
}
window.marcadorFoto = marcadorFoto;

/* ---------- galería de una ficha ---------- */
function galeria(p, i){
  if(!p.imgs.length) return `<div class="ficha-foto-vacia">Foto pendiente</div>`;

  const principal = `<img data-principal="${i}" src="${esc(p.imgs[0])}" alt="${esc(p.nombre)}" loading="lazy"
      style="width:100%;height:100%;object-fit:contain;background:var(--color-neutral-100);padding:6%;cursor:zoom-in"
      onerror="this.replaceWith(marcadorFoto())">`;

  if(p.imgs.length < 2) return principal;

  const tiras = p.imgs.map((src, n) => `
    <button type="button" data-mini="${i}" data-n="${n}" aria-label="Foto ${n+1}"
      style="flex:none;width:46px;height:46px;padding:0;border-radius:9px;cursor:pointer;overflow:hidden;
             background:var(--color-neutral-100);
             border:2px solid ${n===0 ? "var(--color-accent-800)" : "transparent"};
             opacity:${n===0 ? 1 : .62};transition:opacity .2s,border-color .2s">
      <img src="${esc(src)}" alt="" loading="lazy"
        style="width:100%;height:100%;object-fit:contain;display:block">
    </button>`).join("");

  return principal + `
    <div data-tira="${i}" style="position:absolute;left:0;right:0;bottom:0;display:flex;gap:7px;
      padding:9px 12px;overflow-x:auto;background:linear-gradient(to top,rgba(32,30,29,.55),transparent);
      scrollbar-width:none">${tiras}</div>`;
}

/* ---------- tarjeta del catálogo ---------- */
function tarjeta(p, i){
  const etiqueta = CONFIG.etiquetas[p.estado] || CONFIG.etiquetas.A;
  const msg = `Hola, me interesa "${p.nombre}"${p.ref ? " (ref. " + p.ref + ")" : ""}. ¿Sigue disponible?`;
  return `
  <article data-cat="${slug(p.cat)}" style="background: var(--color-bg); border-radius: 30px; overflow: hidden; display: flex; flex-direction: column; box-shadow: var(--shadow-sm)">
    <div style="position: relative; aspect-ratio: 4 / 3; background: var(--color-neutral-200)">
      ${galeria(p, i)}
      <span style="position: absolute; top: 14px; left: 14px; background: var(--color-accent-2-700); color: #f3f7ea; font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; padding: 6px 12px; border-radius: 999px; pointer-events: none">${esc(etiqueta)}</span>
      ${p.imgs.length > 1 ? `<span style="position:absolute;top:14px;right:14px;background:rgba(32,30,29,.72);color:#fff8f0;font-size:11px;font-weight:700;padding:6px 10px;border-radius:999px;pointer-events:none">${p.imgs.length} fotos</span>` : ""}
    </div>
    <div style="padding: 22px 24px 26px; display: flex; flex-direction: column; gap: 10px; flex: 1">
      <h3 style="font-family: var(--font-heading); font-size: 1.3rem; line-height: 1.15; margin: 0">${esc(p.nombre)}</h3>
      <p style="margin: 0; font-size: 14px; color: var(--color-neutral-700); font-variant-numeric: tabular-nums">${esc(p.detalle)}</p>
      <div style="margin-top: auto; padding-top: 14px; display: flex; align-items: baseline; gap: 12px; font-variant-numeric: tabular-nums">
        <span style="font-family: var(--font-heading); font-size: 1.9rem; line-height: 1; color: var(--color-accent-800)">${eur(p.precio)}</span>
        ${p.tienda > p.precio ? `<span style="font-size: 15px; color: var(--color-neutral-600); text-decoration: line-through">${eur(p.tienda)}</span>` : ""}
      </div>
      <a href="#" data-wa="${esc(msg)}" style="margin-top: 6px; display: inline-flex; align-items: center; justify-content: center; min-height: 44px; border-radius: 999px; background: var(--color-accent-200); color: var(--color-accent-800); font-family: var(--font-heading); font-size: 15px; text-decoration: none; padding: 11px 18px" style-hover="background: var(--color-accent-300)">Preguntar por este</a>
    </div>
  </article>`;
}

/* ---------- interacción de las galerías ---------- */
function activarGalerias(raiz){
  raiz.addEventListener("click", e => {
    const mini = e.target.closest("[data-mini]");
    if(mini){
      const i = +mini.dataset.mini, n = +mini.dataset.n;
      const grande = raiz.querySelector(`[data-principal="${i}"]`);
      if(grande && grande.tagName === "IMG") grande.src = PRODUCTOS[i].imgs[n];
      raiz.querySelectorAll(`[data-mini="${i}"]`).forEach(b => {
        const on = b === mini;
        b.style.borderColor = on ? "var(--color-accent-800)" : "transparent";
        b.style.opacity = on ? "1" : ".62";
      });
      return;
    }
    const grande = e.target.closest("[data-principal]");
    if(grande){
      const i = +grande.dataset.principal;
      const actual = PRODUCTOS[i].imgs.findIndex(s => grande.src.endsWith(s));
      abrirVisor(i, actual < 0 ? 0 : actual);
    }
  });
}

/* ---------- visor a pantalla completa ---------- */
function abrirVisor(i, inicio = 0){
  const p = PRODUCTOS[i];
  if(!p || !p.imgs.length) return;
  let n = inicio;

  const velo = document.createElement("div");
  velo.setAttribute("role", "dialog");
  velo.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(32,30,29,.93);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:22px";
  velo.innerHTML = `
    <button data-cerrar aria-label="Cerrar" style="position:absolute;top:18px;right:18px;width:44px;height:44px;border-radius:999px;border:none;background:rgba(255,248,240,.16);color:#fff8f0;font-size:20px;cursor:pointer">✕</button>
    <img data-foto src="${esc(p.imgs[n])}" alt="${esc(p.nombre)}" style="max-width:min(1000px,92vw);max-height:72vh;object-fit:contain;border-radius:14px;background:#fff">
    <p style="margin:0;color:#fff8f0;font-family:var(--font-heading);font-size:1.1rem;text-align:center">${esc(p.nombre)}</p>
    ${p.imgs.length > 1 ? `
      <div style="display:flex;align-items:center;gap:16px">
        <button data-ir="-1" aria-label="Anterior" style="width:46px;height:46px;border-radius:999px;border:none;background:rgba(255,248,240,.16);color:#fff8f0;font-size:19px;cursor:pointer">‹</button>
        <span data-cuenta style="color:#fff8f0;font-size:14px;font-variant-numeric:tabular-nums">${n+1} / ${p.imgs.length}</span>
        <button data-ir="1" aria-label="Siguiente" style="width:46px;height:46px;border-radius:999px;border:none;background:rgba(255,248,240,.16);color:#fff8f0;font-size:19px;cursor:pointer">›</button>
      </div>` : ""}`;

  const foto = velo.querySelector("[data-foto]");
  const cuenta = velo.querySelector("[data-cuenta]");
  const mostrar = k => {
    n = (k + p.imgs.length) % p.imgs.length;
    foto.src = p.imgs[n];
    if(cuenta) cuenta.textContent = `${n+1} / ${p.imgs.length}`;
  };
  const cerrar = () => { velo.remove(); document.removeEventListener("keydown", teclas); };
  const teclas = e => {
    if(e.key === "Escape") cerrar();
    if(e.key === "ArrowRight") mostrar(n+1);
    if(e.key === "ArrowLeft")  mostrar(n-1);
  };

  velo.addEventListener("click", e => {
    const ir = e.target.closest("[data-ir]");
    if(ir) return mostrar(n + Number(ir.dataset.ir));
    if(e.target.closest("[data-cerrar]") || e.target === velo) cerrar();
  });
  document.addEventListener("keydown", teclas);
  document.body.appendChild(velo);
}

/* ---------- catálogo: filtros + rejilla ---------- */
function pintarCatalogo(){
  const rejilla = document.querySelector("[data-grid]");
  const filtros = document.querySelector("[data-filtros]");
  if(!rejilla) return;

  const cats = [...new Set(PRODUCTOS.map(p => p.cat))];
  const baseBtn = "font-family: var(--font-heading); font-size: 15px; padding: 11px 22px; min-height: 44px; border-radius: 999px; cursor: pointer;";
  if(filtros){
    filtros.innerHTML =
      [["todo","Todo"], ...cats.map(c => [slug(c), c])].map(([v,t],i) =>
        `<button type="button" data-filtro="${v}" style="${baseBtn} border: 2px solid ${i===0?"var(--color-text)":"var(--color-divider)"}; background: ${i===0?"var(--color-text)":"transparent"}; color: ${i===0?"var(--color-bg)":"var(--color-text)"}">${esc(t)}</button>`
      ).join("");
  }

  rejilla.innerHTML = PRODUCTOS.length
    ? PRODUCTOS.map((p,i) => tarjeta(p,i)).join("")
    : `<p class="sin-resultados">Ahora mismo no hay nada colgado. Escríbeme y te digo qué tengo en el almacén.</p>`;

  ponerEnlacesWA(rejilla);
  activarHoverFichas();
  aplicarStyleHover(rejilla);
  activarGalerias(rejilla);

  if(filtros){
    const botones = [...filtros.querySelectorAll("[data-filtro]")];
    const fichas = [...rejilla.querySelectorAll("[data-cat]")];
    botones.forEach(b => b.addEventListener("click", () => {
      const cat = b.dataset.filtro;
      botones.forEach(o => {
        const on = o === b;
        o.style.background = on ? "var(--color-text)" : "transparent";
        o.style.color = on ? "var(--color-bg)" : "var(--color-text)";
        o.style.borderColor = on ? "var(--color-text)" : "var(--color-divider)";
      });
      fichas.forEach(f => { f.style.display = (cat === "todo" || f.dataset.cat === cat) ? "flex" : "none"; });
    }));
  }
}

/* ---------- carrusel de ofertas del hero ---------- */
function pintarCarrusel(){
  const cont = document.querySelector("[data-slides]");
  const puntos = document.querySelector("[data-puntos]");
  if(!cont) return;

  const conFoto = PRODUCTOS.filter(p => p.img);
  const lista = (conFoto.length ? conFoto : PRODUCTOS).slice(0, CONFIG.ofertasEnPortada);
  if(!lista.length) return;

  cont.querySelectorAll("[data-slide]").forEach(s => s.remove());
  cont.insertAdjacentHTML("afterbegin", lista.map((p,i) => `
    <article data-slide="" style="position: absolute; inset: 0; opacity: ${i===0?1:0}; z-index:${i===0?2:1}; transition: opacity .8s cubic-bezier(.16,1,.3,1)">
      <div style="position: absolute; inset: 0; overflow: hidden; background: var(--color-neutral-100)">
        ${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.nombre)}" style="width:100%;height:100%;object-fit:contain;padding:7%${quieto?"":";animation: zoomlento 11s ease-in-out infinite alternate"}">`
                : `<div class="ficha-foto-vacia">Foto pendiente</div>`}
      </div>
      <div style="position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: flex-end; justify-content: space-between; gap: 14px; padding: 20px 22px; background: linear-gradient(to top, rgba(32,30,29,.82), rgba(32,30,29,.55) 55%, transparent); color: #fff8f0; pointer-events: none">
        <div>
          <p style="margin: 0 0 4px; font-family: var(--font-heading); font-size: clamp(1.1rem, 1rem + .5vw, 1.45rem); line-height: 1.1">${esc(p.nombre)}</p>
          <p style="margin: 0; font-size: 13px; color: color-mix(in srgb, #fff8f0 80%, transparent); font-variant-numeric: tabular-nums">${esc(p.detalle)}</p>
        </div>
        <div style="text-align: right; flex: none; font-variant-numeric: tabular-nums">
          ${p.tienda > p.precio ? `<p style="margin: 0; font-size: 13px; color: color-mix(in srgb, #fff8f0 70%, transparent); text-decoration: line-through">${eur(p.tienda)}</p>` : ""}
          <p style="margin: 0; font-family: var(--font-heading); font-size: clamp(1.5rem, 1.2rem + 1vw, 2.1rem); line-height: 1">${eur(p.precio)}</p>
        </div>
      </div>
    </article>`).join(""));

  if(puntos){
    puntos.innerHTML = lista.map((p,i) =>
      `<button type="button" data-punto="" aria-label="Oferta ${i+1}" style="width: ${i===0?34:12}px; height: 6px; border-radius: 999px; border: none; padding: 0; background: ${i===0?"var(--color-accent)":"var(--color-neutral-400)"}; cursor: pointer; transition: width .35s cubic-bezier(.16,1,.3,1), background .35s"></button>`).join("");
  }

  const slides = [...cont.querySelectorAll("[data-slide]")];
  const bolas = puntos ? [...puntos.querySelectorAll("[data-punto]")] : [];
  const slider = cont.closest("[data-slider]") || cont.parentElement;
  let i = 0, reloj = null;

  const mostrar = n => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s,k) => { s.style.opacity = k===i ? "1" : "0"; s.style.zIndex = k===i ? "2" : "1"; });
    bolas.forEach((b,k) => { b.style.background = k===i ? "var(--color-accent)" : "var(--color-neutral-400)"; b.style.width = k===i ? "34px" : "12px"; });
  };
  const arrancar = () => { if(!quieto && slides.length > 1 && !reloj) reloj = setInterval(() => mostrar(i+1), 5200); };
  const parar = () => { if(reloj){ clearInterval(reloj); reloj = null; } };
  const ir = n => { parar(); mostrar(n); arrancar(); };

  bolas.forEach((b,k) => b.addEventListener("click", () => ir(k)));
  const prev = slider && slider.querySelector("[data-anterior]");
  const next = slider && slider.querySelector("[data-siguiente]");
  if(prev) prev.addEventListener("click", () => ir(i-1));
  if(next) next.addEventListener("click", () => ir(i+1));
  if(slider){
    slider.addEventListener("pointerenter", parar);
    slider.addEventListener("pointerleave", arrancar);
  }
  arrancar();
}

/* ---------- efectos ---------- */
function activarHoverFichas(){
  if(!matchMedia("(hover: hover)").matches) return;
  document.querySelectorAll("[data-cat]").forEach(f => {
    if(f.dataset.hoverListo) return;
    f.dataset.hoverListo = "1";
    f.style.transition = "transform .35s cubic-bezier(.16,1,.3,1), box-shadow .35s cubic-bezier(.16,1,.3,1)";
    f.addEventListener("pointerenter", () => { f.style.transform = "translateY(-6px)"; f.style.boxShadow = "var(--shadow-lg)"; });
    f.addEventListener("pointerleave", () => { f.style.transform = "none"; f.style.boxShadow = "var(--shadow-sm)"; });
  });
}

/* style-hover="..." — pequeño ayudante que dejó el diseño original */
function aplicarStyleHover(raiz = document){
  raiz.querySelectorAll("[style-hover]").forEach(el => {
    if(el.dataset.shListo) return;
    el.dataset.shListo = "1";
    const extra = el.getAttribute("style-hover");
    const original = el.getAttribute("style") || "";
    el.addEventListener("pointerenter", () => el.setAttribute("style", original + ";" + extra));
    el.addEventListener("pointerleave", () => el.setAttribute("style", original));
    el.addEventListener("focus", () => el.setAttribute("style", original + ";" + extra));
    el.addEventListener("blur", () => el.setAttribute("style", original));
  });
}

function anchos(){
  const dos = matchMedia("(min-width: 1040px)").matches;
  const set = (sel, valor) => { const e = document.querySelector(sel); if(e) e.style.gridTemplateColumns = valor; };
  set("[data-hero-grid]",   dos ? "1.05fr .95fr" : "1fr");
  set("[data-abuelo-grid]", dos ? "1.15fr .85fr" : "1fr");
  set("[data-dudas-grid]",  dos ? ".8fr 1.2fr"   : "1fr");
  const nav = document.querySelector("[data-nav]");
  if(nav){
    Object.assign(nav.style, {
      display:"flex", order: dos ? "0" : "3", width: dos ? "auto" : "100%",
      gap: dos ? "26px" : "18px", fontSize: dos ? "15px" : "14px",
      overflowX: dos ? "visible" : "auto", paddingBottom: dos ? "0" : "4px",
      borderTop: dos ? "none" : "1px solid var(--color-divider)", paddingTop: dos ? "0" : "10px"
    });
    nav.querySelectorAll("a").forEach(a => a.style.whiteSpace = "nowrap");
  }
}

function reveals(){
  if(quieto) return;
  const objetivos = [];
  document.querySelectorAll("[data-stagger]").forEach(c => {
    [...c.children].forEach((h,i) => { h.dataset.retardo = i*80; objetivos.push(h); });
  });
  document.querySelectorAll("[data-reveal]").forEach(e => objetivos.push(e));
  objetivos.forEach(e => {
    e.style.opacity = "0";
    e.style.transform = "translateY(22px)";
    e.style.transition = "opacity .6s cubic-bezier(.16,1,.3,1), transform .6s cubic-bezier(.16,1,.3,1)";
    e.style.transitionDelay = (e.dataset.retardo || 0) + "ms";
  });
  const io = new IntersectionObserver(entradas => entradas.forEach(e => {
    if(!e.isIntersecting) return;
    e.target.style.opacity = "1";
    e.target.style.transform = "none";
    io.unobserve(e.target);
  }), {threshold:.12, rootMargin:"0px 0px -8% 0px"});
  objetivos.forEach(e => io.observe(e));
}

function acordeon(){
  document.querySelectorAll("#dudas details").forEach(d => {
    const signo = d.querySelector("summary span");
    if(signo) signo.style.transition = "transform .25s cubic-bezier(.16,1,.3,1)";
    d.addEventListener("toggle", () => { if(signo) signo.style.transform = d.open ? "rotate(45deg)" : "none"; });
  });
}

/* la foto del almacén es opcional: si no está, se pone un marcador */
function fotoOpcional(){
  document.querySelectorAll("[data-opcional]").forEach(img => {
    img.addEventListener("error", () => {
      const d = document.createElement("div");
      d.className = "ficha-foto-vacia";
      d.textContent = "Pon aquí tu foto: " + img.getAttribute("src");
      img.replaceWith(d);
    });
  });
}

/* ---------- arranque ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  anchos();
  matchMedia("(min-width: 1040px)").addEventListener("change", anchos);
  fotoOpcional();
  acordeon();
  aplicarStyleHover();
  ponerEnlacesWA();

  await cargarCatalogo();
  pintarCatalogo();
  pintarCarrusel();
  ponerEnlacesWA();
  reveals();
});
