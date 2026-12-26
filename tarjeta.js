/* =====================================================================
   TARJETA DIGITAL: foto, botones de contacto, redes y código QR.
   Los datos se editan en el panel (Contacto y CV, Redes, Imágenes).
   ===================================================================== */
AA.cargar().then(original => {
  const idioma = AA.leerIdioma(), pt = idioma === "pt" && original.idiomas.activo;
  const D = pt ? AA.traducir(original) : original;
  const t = es => (pt && original.idiomas.pt[es]) || es;
  const raiz = document.getElementById("tarjeta");

  /* Colores del tema elegido. */
  const colores = { ...(AA.TEMAS[D.tema] || AA.TEMAS.original).valores, ...D.diseno };
  ["fondo", "fondo2", "texto", "gris", "acento", "linea"].forEach(k => document.documentElement.style.setProperty("--" + k, colores[k]));

  /* Crea elementos sin interpretar textos como código. */
  const el = (tag, attr = {}, ...hijos) => { const n = document.createElement(tag); Object.entries(attr).forEach(([k, v]) => n.setAttribute(k, v)); n.append(...hijos.filter(Boolean)); return n; };
  const boton = (texto, href) => href && el("a", { class: "boton", href, target: href.startsWith("http") ? "_blank" : "_self", rel: "noopener noreferrer" }, texto);

  const perfil = (D.secciones.find(s => s.tipo === "perfil") || {}).perfil;
  const foto = el("div", { class: "foto" });
  if (perfil) {
    const i = el("img", { src: AA.url(perfil.url) || "perfil.jpg", alt: perfil.alt });
    i.style.cssText = `object-fit:cover;object-position:${+perfil.x}% ${+perfil.y}%`;
    AA.respaldo(i, "perfil");
    foto.append(i);
  }

  /* Contacto descargable (formato vCard) para la agenda del teléfono. */
  const limpio = x => String(x || "").replace(/\r?\n/g, " ").replace(/([,;\\])/g, "\\$1");
  const sitio = new URL("index.html", location.href).href;
  function guardarContacto() {
    const c = D.contacto, tel = String(c.whatsapp || "").replace(/\D/g, "");
    const lineas = ["BEGIN:VCARD", "VERSION:3.0", "N:Araujo;Alexis;;;", "FN:Alexis Araujo",
      D.tarjeta.profesion && "TITLE:" + limpio(D.tarjeta.profesion), tel && "TEL;TYPE=CELL:+" + tel,
      c.correo && "EMAIL:" + limpio(c.correo), c.ciudad && "ADR:;;;" + limpio(c.ciudad) + ";;;", "URL:" + sitio,
      ...D.redes.filter(r => r.visible && AA.url(r.url)).map(r => "URL:" + AA.url(r.url)), "END:VCARD"].filter(Boolean);
    const a = el("a", { href: URL.createObjectURL(new Blob([lineas.join("\r\n")], { type: "text/vcard" })), download: "Alexis Araujo.vcf" });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const guardar = el("button", { class: "boton", type: "button" }, t("Guardar contacto"));
  guardar.onclick = guardarContacto;

  const redes = el("ul", { class: "redes" }, ...D.redes.filter(r => r.visible && AA.url(r.url)).map(r => {
    const icono = AA.url(r.iconoUrl) ? el("img", { src: AA.url(r.iconoUrl), alt: "", width: "24", height: "24" }) : el("i", { class: AA.REDES[r.icono] || AA.REDES.enlace });
    return el("li", {}, el("a", { href: AA.url(r.url), target: "_blank", rel: "noopener noreferrer", "aria-label": r.nombre }, icono));
  }));

  const qr = el("div", { id: "qr" });
  if (window.qrcode) { const q = qrcode(0, "M"); q.addData(location.href.split("#")[0]); q.make(); qr.innerHTML = q.createSvgTag({ scalable: true }); }

  raiz.append(...[
    el("img", { class: "logo-t", src: AA.url(D.logo.url), alt: "Firma AA" }), foto,
    el("h2", {}, "Alexis Araujo"),
    el("p", {}, [D.tarjeta.profesion, D.contacto.ciudad].filter(Boolean).join(" · ")),
    guardar, boton("WhatsApp", AA.whatsapp(D.contacto)),
    boton(t("Correo"), D.contacto.correo && "mailto:" + D.contacto.correo),
    boton(t("Descargar CV"), AA.url(D.contacto.cv)), boton(t("Ver sitio web"), sitio), redes,
    window.qrcode && qr, window.qrcode && el("small", {}, t("Escaneá para abrir esta tarjeta"))
  ].filter(Boolean));
});
