/* =====================================================================
   SITIO PÚBLICO: construye la página a partir de los datos.
   Para AGREGAR un tipo de sección nuevo:
     1) Cree una función en PLANTILLAS (abajo) que devuelva el HTML.
     2) Agréguela en TIPOS dentro de admin.js.
   ===================================================================== */
(() => {
  const $ = s => document.querySelector(s);

  /* Escapa textos: evita que un texto se interprete como código. */
  const e = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const u = t => e(AA.url(t));
  let D;      // datos en el idioma que se muestra
  let ORIG;   // datos originales en español
  let idioma = AA.leerIdioma();
  const t = es => (idioma === "pt" && ORIG.idiomas.activo && ORIG.idiomas.pt[es]) || es;

  function usar(datos) {
    ORIG = datos;
    const pt = idioma === "pt" && ORIG.idiomas.activo;
    D = pt ? AA.traducir(ORIG) : ORIG;
    document.documentElement.lang = pt ? "pt-BR" : "es";
    dibujar();
  }

  /* Botones de CV y WhatsApp, y la ciudad. */
  function contacto() {
    const c = D.contacto, wa = AA.whatsapp(c), cv = AA.url(c.cv);
    return (c.ciudad ? `<p class="ciudad"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${e(c.ciudad)}</p>` : "") +
      `<div class="botones">${cv ? `<a class="boton" href="${e(cv)}" target="_blank" rel="noopener noreferrer">${e(t("Descargar CV"))} <i class="fa-solid fa-download" aria-hidden="true"></i></a>` : ""}
      ${wa ? `<a class="boton" href="${e(wa)}" target="_blank" rel="noopener noreferrer">${e(t("WhatsApp"))} <i class="fa-brands fa-whatsapp" aria-hidden="true"></i></a>` : ""}</div>`;
  }

  /* Iconos lineales de los intereses (dibujos propios en SVG). */
  const LINEAS = {
    grafico: '<path d="M4 28V18h5v10M13 28V13h5v15M22 28V9h5v19M2 28h28M4 12l8-7 5 3 9-6M21 2h5v5"/>',
    pesa: '<path d="M2 13h3v6H2zM5 8h5v16H5zM10 14h12v4H10zM22 8h5v16h-5zM27 13h3v6h-3z"/>',
    laptop: '<path d="M6 6h20v16H6zM2 26h28l-3-4H5z"/>',
    cerebro: '<path d="M16 6c-3-4-9-2-9 3-5 1-5 8-1 10-1 6 7 9 10 5 3 4 11 1 10-5 4-2 4-9-1-10 0-5-6-7-9-3zM16 6v18M7 9c2 0 3 1 4 3M25 9c-2 0-3 1-4 3M6 19c2-1 4 0 5 2M26 19c-2-1-4 0-5 2"/>',
    estrella: '<path d="M16 3l4 9 9 1-7 6 2 10-8-5-8 5 2-10-7-6 9-1z"/>'
  };
  const linea = n => `<svg viewBox="0 0 32 32" aria-hidden="true">${LINEAS[n] || LINEAS.estrella}</svg>`;

  /* Imagen con encuadre configurable. Si el enlace falla, queda el aviso. */
  function foto(i, clase = "", aviso = "Imagen no disponible", prioridad = false, base = "") {
    const src = u(i && i.url) || (base ? base + ".jpg" : "");
    return `<div class="foto ${clase}" data-aviso="${e(aviso)}">` + (src ?
      `<img src="${src}" ${base ? `data-base="${base}"` : ""} alt="${e(i.alt)}" ${prioridad ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"
        style="object-fit:${i.ajuste === "contain" ? "contain" : "cover"};object-position:${+i.x}% ${+i.y}%;--z:${(+i.zoom || 100) / 100};transform-origin:${+i.x}% ${+i.y}%;filter:brightness(${(+i.brillo || 100) / 100})${i.gris ? " grayscale(1) contrast(1.05)" : ""}">` : "") + `</div>`;
  }

  /* Lista de redes visibles. soloCabecera limita las del encabezado. */
  function redes(clase = "", soloCabecera = false) {
    const lista = D.redes.filter(r => r.visible && (!soloCabecera || r.cabecera));
    return `<ul class="redes ${clase}">` + lista.map(r => {
      const icono = u(r.iconoUrl)
        ? `<span class="propio" style="--ico:url('${u(r.iconoUrl).replace(/&#39;|[()\\]/g, "")}')"></span>`
        : `<i class="${AA.REDES[r.icono] || AA.REDES.enlace}" aria-hidden="true"></i>`;
      const destino = AA.url(r.url);
      return `<li><a ${destino ? `href="${e(destino)}" target="_blank" rel="noopener noreferrer"` : 'aria-disabled="true"'} aria-label="${e(r.nombre)}" title="${e(r.nombre)}">${icono}${r.texto && !soloCabecera ? `<span>${e(r.texto)}</span>` : ""}</a></li>`;
    }).join("") + `</ul>`;
  }

  const boton = (texto, enlace) => texto ? `<a class="boton" href="${u(enlace) || "#"}" ${/^https?:/i.test(enlace) ? 'target="_blank" rel="noopener noreferrer"' : ""}>${e(texto)} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>` : "";

  const encabezado = s => `${s.etiqueta ? `<p class="etiqueta">${e(s.etiqueta)}</p>` : ""}${s.titulo ? `<h2>${e(s.titulo)}</h2>` : ""}${s.texto ? `<p class="texto">${e(s.texto)}</p>` : ""}`;

  /* ---------- Plantillas de cada tipo de sección ---------- */
  const PLANTILLAS = {
    /* Sin nombre ni firma, la imagen de portada va centrada y completa. */
    portada: s => !s.mostrarNombre && !s.mostrarFirma ? `
      <div class="portada-centrada aparece">
        <h1 class="oculto">${e(D.marca.nombre)}</h1>
        ${foto(s.portada, "portada-imagen", "No se encontró portada.jpg", true, "portada")}
        ${boton(s.boton, s.enlace)}
      </div>` : `
      ${foto(s.portada, "portada-foto", "No se encontró portada.jpg", true, "portada")}
      <div class="portada-texto aparece">
        ${s.mostrarNombre ? `<h1><span>${e(D.marca.nombre1)}</span><strong>${e(D.marca.nombre2)}</strong></h1>` : ""}
        ${s.mostrarFirma ? `<img class="firma-hero" src="${u(D.logo.completo)}" alt="">` : ""}
        ${boton(s.boton, s.enlace)}
      </div>`,

    perfil: s => `
      <div class="caja perfil">
        <div class="perfil-marco aparece">${foto(s.perfil, "perfil-foto", "No se encontró perfil.jpg", false, "perfil")}</div>
        <div class="aparece">${encabezado(s)}${boton(s.boton, s.enlace)}${contacto()}${s.mostrarRedes ? redes("en-perfil") : ""}</div>
        <ul class="intereses aparece" id="areas">${(s.intereses || []).map(i => `<li>${linea(i.icono)}<span>${e(i.texto)}</span></li>`).join("")}</ul>
      </div>`,

    proyectos: s => `
      <div class="caja proyectos">
        <div class="aparece">${encabezado(s)}${boton(s.boton, s.enlace)}</div>
        <div class="tarjetas">${(s.tarjetas || []).map((t, n) => {
          const cuerpo = `${foto(t.imagen)}<h3>${e(t.nombre)}</h3>`;
          /* Con enlace abre esa página; sin enlace abre una ficha. */
          return AA.url(t.enlace)
            ? `<a class="tarjeta aparece" href="${u(t.enlace)}">${cuerpo}</a>`
            : `<button class="tarjeta aparece" data-seccion="${e(s.id)}" data-n="${n}">${cuerpo}</button>`;
        }).join("")}</div>
      </div>`,

    trayectoria: s => `
      <div class="caja">
        <div class="aparece">${encabezado(s)}</div>
        <ol class="hitos">${(s.hitos || []).map(h => `<li class="aparece">
          <p class="periodo">${e(h.periodo)}</p><div><h3>${e(h.cargo)}</h3><p class="lugar">${e(h.lugar)}</p><p>${e(h.detalle)}</p></div></li>`).join("")}</ol>
      </div>`,

    habilidades: s => `
      <div class="caja">
        <div class="aparece">${encabezado(s)}</div>
        <div class="grupos">${(s.grupos || []).map(g => `<article class="aparece"><h3>${e(g.nombre)}</h3>
          <ul>${String(g.detalle || "").split(",").map(x => x.trim()).filter(Boolean).map(x => `<li>${e(x)}</li>`).join("")}</ul></article>`).join("")}
          ${(s.idiomas || []).length ? `<article class="aparece"><h3>${e(t("Idiomas"))}</h3><ul>${s.idiomas.map(i => `<li>${e(i.idioma)}${i.nivel ? " · " + e(i.nivel) : ""}</li>`).join("")}</ul></article>` : ""}
        </div>
      </div>`,

    contenido: s => `
      <div class="contenido">
        <div class="collage">${(s.collage || []).map(i => foto(i)).join("")}</div>
        <div class="seguir aparece">${encabezado(s)}${redes("cuadros")}
          ${(s.correo || D.contacto.correo) ? `<form class="formulario" data-correo="${e(s.correo || D.contacto.correo)}">
            <label>${e(t("Nombre"))}<input name="nombre" required maxlength="80"></label>
            <label>${e(t("Correo"))}<input name="correo" type="email" required></label>
            <label>${e(t("Mensaje"))}<textarea name="mensaje" rows="3" required maxlength="1500"></textarea></label>
            <button class="boton">${e(t("ENVIAR POR CORREO"))}</button></form>` : ""}
        </div>
        ${s.mostrarFirma ? `<div class="marca-agua"><img src="${u(D.logo.completo)}" alt="" loading="lazy"></div>` : ""}
      </div>`,

    productos: s => `
      <div class="caja">
        <div class="aparece">${encabezado(s)}</div>
        <div class="productos ${s.diseno === "lista" ? "lista" : ""}">${(s.productos || []).filter(p => p.activo).map(p => `
          <article class="producto aparece">
            ${foto(p.imagen)}
            <div>
              ${p.etiqueta ? `<span class="promo">${e(p.etiqueta)}</span>` : ""}
              <h3>${e(p.nombre)}</h3><p>${e(p.descripcion)}</p>
              ${p.precio ? `<p class="precio">${e(p.precio)}</p>` : ""}
              ${AA.url(p.enlace) ? `<a class="boton" href="${u(p.enlace)}" target="_blank" rel="noopener noreferrer sponsored">${e(p.boton || "Ver en " + (p.plataforma || "tienda"))}</a>` : ""}
            </div>
          </article>`).join("")}</div>
        ${s.aviso ? `<p class="nota">${e(s.aviso)}</p>` : ""}
      </div>`,

    libre: s => `
      <div class="caja libre ${s.imagen && s.imagen.url ? "con-foto" : ""}">
        <div class="aparece">${encabezado(s)}${boton(s.boton, s.enlace)}</div>
        ${s.imagen && s.imagen.url ? foto(s.imagen, "aparece") : ""}
      </div>`
  };

  /* ---------- Aplica tema + ajustes manuales como variables CSS ---------- */
  function estilos() {
    const t = { ...(AA.TEMAS[D.tema] || AA.TEMAS.original).valores };
    for (const k in D.diseno) if (D.diseno[k] !== "") t[k] = D.diseno[k];
    const raiz = document.documentElement, px = v => v + "px";
    const enPx = ["tTitulo", "tSub", "tTexto", "btnRadio", "btnBorde", "btnAlto", "btnAncho", "radio", "borde", "espacio", "separacion", "ancho"];
    for (const k in t) {
      let v = t[k];
      if (enPx.includes(k)) v = px(v);
      if (k === "lsTitulo" || k === "lsSub" || k === "lsTexto") v += "em";
      if (k === "animacion") v += "ms";
      if (/^f(Titulo|Sub|Texto|Nombre)$/.test(k)) v = `"${v}"`;
      if (v === "") raiz.style.removeProperty("--" + k); else raiz.style.setProperty("--" + k, v);
    }
    raiz.style.setProperty("--sombraCaja", `0 ${t.sombra / 2}px ${t.sombra * 1.5}px rgba(0,0,0,.45)`);
    raiz.style.setProperty("--opacidadCaja", t.opacidad / 100);
    Object.assign(document.body.dataset, { boton: t.btnEstilo, btnhover: t.btnHover, hover: t.hover, adorno: t.adorno, efectos: t.efectos });
    /* Carga solo las fuentes que se usan. */
    const familias = [...new Set([t.fTitulo, t.fSub, t.fTexto, t.fNombre])];
    const href = "https://fonts.googleapis.com/css2?" + familias.map(f => "family=" + encodeURIComponent(f).replace(/%20/g, "+") + ":ital,wght@0,400;0,500;0,600;0,700;1,700").join("&") + "&display=swap";
    let l = $("#fuentes");
    if (!l) { l = document.createElement("link"); l.id = "fuentes"; l.rel = "stylesheet"; document.head.append(l); }
    /* Algunas fuentes no tienen todos los pesos: si falla, pide la básica. */
    if (l.dataset.pedido !== href) {
      l.dataset.pedido = href; l.href = href;
      l.onerror = () => { l.onerror = null; l.href = "https://fonts.googleapis.com/css2?" + familias.map(f => "family=" + f.replace(/ /g, "+")).join("&") + "&display=swap"; };
    }
  }

  /* ---------- Dibuja toda la página ---------- */
  function dibujar() {
    estilos();
    const L = D.logo, raiz = document.documentElement;
    [["--logoAlto", L.alto], ["--logoMovil", L.altoMovil], ["--logoX", L.x], ["--logoY", L.y], ["--logoHero", L.altoHero], ["--logoPie", L.altoPie]]
      .forEach(([k, v]) => raiz.style.setProperty(k, (+v || 0) + "px"));

    const conDatos = s => s.tipo === "productos" ? (s.productos || []).some(p => p.activo)
      : s.tipo === "trayectoria" ? (s.hitos || []).length > 0
      : s.tipo === "habilidades" ? (s.grupos || []).length + (s.idiomas || []).length > 0 : true;
    const activas = D.secciones.filter(s => s.activa && conDatos(s));
    const ocultos = D.secciones.filter(s => !activas.includes(s)).map(s => "#" + s.id);
    const menu = D.menu.filter(m => !ocultos.includes(m.destino)).map(m => `<li><a href="${u(m.destino)}">${e(m.texto)}</a></li>`).join("");
    const logo = `<a class="logo" href="#inicio" aria-label="${e(D.marca.nombre)}, ir al inicio"><img src="${u(L.url)}" alt="Firma AA"><span>${e(D.marca.nombre)}</span></a>`;

    $("#cabecera").className = `logo-${L.alineacion} ${L.ocultarNombreMovil ? "sin-nombre" : ""}`;
    const selector = D.idiomas.activo ? `<button class="idioma" aria-label="Idioma / Língua">${idioma === "pt" ? "ES" : "PT"}</button>` : "";
    $("#cabecera").innerHTML = `${logo}${selector}
      <button class="hamburguesa" aria-label="Abrir menú" aria-expanded="false" aria-controls="nav"><i class="fa-solid fa-bars"></i></button>
      <nav id="nav" aria-label="Principal"><ul>${menu}</ul>${redes("en-menu")}</nav>${redes("arriba", true)}`;

    $("#contenido").innerHTML = activas.map(s => {
      const c = s.estilo || {}, fondo = u(c.fondoImagen).replace(/&#39;|[()\\]/g, "");
      const css = [c.fondo && `background-color:${e(c.fondo)}`, c.color && `--texto:${e(c.color)};--gris:${e(c.color)};color:${e(c.color)}`,
        fondo && `background-image:linear-gradient(rgba(0,0,0,.65),rgba(0,0,0,.65)),url('${fondo}');background-size:cover`,
        c.espacio !== "" && c.espacio != null && `--espacio:${+c.espacio}px`, c.alineacion && `text-align:${e(c.alineacion)}`].filter(Boolean).join(";");
      return `<section id="${e(s.id)}" class="sec sec-${e(s.tipo)}" style="${css}">${(PLANTILLAS[s.tipo] || PLANTILLAS.libre)(s)}</section>`;
    }).join("");

    $("#pie").innerHTML = `<div class="pie-arriba">${logo}<ul class="pie-menu">${menu}</ul>${redes()}</div>
      <div class="pie-abajo"><p>${e(D.pie.copyright)}</p>${D.tarjeta.enlacePie ? `<p><a href="tarjeta.html">${e(t("Tarjeta digital"))}</a></p>` : ""}${D.pie.frase ? `<p>${e(D.pie.frase)}</p>` : ""}</div>`;

    /* SEO */
    document.title = D.seo.titulo;
    const meta = (sel, v) => { const m = $(sel); if (m) m.content = v; };
    meta('meta[name="description"]', D.seo.descripcion); meta('meta[name="keywords"]', D.seo.palabras);
    meta('meta[property="og:title"]', D.seo.titulo); meta('meta[property="og:description"]', D.seo.descripcion);
    meta('meta[property="og:image"]', D.seo.imagen || D.logo.completo);
    $("#favicon").href = AA.url(L.favicon) || "favicon.png";
    animar();
    escalonar();
    alDesplazar();
  }

  /* ---------- Aparición al desplazarse y menú activo ---------- */
  let obs, obsMenu;
  function animar() {
    obs?.disconnect(); obsMenu?.disconnect();
    obs = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("visible"); obs.unobserve(x.target); } }), { threshold: .08 });
    document.querySelectorAll(".aparece").forEach(el => window.parent !== window ? el.classList.add("visible") : obs.observe(el));
    obsMenu = new IntersectionObserver(es => es.forEach(x => {
      if (x.isIntersecting) document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("activo", a.getAttribute("href") === "#" + x.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll(".sec, #areas").forEach(s => obsMenu.observe(s));
  }

  /* ---------- Efectos ----------
     Se apagan desde el panel: Diseño y temas > Efectos visuales. */
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const conEfectos = () => document.body.dataset.efectos === "si" && !quieto.matches;

  /* Retraso progresivo: los elementos de un grupo aparecen uno tras otro. */
  function escalonar() {
    document.querySelectorAll(".tarjetas, .intereses, .redes, .grupos, .hitos, .productos")
      .forEach(g => [...g.children].forEach((hijo, i) => hijo.style.setProperty("--i", Math.min(i, 8))));
  }
  /* Barra de avance y encabezado compacto al bajar. */
  function alDesplazar() {
    const total = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty("--avance", total > 0 ? Math.min(1, scrollY / total) : 0);
    $("#cabecera").classList.toggle("compacta", scrollY > 40);
  }
  addEventListener("scroll", () => requestAnimationFrame(alDesplazar), { passive: true });
  /* Luz que sigue al puntero en las tarjetas (solo con mouse). */
  document.addEventListener("pointermove", ev => {
    const t = ev.target.closest?.(".tarjeta, .producto, .grupos article");
    if (!t || ev.pointerType !== "mouse" || !conEfectos()) return;
    const r = t.getBoundingClientRect();
    t.style.setProperty("--mx", ev.clientX - r.left + "px");
    t.style.setProperty("--my", ev.clientY - r.top + "px");
  }, { passive: true });

  /* ---------- Eventos ---------- */
  /* Imagen rota: se quita y queda visible el texto alternativo. */
  document.addEventListener("error", ev => {
    const img = ev.target;
    if (!img.matches?.(".foto img") || img.dataset.respaldo) return;
    if (!img.dataset.base) return img.remove();
    /* Perfil y portada: probar otros nombres antes de mostrar el aviso. */
    img.dataset.respaldo = "1";
    AA.respaldo(img, img.dataset.base);
    img.dispatchEvent(new Event("error"));
  }, true);

  function menu(abrir) {
    const b = $(".hamburguesa"); if (!b) return;
    $("#nav").classList.toggle("abierto", abrir); b.setAttribute("aria-expanded", abrir);
  }
  document.addEventListener("click", ev => {
    if (ev.target.closest(".hamburguesa")) return menu(!$("#nav").classList.contains("abierto"));
    if (ev.target.closest("#nav a")) menu(false);
    if (ev.target.closest(".idioma")) { idioma = idioma === "pt" ? "es" : "pt"; AA.ponerIdioma(idioma); return usar(ORIG); }
    const t = ev.target.closest("button.tarjeta");
    if (t) {
      const c = D.secciones.find(s => s.id === t.dataset.seccion).tarjetas[t.dataset.n], d = $("#detalle");
      d.innerHTML = `<form method="dialog"><button aria-label="Cerrar" class="cerrar"><i class="fa-solid fa-xmark"></i></button></form>${foto(c.imagen)}<h3>${e(c.nombre)}</h3><p>${e(c.detalle)}</p>${String(c.capturas || "").split("\n").map(x => AA.url(x)).filter(Boolean).map(x => foto(AA.img(x, c.nombre, { gris: false, ajuste: "contain" }))).join("")}`;
      d.showModal();
    }
    if (ev.target === $("#detalle")) $("#detalle").close();
  });
  document.addEventListener("keydown", ev => ev.key === "Escape" && menu(false));
  document.addEventListener("submit", ev => {
    const f = ev.target.closest(".formulario"); if (!f) return;
    ev.preventDefault();
    const d = new FormData(f);
    location.href = `mailto:${f.dataset.correo}?subject=${encodeURIComponent("Contacto web: " + d.get("nombre"))}&body=${encodeURIComponent(d.get("mensaje") + "\n\n" + d.get("correo"))}`;
  });

  /* ---------- Vista previa dentro del panel ---------- */
  addEventListener("message", ev => {
    if (ev.source !== window.parent || window.parent === window) return;
    if (location.protocol !== "file:" && ev.origin !== location.origin) return;
    if (ev.data?.tipo === "aa-previa") { usar(AA.preparar(ev.data.datos)); }
  });

  AA.cargar().then(d => {
    if (!D) usar(d);
    if (window.parent !== window) window.parent.postMessage({ tipo: "aa-lista" }, location.protocol === "file:" ? "*" : location.origin);
  });
})();
