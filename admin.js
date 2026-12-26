/* =====================================================================
   PANEL DE ADMINISTRACIÓN
   - "D" es la copia de trabajo; "guardado" es lo último publicado.
   - campo() crea un control y lo conecta con un dato. Para agregar una
     opción nueva basta una línea:  campo(objeto, "clave", "Etiqueta")
   ===================================================================== */
(() => {
  const $ = s => document.querySelector(s);
  let D, guardado, sb, actual = 0, temporizador;

  /* Crea un elemento HTML: h("div", {class:"x"}, hijo1, "texto") */
  function h(tag, attr = {}, ...hijos) {
    const el = document.createElement(tag);
    for (const k in attr) k.startsWith("on") ? el.addEventListener(k.slice(2), attr[k]) : (attr[k] !== false && el.setAttribute(k, attr[k] === true ? "" : attr[k]));
    el.append(...hijos.flat().filter(x => x != null && x !== false));
    return el;
  }

  /* ---------- Cambios y vista previa ---------- */
  const hayCambios = () => JSON.stringify(D) !== JSON.stringify(guardado);
  function cambio() {
    $("#estado").textContent = hayCambios() ? "Cambios sin guardar" : "Sin cambios";
    clearTimeout(temporizador);
    temporizador = setTimeout(() => previa(D), 250);
  }
  function previa(datos) {
    $("#vista").contentWindow.postMessage({ tipo: "aa-previa", datos }, location.protocol === "file:" ? "*" : location.origin);
  }

  /* ---------- Controles ----------
     tipo: texto | area | numero | rango | color | check | lista */
  function campo(obj, clave, etiqueta, tipo = "texto", op = {}) {
    let c;
    const v = obj[clave] ?? "";
    const poner = x => { obj[clave] = x; cambio(); op.despues?.(x); };
    if (tipo === "check") {
      c = h("input", { type: "checkbox", checked: !!v, onchange: () => poner(c.checked) });
      return h("label", { class: "campo check" }, c, h("span", {}, etiqueta));
    }
    if (tipo === "lista") {
      c = h("select", { onchange: () => poner(c.value) }, op.opciones.map(o => { const [val, t] = Array.isArray(o) ? o : [o, o]; return h("option", { value: val }, t); }));
      c.value = v;
    } else if (tipo === "area") {
      c = h("textarea", { rows: 3, oninput: () => poner(c.value) }); c.value = v;
    } else if (tipo === "color") {
      const t = h("input", { type: "text", placeholder: "Automático", oninput: () => { if (/^$|^#[0-9a-f]{6}$/i.test(t.value)) { s.value = t.value || "#000000"; poner(t.value); } } });
      const s = h("input", { type: "color", "aria-label": etiqueta, oninput: () => { t.value = s.value; poner(s.value); } });
      t.value = v; s.value = v || op.defecto || "#000000";
      c = h("span", { class: "fila" }, s, t);
    } else {
      const num = tipo === "numero" || tipo === "rango";
      c = h("input", { type: num ? (tipo === "rango" ? "range" : "number") : "text", min: op.min ?? false, max: op.max ?? false, step: op.paso ?? (num ? "any" : false), placeholder: op.ayuda ?? false,
        oninput: () => poner(num ? (c.value === "" ? "" : +c.value) : c.value) });
      c.value = v;
    }
    return h("label", { class: "campo" }, h("span", {}, etiqueta), c);
  }

  const caja = (titulo, ...hijos) => h("details", {}, h("summary", {}, titulo), h("div", {}, hijos));
  const nota = t => h("p", { class: "ayuda" }, t);

  /* ---------- Imágenes por enlace, con validación y vista previa ---------- */
  function probar(src) {
    return new Promise(ok => { const i = new Image(); i.onload = () => ok(true); i.onerror = () => ok(false); setTimeout(() => ok(false), 9000); i.src = src; });
  }
  /* Convierte enlaces de GitHub a enlace directo y detecta los de Google. */
  function arreglar(x) {
    x = x.trim();
    const g = x.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
    if (g) return `https://raw.githubusercontent.com/${g[1]}/${g[2]}/${g[3]}`;
    try { const q = new URL(x); if (q.hostname.includes("google.") && q.searchParams.get("imgurl")) return q.searchParams.get("imgurl"); } catch (e) {}
    return x;
  }
  /* ---------- Pinterest ----------
     Un enlace de "pin" es una página, no una imagen: se pide a Pinterest la
     dirección de la imagen. Se hace dentro de un marco aislado (sandbox),
     para que ese código externo no tenga acceso al panel. */
  function pinterest(id) {
    return new Promise(ok => {
      const marco = h("iframe", { sandbox: "allow-scripts", hidden: true });
      const fin = u => { removeEventListener("message", oir); clearTimeout(reloj); marco.remove(); ok(u); };
      const oir = ev => { if (ev.source === marco.contentWindow) fin(typeof ev.data === "string" && /^https:\/\/i\.pinimg\.com\//.test(ev.data) ? ev.data : ""); };
      const reloj = setTimeout(() => fin(""), 9000);
      addEventListener("message", oir);
      marco.srcdoc = `<script>function cb(r){var i=r&&r.data&&r.data[0]&&r.data[0].images||{};var x=i["564x"]||i["474x"]||i["237x"];parent.postMessage(x?x.url:"","*")}<\/script><script src="https://widgets.pinterest.com/v3/pidgets/pins/info/?pin_ids=${id}&callback=cb" onerror="parent.postMessage('','*')"><\/script>`;
      document.body.append(marco);
    });
  }
  /* Devuelve { url } con la imagen directa, o { error } con la explicación. */
  async function resolver(texto) {
    const x = arreglar(texto);
    let q; try { q = new URL(x); } catch (e) { return { url: x }; }
    if (q.hostname === "pin.it") return { url: x, error: "Los enlaces cortos pin.it no se pueden leer. Ábralo, y copie el enlace largo (pinterest.com/pin/...) o la dirección de la imagen." };
    if (!/(^|\.)pinterest\.[a-z.]+$/.test(q.hostname)) return { url: x };
    const id = q.pathname.match(/\/pin\/(?:[^/]*--)?(\d+)/);
    if (!id) return { url: x, error: "Ese enlace es un tablero o perfil. Abra un pin y copie su enlace." };
    const img = await pinterest(id[1]);
    if (!img) return { url: x, error: "Pinterest no entregó la imagen. Mantenga pulsada la foto, copie la dirección de la imagen (i.pinimg.com) y péguela aquí." };
    const grande = img.replace("/564x/", "/736x/");
    return { url: await probar(grande) ? grande : img };
  }

  function imagen(obj, titulo, completo = true) {
    const muestra = h("div", { class: "muestra" }), estado = h("p", { class: "valida" });
    let n = 0;
    async function ver() {
      const src = AA.url(obj.url), yo = ++n;
      muestra.textContent = src ? "Cargando..." : "Sin imagen"; estado.textContent = ""; estado.className = "valida";
      if (!src) { if (obj.url) { estado.textContent = "Enlace no permitido."; estado.className = "valida mal"; } return; }
      const bien = await probar(src);
      if (yo !== n) return;
      muestra.textContent = bien ? "" : "No se puede mostrar";
      if (bien) { const i = h("img", { src, alt: "" }); muestra.append(i); encuadre(i); }
      estado.textContent = bien ? "Enlace válido." : "El enlace no carga. Use la dirección directa de la imagen (mantener pulsada la foto > copiar dirección de imagen).";
      estado.className = "valida " + (bien ? "bien" : "mal");
    }
    function encuadre(i = muestra.querySelector("img")) {
      if (i) Object.assign(i.style, { objectFit: obj.ajuste, objectPosition: `${obj.x}% ${obj.y}%`, transform: `scale(${obj.zoom / 100})`, transformOrigin: `${obj.x}% ${obj.y}%`, filter: `brightness(${(obj.brillo || 100) / 100})${obj.gris ? " grayscale(1)" : ""}` });
    }
    const enlace = h("input", { type: "url", placeholder: "Pegue aquí el enlace https://...", onchange: async ev => {
      const escrito = enlace.value;
      estado.textContent = "Leyendo el enlace..."; estado.className = "valida";
      const r = await resolver(escrito);
      if (enlace.value !== escrito) return;
      obj.url = enlace.value = r.url; cambio();
      if (r.error) { muestra.textContent = "Sin vista previa"; estado.textContent = r.error; estado.className = "valida mal"; }
      else await ver();
      enlace.dispatchEvent(new Event("listo", { bubbles: true }));
    } });
    enlace.value = obj.url || "";
    ver();
    return h("div", { class: "imagen" }, h("label", { class: "campo" }, h("span", {}, titulo + " (enlace)"), enlace), muestra, estado,
      completo && [
        campo(obj, "ajuste", "Adaptación", "lista", { opciones: [["cover", "Llenar el espacio (recorta)"], ["contain", "Mostrar completa"]], despues: () => encuadre() }),
        campo(obj, "x", "Posición horizontal", "rango", { min: 0, max: 100, despues: () => encuadre() }),
        campo(obj, "y", "Posición vertical", "rango", { min: 0, max: 100, despues: () => encuadre() }),
        campo(obj, "zoom", "Tamaño (zoom)", "rango", { min: 50, max: 200, despues: () => encuadre() }),
        campo(obj, "brillo", "Brillo", "rango", { min: 30, max: 140, despues: () => encuadre() }),
        campo(obj, "gris", "Blanco y negro", "check", { despues: () => encuadre() }),
        campo(obj, "alt", "Descripción para accesibilidad")
      ],
      h("button", { type: "button", class: "peligro", onclick: () => { if (confirm("¿Quitar esta imagen?")) { obj.url = enlace.value = ""; cambio(); ver(); } } }, "Quitar imagen"));
  }

  /* ---------- Listas editables: subir, bajar, duplicar, eliminar ---------- */
  function lista(arr, nombre, contenido, nuevo, textoNuevo) {
    const cont = h("div");
    const pintar = abierto => {
      cont.replaceChildren(...arr.map((it, i) => {
        const mover = d => { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; cambio(); pintar(arr[j]); };
        const titulo = h("summary", {}, nombre(it));
        const d = caja("", h("div", { class: "acciones" },
          h("button", { type: "button", onclick: () => mover(-1) }, "Subir"),
          h("button", { type: "button", onclick: () => mover(1) }, "Bajar"),
          h("button", { type: "button", onclick: () => { const c = AA.copia(it); if (c.id) c.id += "-" + Date.now().toString(36); arr.splice(i + 1, 0, c); cambio(); pintar(c); } }, "Duplicar"),
          h("button", { type: "button", class: "peligro", onclick: () => { if (confirm(`¿Eliminar "${nombre(it)}"?`)) { arr.splice(i, 1); cambio(); pintar(); } } }, "Eliminar")));
        d.firstChild.replaceWith(titulo);
        /* El contenido se crea al abrir, para no cargar todo a la vez. */
        const llenar = () => { if (!d.dataset.listo) { d.dataset.listo = 1; d.lastChild.append(...[contenido(it, () => titulo.textContent = nombre(it))].flat().filter(Boolean)); } };
        d.addEventListener("toggle", () => d.open && llenar());
        d.addEventListener("input", () => titulo.textContent = nombre(it));
        d.addEventListener("change", () => titulo.textContent = nombre(it));
        if (it === abierto) { d.open = true; llenar(); }
        return d;
      }));
    };
    pintar();
    return h("div", {}, cont, nuevo && h("button", { type: "button", class: "principal", onclick: () => { const n = nuevo(); arr.push(n); cambio(); pintar(n); } }, textoNuevo));
  }

  /* ---------- Editor de secciones ---------- */
  const TIPOS = { portada: "Portada", perfil: "Sobre mí / Perfil", proyectos: "Proyectos", contenido: "Contenido y redes", productos: "Productos", trayectoria: "Trayectoria", habilidades: "Habilidades e idiomas", libre: "Sección libre" };
  const nuevaSeccion = tipo => {
    const base = AA.DEFECTO.secciones.find(s => s.tipo === tipo);
    const s = base ? AA.copia(base) : { tipo: "libre", estilo: AA.estilo(), etiqueta: "NUEVA", titulo: "Nueva sección", texto: "", boton: "", enlace: "", imagen: AA.img("", "") };
    s.id = tipo + "-" + Date.now().toString(36); s.activa = true; return s;
  };
  const nuevoProducto = () => ({ activo: true, nombre: "Nuevo producto", descripcion: "", precio: "", etiqueta: "", enlace: "", plataforma: "Mercado Livre", boton: "Comprar", imagen: AA.img("", "", { gris: false }) });
  const productos = s => lista(s.productos, p => p.nombre + (p.activo ? "" : " (oculto)"), p => [
    campo(p, "activo", "Visible", "check"), campo(p, "nombre", "Nombre"), campo(p, "descripcion", "Descripción", "area"),
    campo(p, "precio", "Precio (con moneda)", "texto", { ayuda: "R$ 99,90" }), campo(p, "etiqueta", "Etiqueta promocional"),
    campo(p, "plataforma", "Plataforma", "lista", { opciones: ["Mercado Livre", "Amazon", "Shopee", "Hotmart", "Tienda propia", "Otra"] }),
    campo(p, "enlace", "Enlace de compra o afiliado"), campo(p, "boton", "Texto del botón"), imagen(p.imagen, "Fotografía")
  ], nuevoProducto, "Agregar producto");

  function seccion(s, renombrar) {
    const t = s.tipo, f = (k, e, tp, op) => campo(s, k, e, tp, op);
    const r = [f("activa", "Sección visible", "check")];
    if (t !== "portada") r.push(f("etiqueta", "Texto pequeño"), f("titulo", "Título", "texto", { despues: renombrar }), f("texto", "Texto", "area"));
    if (["portada", "perfil", "proyectos", "libre"].includes(t)) r.push(f("boton", "Texto del botón (vacío = sin botón)"), f("enlace", "Destino del botón (#seccion o https://)"));
    if (t === "portada") r.push(f("mostrarNombre", "Mostrar nombre grande sobre la portada", "check"), f("mostrarFirma", "Mostrar firma AA", "check"), nota("Con ambos apagados, la imagen se ve completa y centrada."), imagen(s.portada, "Imagen de portada"));
    if (t === "perfil") r.push(imagen(s.perfil, "Foto de perfil"), f("mostrarRedes", "Mostrar todas mis redes aquí", "check"),
      caja("Intereses / Áreas", lista(s.intereses, i => i.texto || "Interés", i => [campo(i, "texto", "Texto"), campo(i, "icono", "Icono", "lista", { opciones: ["grafico", "pesa", "laptop", "cerebro", "estrella"] })], () => ({ texto: "Nuevo interés", icono: "estrella" }), "Agregar interés")));
    if (t === "proyectos") r.push(caja("Tarjetas", lista(s.tarjetas, c => c.nombre, c => [campo(c, "nombre", "Nombre"), campo(c, "detalle", "Detalle", "area"), campo(c, "enlace", "Página o enlace (vacío = ficha emergente)"), campo(c, "capturas", "Capturas para la ficha (un enlace por línea)", "area"), imagen(c.imagen, "Foto")],
      () => ({ nombre: "Nuevo proyecto", detalle: "", enlace: "", imagen: AA.img("", "") }), "Agregar tarjeta")));
    if (t === "contenido") r.push(f("correo", "Correo para el formulario (vacío = sin formulario)"), f("mostrarFirma", "Mostrar firma decorativa", "check"), s.collage.map((i, n) => caja("Foto del collage " + (n + 1), imagen(i, "Foto"))));
    if (t === "productos") r.push(f("diseno", "Diseño", "lista", { opciones: [["rejilla", "Rejilla"], ["lista", "Lista"]] }), f("aviso", "Aviso de afiliados"), nota("Los productos se cargan en la categoría Productos y ventas."));
    if (t === "trayectoria") r.push(nota("La sección aparece cuando agregue al menos un punto."), lista(s.hitos, x => x.cargo || "Punto", x => [campo(x, "periodo", "Período (ej.: 2024 - 2026)"), campo(x, "cargo", "Puesto, curso o título"), campo(x, "lugar", "Empresa o institución"), campo(x, "detalle", "Detalle", "area")], () => ({ periodo: "", cargo: "Nuevo punto", lugar: "", detalle: "" }), "Agregar experiencia o estudio"));
    if (t === "habilidades") r.push(nota("La sección aparece cuando agregue habilidades o idiomas."),
      lista(s.grupos, g => g.nombre || "Grupo", g => [campo(g, "nombre", "Nombre del grupo"), campo(g, "detalle", "Habilidades separadas por coma", "area")], () => ({ nombre: "Nuevo grupo", detalle: "" }), "Agregar grupo de habilidades"),
      h("p", { class: "ayuda" }, "Idiomas"),
      lista(s.idiomas, i => i.idioma || "Idioma", i => [campo(i, "idioma", "Idioma"), campo(i, "nivel", "Nivel")], () => ({ idioma: "Nuevo idioma", nivel: "" }), "Agregar idioma"));
    if (t === "libre") r.push(imagen(s.imagen, "Imagen"));
    r.push(caja("Colores y fondo de esta sección",
      campo(s.estilo, "fondo", "Color de fondo", "color"), campo(s.estilo, "color", "Color del texto", "color"),
      campo(s.estilo, "fondoImagen", "Imagen de fondo (enlace)"), campo(s.estilo, "espacio", "Espaciado vertical (px)", "numero", { min: 0, max: 200 }),
      campo(s.estilo, "alineacion", "Alineación", "lista", { opciones: [["", "Automática"], ["left", "Izquierda"], ["center", "Centro"], ["right", "Derecha"]] })),
      nota("Ancla de esta sección para el menú: #" + s.id));
    return r.flat();
  }

  /* ---------- Controles de diseño (se guardan en D.diseno) ---------- */
  const valoresTema = () => (AA.TEMAS[D.tema] || AA.TEMAS.original).valores;
  function ajuste(clave, etiqueta, tipo = "numero", op = {}) {
    const actualV = D.diseno[clave] ?? valoresTema()[clave];
    const tmp = { [clave]: actualV };
    return campo(tmp, clave, etiqueta, tipo, { ...op, despues: v => { if (v === "") delete D.diseno[clave]; else D.diseno[clave] = v; cambio(); } });
  }
  const restaurar = (texto, fn) => h("button", { type: "button", onclick: () => { if (confirm(texto)) { fn(); cambio(); pintar(); } } }, "Restaurar valores originales");
  const quitar = claves => claves.forEach(k => delete D.diseno[k]);
  const PESOS = [400, 500, 600, 700, 800].map(n => [n, n]);
  const ALIN = [["", "Automática"], ["left", "Izquierda"], ["center", "Centro"], ["right", "Derecha"]];

  /* ---------- Categorías del panel ---------- */
  const CATEGORIAS = [
    ["Panel principal", () => [
      nota("Edite en las categorías, revise la vista previa y pulse Guardar."),
      nota(`Secciones visibles: ${D.secciones.filter(s => s.activa).length}. Redes visibles: ${D.redes.filter(r => r.visible).length}. Productos activos: ${D.secciones.flatMap(s => s.productos || []).filter(p => p.activo).length}.`),
      caja("Menú de navegación", lista(D.menu, m => m.texto, m => [campo(m, "texto", "Texto"), campo(m, "destino", "Destino (#seccion o https://)")], () => ({ texto: "Nuevo", destino: "#inicio" }), "Agregar enlace"))
    ]],
    ["Contacto y CV", () => [
      nota("Lo que deje vacío no se muestra. Estos datos aparecen también en la tarjeta digital."),
      campo(D.contacto, "whatsapp", "WhatsApp con código de país", "texto", { ayuda: "55 41 99999-9999" }),
      campo(D.contacto, "mensaje", "Mensaje inicial de WhatsApp"), campo(D.contacto, "correo", "Correo profesional"),
      campo(D.contacto, "ciudad", "Ciudad"), campo(D.contacto, "cv", "Enlace de su CV en PDF (o cv.pdf si lo sube al repositorio)"),
      campo(D.tarjeta, "profesion", "Profesión o actividad (para la tarjeta)"), campo(D.tarjeta, "enlacePie", "Mostrar enlace a la tarjeta en el pie", "check"),
      h("p", {}, h("a", { href: "tarjeta.html", target: "_blank", style: "color:#fff" }, "Abrir tarjeta digital con QR"))
    ]],
    ["Portugués", () => {
      const textos = new Set(["Descargar CV","Nombre","Correo","Mensaje","ENVIAR POR CORREO","Tarjeta digital","Guardar contacto","Ver sitio web","Escaneá para abrir esta tarjeta","Idiomas"]);
      const claves = ["texto","titulo","etiqueta","boton","nombre","detalle","descripcion","aviso","copyright","frase","periodo","cargo","lugar","nivel","idioma","profesion"];
      (function andar(o) { for (const k in o) { if (k === "idiomas" && !Array.isArray(o[k]) || k === "marca" || k === "redes") continue; if (typeof o[k] === "object" && o[k]) andar(o[k]); else if (claves.includes(k) && o[k]) textos.add(o[k]); } })(D);
      return [campo(D.idiomas, "activo", "Mostrar botón de portugués", "check"),
        nota("Escriba la traducción de cada texto. Vacío = se muestra en español. Si cambia un texto en español, vuelva a traducirlo aquí."),
        ...[...textos].map(es => campo(D.idiomas.pt, es, es, "area"))];
    }],
    ["Diseño y temas", () => [
      nota("Toque un tema para verlo en la vista previa. Se publica recién al Guardar."),
      h("div", { class: "temas" }, Object.entries(AA.TEMAS).map(([k, t]) => h("button", { type: "button", class: D.tema === k ? "activo" : "", onclick: () => {
        if (Object.keys(D.diseno).length && !confirm("Al cambiar de tema se quitan sus ajustes manuales. ¿Continuar?")) return;
        D.tema = k; D.diseno = {}; cambio(); pintar(); if (innerWidth <= 1000) abrirPrevia();
      } }, t.nombre, h("br"), ["fondo", "texto", "acento"].map(c => h("i", { style: "background:" + t.valores[c] }))))),
      caja("Botones", ajuste("btnEstilo", "Estilo", "lista", { opciones: [["contorno", "Contorno"], ["solido", "Sólido"]] }), ajuste("btnHover", "Efecto al pasar", "lista", { opciones: [["rellenar", "Rellenar"], ["elevar", "Elevar"], ["acento", "Color de acento"]] }),
        ajuste("btnRadio", "Forma: radio de esquinas (0 = recto, 40 = píldora)"), ajuste("btnBorde", "Grosor del borde"), ajuste("btnAlto", "Relleno vertical"), ajuste("btnAncho", "Relleno horizontal")),
      caja("Tarjetas", ajuste("radio", "Radio de esquinas"), ajuste("borde", "Grosor del borde"), ajuste("sombra", "Sombra (0 a 50)"), ajuste("opacidad", "Opacidad de las fotos (%)", "rango", { min: 20, max: 100 }),
        ajuste("hover", "Efecto al pasar", "lista", { opciones: [["elevar", "Elevar"], ["zoom", "Zoom"], ["brillo", "Brillo"], ["ninguno", "Ninguno"]] })),
      caja("Espacios, adorno y animación", ajuste("efectos", "Efectos visuales", "lista", { opciones: [["si", "Activados"], ["no", "Desactivados"]] }), ajuste("espacio", "Espacio entre secciones (px)"), ajuste("separacion", "Separación entre tarjetas (px)"), ajuste("ancho", "Ancho máximo del contenido (px)"),
        ajuste("adorno", "Adorno", "lista", { opciones: [["linea", "Líneas de acento"], ["marco", "Marco fino"], ["rejilla", "Rejilla"], ["ninguno", "Ninguno"]] }), ajuste("animacion", "Duración de animaciones (ms, 0 = sin)")),
      restaurar("¿Volver al diseño original?", () => { D.tema = "original"; D.diseno = {}; })
    ]],
    ["Tipografías", () => {
      const fu = { opciones: AA.FUENTES }, pe = { opciones: PESOS };
      const estilos = { opciones: [["normal", "Normal"], ["italic", "Cursiva"]] };
      const claves = ["fTitulo","fSub","fTexto","fNombre","tTitulo","pTitulo","lhTitulo","lsTitulo","cTitulo","alTitulo","mayTitulo","estTitulo","tSub","pSub","lsSub","cSub","tTexto","pTexto","lhTexto","lsTexto","cTexto","alTexto","estTexto"];
      return [
        caja("Títulos", ajuste("fTitulo", "Fuente", "lista", fu), ajuste("tTitulo", "Tamaño (px)"), ajuste("pTitulo", "Grosor", "lista", pe), ajuste("lhTitulo", "Altura de línea", "numero", { paso: .05 }), ajuste("lsTitulo", "Espaciado de letras (em)", "numero", { paso: .01 }),
          ajuste("alTitulo", "Alineación", "lista", { opciones: ALIN }), ajuste("cTitulo", "Color", "color"), ajuste("mayTitulo", "Mayúsculas", "lista", { opciones: [["none", "Normal"], ["uppercase", "MAYÚSCULAS"]] }), ajuste("estTitulo", "Estilo", "lista", estilos)),
        caja("Subtítulos", ajuste("fSub", "Fuente", "lista", fu), ajuste("tSub", "Tamaño (px)"), ajuste("pSub", "Grosor", "lista", pe), ajuste("lsSub", "Espaciado de letras (em)", "numero", { paso: .01 }), ajuste("cSub", "Color", "color")),
        caja("Párrafos y textos", ajuste("fTexto", "Fuente", "lista", fu), ajuste("tTexto", "Tamaño (px)"), ajuste("pTexto", "Grosor", "lista", pe), ajuste("lhTexto", "Altura de línea", "numero", { paso: .05 }), ajuste("lsTexto", "Espaciado de letras (em)", "numero", { paso: .01 }),
          ajuste("alTexto", "Alineación", "lista", { opciones: ALIN }), ajuste("cTexto", "Color", "color"), ajuste("estTexto", "Estilo", "lista", estilos)),
        caja("Nombre grande de la portada", ajuste("fNombre", "Fuente", "lista", fu)),
        restaurar("¿Restaurar las tipografías del tema?", () => quitar(claves))
      ];
    }],
    ["Colores", () => {
      const c = [["fondo", "Fondo principal"], ["fondo2", "Fondo secundario y tarjetas"], ["texto", "Texto"], ["gris", "Texto secundario"], ["acento", "Color de acento"], ["linea", "Líneas y bordes"]];
      return [...c.map(([k, t]) => ajuste(k, t, "color")), restaurar("¿Restaurar los colores del tema?", () => quitar(c.map(x => x[0])))];
    }],
    ["Logotipo", () => {
      const L = D.logo, tmp = { url: L.url }, fav = { url: L.favicon }, com = { url: L.completo };
      const enlaceImg = (o, clave, titulo) => { const caja_ = imagen(o, titulo, false); const copiar = () => { L[clave] = o.url; cambio(); }; caja_.addEventListener("listo", copiar); caja_.addEventListener("click", () => setTimeout(copiar)); return caja_; };
      return [enlaceImg(tmp, "url", "Firma AA"), enlaceImg(com, "completo", "Logo completo con nombre"), campo(L, "alto", "Alto en computadora (px)", "numero"), campo(L, "altoMovil", "Alto en móvil y tablet (px)", "numero"),
        campo(L, "altoHero", "Alto de la firma en portada (px)", "numero"), campo(L, "altoPie", "Alto en el pie (px)", "numero"),
        campo(L, "x", "Mover horizontal (px)", "rango", { min: -40, max: 40 }), campo(L, "y", "Mover vertical (px)", "rango", { min: -20, max: 20 }),
        campo(L, "alineacion", "Alineación", "lista", { opciones: [["izquierda", "Izquierda"], ["centro", "Centro"], ["derecha", "Derecha"]] }),
        campo(L, "ocultarNombreMovil", "Ocultar el nombre en teléfonos", "check"), enlaceImg(fav, "favicon", "Favicon")];
    }],
    ["Imágenes", () => {
      const por = t => D.secciones.filter(s => s.tipo === t);
      return [nota("Pegue enlaces directos. También puede subir perfil.jpg y portada.jpg a su repositorio y escribir ese nombre."),
        por("perfil").map(s => caja("Perfil", imagen(s.perfil, "Foto de perfil"))),
        por("portada").map(s => caja("Portada", imagen(s.portada, "Foto de portada"))),
        por("proyectos").flatMap(s => s.tarjetas).map(c => caja("Proyecto: " + c.nombre, imagen(c.imagen, "Foto"))),
        por("contenido").flatMap(s => s.collage).map((i, n) => caja("Collage " + (n + 1), imagen(i, "Foto")))].flat();
    }],
    ["Secciones", () => {
      const tipo = { t: "libre" };
      return [nota("El orden de esta lista es el orden del sitio. Abra una sección para editarla."),
        campo(tipo, "t", "Tipo de la próxima sección nueva", "lista", { opciones: Object.entries(TIPOS) }),
        lista(D.secciones, s => `${TIPOS[s.tipo]}: ${s.titulo || s.id}${s.activa ? "" : " (oculta)"}`, seccion, () => nuevaSeccion(tipo.t), "Crear sección"),
        caja("Marca y pie de página", campo(D.marca, "nombre", "Nombre de marca"), campo(D.marca, "nombre1", "Portada: primera línea"), campo(D.marca, "nombre2", "Portada: nombre grande"), campo(D.pie, "copyright", "Copyright"), campo(D.pie, "frase", "Texto extra del pie (opcional)"))];
    }],
    ["Redes sociales", () => [
      nota("Agregue las que quiera. El orden de la lista es el orden en el sitio. Si una red no está en la lista, use Enlace y pegue la dirección de su icono."),
      lista(D.redes, r => `${r.nombre}${r.visible ? "" : " (oculta)"}${r.url ? "" : " - falta enlace"}`, (r, renombrar) => {
        const nombre = campo(r, "nombre", "Nombre");
        return [campo(r, "icono", "Red / icono", "lista", { opciones: Object.keys(AA.REDES), despues: v => { r.nombre = nombre.querySelector("input").value = v.replace("-", " ").replace(/^./, c => c.toUpperCase()); renombrar(); cambio(); } }),
          nombre, campo(r, "url", "Enlace de su perfil", "texto", { ayuda: "https://github.com/usuario" }), campo(r, "texto", "Texto opcional junto al icono"),
          campo(r, "iconoUrl", "Icono propio (enlace a SVG o PNG transparente, opcional)"), campo(r, "visible", "Visible", "check"), campo(r, "cabecera", "Mostrar también arriba (encabezado)", "check")];
      }, () => AA.red("GitHub", "github", false), "Agregar red")
    ]],
    ["Productos y ventas", () => {
      let s = D.secciones.find(x => x.tipo === "productos");
      if (!s) return [nota("No hay sección de productos."), h("button", { type: "button", class: "principal", onclick: () => { const n = nuevaSeccion("productos"); n.activa = false; D.secciones.push(n); cambio(); pintar(); } }, "Crear sección de productos")];
      return [campo(s, "activa", "Mostrar la sección de productos en el sitio", "check"), nota("Aparece solo si está activada y tiene al menos un producto visible."),
        campo(s, "titulo", "Título"), campo(s, "texto", "Descripción", "area"), campo(s, "diseno", "Diseño", "lista", { opciones: [["rejilla", "Rejilla"], ["lista", "Lista"]] }),
        campo(s.estilo, "fondo", "Color de fondo", "color"), campo(s.estilo, "color", "Color del texto", "color"), productos(s)];
    }],
    ["SEO", () => [campo(D.seo, "titulo", "Título de la página"), campo(D.seo, "descripcion", "Descripción", "area"), campo(D.seo, "palabras", "Palabras clave"), campo(D.seo, "imagen", "Imagen al compartir (enlace)"),
      nota("Las redes sociales leen la vista previa al compartir desde index.html: copie allí los mismos textos.")]],
    ["Configuración general", () => {
      const archivo = h("input", { type: "file", accept: ".json,application/json", onchange: async () => {
        try { const j = JSON.parse(await archivo.files[0].text()); if (!Array.isArray(j.secciones)) throw 0; D = AA.preparar(j); cambio(); pintar(); }
        catch (e) { alert("El archivo no es una copia válida."); }
      } });
      return [nota("Copia de seguridad. El archivo contenido.json, subido junto a index.html, también publica sus cambios sin base de datos."),
        h("button", { type: "button", onclick: () => { const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(D, null, 2)], { type: "application/json" })), download: "contenido.json" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); } }, "Descargar contenido.json"),
        h("label", { class: "campo" }, h("span", {}, "Importar una copia"), archivo),
        h("button", { type: "button", class: "peligro", onclick: () => { if (confirm("Se reemplaza TODO el contenido por el original. ¿Continuar?")) { D = AA.copia(AA.DEFECTO); cambio(); pintar(); } } }, "Restaurar todo el sitio original")];
    }]
  ];

  function pintar() {
    const [nombre, fn] = CATEGORIAS[actual], ed = $("#editor"), pos = ed.scrollTop;
    ed.replaceChildren(h("h2", {}, nombre), ...fn().flat().filter(Boolean));
    ed.scrollTop = pos;
    [...$("#categorias").children].forEach((b, i) => b.classList.toggle("activo", i === actual));
  }

  /* ---------- Guardar ---------- */
  async function guardar() {
    const boton = $("#guardar"); boton.disabled = true; $("#estado").textContent = "Comprobando imágenes...";
    try {
      const enlaces = new Set();
      (function buscar(o) { if (o && typeof o === "object") { if ("ajuste" in o && o.url) enlaces.add(o.url); Object.values(o).forEach(buscar); } })(D);
      const rotos = (await Promise.all([...enlaces].map(async x => (AA.url(x) && await probar(AA.url(x))) ? null : x))).filter(Boolean);
      if (rotos.length && !confirm("Estas imágenes no cargan y se verá un aviso en su lugar:\n\n" + rotos.join("\n") + "\n\n¿Guardar igualmente?")) return cambio();
      if (AA.nube) {
        const { data, error } = await sb.from("sitio").upsert({ id: 1, datos: D, actualizado: new Date().toISOString() }).select("id");
        if (error || !data?.length) throw new Error(error?.message || "Sin permiso para guardar.");
      } else localStorage.setItem(AA.CLAVE, JSON.stringify(D));
      guardado = AA.copia(D); cambio(); $("#estado").textContent = AA.nube ? "Publicado" : "Guardado en este navegador";
    } catch (e) { alert("No se pudo guardar: " + e.message); cambio(); }
    finally { boton.disabled = false; }
  }

  /* ---------- Vista previa adaptable ---------- */
  let anchoVista = innerWidth <= 1000 ? 390 : 1280;
  function escalar() {
    const m = $("#marco"), v = $("#vista"); if (!m.clientWidth) return;
    const k = Math.min(1, m.clientWidth / anchoVista);
    Object.assign(v.style, { width: anchoVista + "px", height: m.clientHeight / k + "px", transform: `scale(${k})`, left: Math.max(0, (m.clientWidth - anchoVista * k) / 2) + "px" });
    document.querySelectorAll("[data-ancho]").forEach(b => b.classList.toggle("activo", +b.dataset.ancho === anchoVista));
  }
  function abrirPrevia() { $("#previa").classList.add("abierta"); escalar(); previa(D); }

  /* ---------- Arranque y sesión ---------- */
  async function abrir() {
    D = await AA.cargar(); guardado = AA.copia(D);
    $("#login").hidden = true; $("#app").hidden = false; $("#salir").hidden = !AA.nube;
    if (!AA.nube) { $("#modo").hidden = false; $("#modo").textContent = "Modo local: los cambios quedan solo en este navegador. Para publicarlos, complete config.js (ver LEEME) o descargue contenido.json."; }
    $("#categorias").replaceChildren(...CATEGORIAS.map(([n], i) => h("button", { type: "button", onclick: () => { actual = i; $("#editor").scrollTop = 0; pintar(); } }, n)));
    pintar(); escalar(); previa(D);
  }
  async function verificar(usuario) {
    const { data, error } = await sb.from("administradores").select("user_id").eq("user_id", usuario.id);
    if (error || !data?.length) { await sb.auth.signOut(); throw new Error("Esta cuenta no tiene permiso de administrador."); }
  }

  $("#guardar").onclick = guardar;
  $("#cancelar").onclick = () => { if (hayCambios() && confirm("¿Descartar los cambios sin guardar?")) { D = AA.copia(guardado); cambio(); pintar(); } };
  $("#previsualizar").onclick = abrirPrevia;
  $("#cerrarPrevia").onclick = () => $("#previa").classList.remove("abierta");
  $("#salir").onclick = async () => { if (!hayCambios() || confirm("Hay cambios sin guardar. ¿Salir?")) { await sb.auth.signOut(); guardado = D; location.reload(); } };
  document.querySelectorAll("[data-ancho]").forEach(b => b.onclick = () => { anchoVista = +b.dataset.ancho; escalar(); });
  addEventListener("resize", escalar);
  addEventListener("beforeunload", ev => { if (D && hayCambios()) ev.preventDefault(); });
  addEventListener("message", ev => { if (ev.source === $("#vista").contentWindow && ev.data?.tipo === "aa-lista" && D) previa(D); });

  $("#login").onsubmit = async ev => {
    ev.preventDefault(); $("#error").textContent = "";
    try {
      const f = new FormData(ev.target);
      const { data, error } = await sb.auth.signInWithPassword({ email: f.get("correo"), password: f.get("clave") });
      if (error) throw new Error("Correo o contraseña incorrectos.");
      await verificar(data.user); await abrir();
    } catch (e) { $("#error").textContent = e.message; }
  };

  (async () => {
    if (!AA.nube) return abrir();
    $("#login").hidden = false;
    if (!window.supabase) return $("#error").textContent = "No se pudo cargar Supabase. Revise su conexión.";
    sb = supabase.createClient(AA.CFG.SUPABASE_URL, AA.CFG.SUPABASE_KEY);
    const { data } = await sb.auth.getSession();
    if (data.session) try { await verificar(data.session.user); await abrir(); } catch (e) { $("#error").textContent = e.message; }
  })();
})();
