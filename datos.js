/* =====================================================================
   DATOS COMPARTIDOS por el sitio público y el panel.
   - AA.DEFECTO : contenido original (textos, imágenes, enlaces).
   - AA.TEMAS   : temas visuales.
   - AA.REDES   : catálogo de redes sociales.
   Lo normal es editar todo desde admin.html. Edite aquí solo para cambiar
   el contenido "de fábrica" (el que aparece al restaurar).
   ===================================================================== */
window.AA = (() => {

  /* Imágenes provisionales de Unsplash. NO son fotos de Alexis. */
  const un = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=70`;

  /* Crea los ajustes de una imagen: enlace, encuadre, zoom y filtro. */
  const img = (url, alt = "", extra = {}) =>
    ({ url, alt, ajuste: "cover", x: 50, y: 50, zoom: 100, brillo: 100, gris: true, ...extra });

  /* Crea una red social. "icono" es una clave del catálogo AA.REDES. */
  const red = (nombre, icono, cabecera = true) =>
    ({ nombre, icono, url: "", texto: "", iconoUrl: "", visible: true, cabecera });

  /* Estilo propio de cada sección. Vacío = usa el estilo del tema. */
  const estilo = () => ({ fondo: "", color: "", fondoImagen: "", espacio: "", alineacion: "" });

  const DEFECTO = {
    marca: { nombre: "ALEXIS ARAUJO", nombre1: "ALEXIS", nombre2: "ARAUJO" },

    logo: { url: "logo.png", completo: "logo-completo.png", favicon: "favicon.png", alto: 52, x: 0, y: 0,
            alineacion: "izquierda", altoMovil: 40, ocultarNombreMovil: false,
            altoHero: 130, altoPie: 56 },

    menu: [
      { texto: "Inicio", destino: "#inicio" },
      { texto: "Sobre mí", destino: "#sobre-mi" },
      { texto: "Proyectos", destino: "#proyectos" },
      { texto: "Áreas", destino: "#areas" },
      { texto: "Contacto", destino: "#contacto" }
    ],

    redes: [
      red("YouTube", "youtube"), red("Instagram", "instagram"),
      red("LinkedIn", "linkedin"), red("X", "x-twitter"),
      red("GitHub", "github", false), red("TikTok", "tiktok", false)
    ],

    /* El ORDEN de esta lista es el orden en la página. */
    secciones: [
      { id: "inicio", tipo: "portada", activa: true, estilo: estilo(),
        boton: "CONOCÉ MÁS", enlace: "#sobre-mi", mostrarNombre: true, mostrarFirma: true,
        portada: img("portada.jpg", "Alexis Araujo", { gris: false, y: 15, brillo: 92 }) },

      { id: "sobre-mi", tipo: "perfil", activa: true, estilo: estilo(),
        etiqueta: "SOBRE MÍ", titulo: "Quién soy",
        texto: "Soy Alexis Araujo. Una persona enfocada en aprender, explorar ideas y desarrollar proyectos en distintas áreas.",
        boton: "SABER MÁS", enlace: "#proyectos", mostrarRedes: true,
        perfil: img("perfil.jpg", "Alexis Araujo", { y: 12 }),
        intereses: [
          { icono: "grafico", texto: "Negocios & Finanzas" },
          { icono: "pesa", texto: "Fitness & Salud" },
          { icono: "laptop", texto: "Tecnología" },
          { icono: "cerebro", texto: "Desarrollo Personal" }
        ] },

      { id: "proyectos", tipo: "proyectos", activa: true, estilo: estilo(),
        etiqueta: "MIS PROYECTOS", titulo: "Ideas en acción",
        texto: "Un espacio para compartir proyectos, intereses y experiencias.",
        boton: "VER PROYECTOS", enlace: "#proyectos",
        tarjetas: [
          { nombre: "Atlas de Negocios", detalle: "Aplicación web en español de gestión y educación empresarial para emprendedores que están empezando.", enlace: "", capturas: "",
            imagen: img(un("photo-1486406146926-c627a92ad1ab"), "Edificios de oficinas", { gris: false }) },
          { nombre: "MMA Fitness", detalle: "Entrenamiento y salud.", enlace: "",
            imagen: img(un("photo-1534438327276-14e5300c3a48"), "Pesas en un gimnasio", { gris: false }) },
          { nombre: "Business & Tech", detalle: "Negocios y tecnología.", enlace: "",
            imagen: img(un("photo-1517694712202-14dd9538aa97"), "Computadora portátil", { gris: false }) },
          { nombre: "Educación Financiera", detalle: "Finanzas personales.", enlace: "",
            imagen: img(un("photo-1579621970563-ebec7560ff3e"), "Monedas y una planta", { gris: false }) },
          { nombre: "Viajes y Libertad", detalle: "Lugares y experiencias.", enlace: "",
            imagen: img(un("photo-1436491865332-7a61a109cc05"), "Ala de un avión", { gris: false }) }
        ] },

      /* Se muestran solo cuando tienen elementos cargados. */
      { id: "trayectoria", tipo: "trayectoria", activa: true, estilo: estilo(),
        etiqueta: "TRAYECTORIA", titulo: "Experiencia y formación", texto: "", hitos: [] },

      { id: "habilidades", tipo: "habilidades", activa: true, estilo: estilo(),
        etiqueta: "HABILIDADES", titulo: "Lo que sé hacer", texto: "", grupos: [], idiomas: [] },

      { id: "contacto", tipo: "contenido", activa: true, estilo: estilo(),
        etiqueta: "CONTENIDO", titulo: "Seguí mi contenido",
        texto: "Conocé mis proyectos y mis redes.",
        correo: "", mostrarFirma: true,
        collage: [
          img(un("photo-1534438327276-14e5300c3a48"), "Entrenamiento", { gris: false }),
          img(un("photo-1517694712202-14dd9538aa97"), "Tecnología", { gris: false }),
          img(un("photo-1477959858617-67f85cf4f1df"), "Ciudad", { gris: false })
        ] },

      /* Módulo de productos: DESACTIVADO por defecto. */
      { id: "productos", tipo: "productos", activa: false, estilo: estilo(),
        etiqueta: "PRODUCTOS", titulo: "Selección", texto: "Productos propios y recomendados.",
        aviso: "Algunos enlaces pueden ser de afiliado.", diseno: "rejilla", productos: [] }
    ],

    /* Datos de contacto. Lo que quede vacío no se muestra. */
    contacto: { whatsapp: "", mensaje: "Hola Alexis, vi tu sitio web.", correo: "", ciudad: "Curitiba, Brasil", cv: "" },

    /* Tarjeta digital (tarjeta.html) */
    tarjeta: { profesion: "", enlacePie: true },

    /* Portugués: { "texto en español": "texto en portugués" }. Se edita en el panel. */
    idiomas: { activo: true, pt: {
      "Inicio": "Início", "Sobre mí": "Sobre mim", "Proyectos": "Projetos", "Áreas": "Áreas", "Contacto": "Contato",
      "CONOCÉ MÁS": "SAIBA MAIS", "SOBRE MÍ": "SOBRE MIM", "Quién soy": "Quem sou", "SABER MÁS": "VER MAIS",
      "Soy Alexis Araujo. Una persona enfocada en aprender, explorar ideas y desarrollar proyectos en distintas áreas.": "Sou Alexis Araujo. Uma pessoa focada em aprender, explorar ideias e desenvolver projetos em diferentes áreas.",
      "Negocios & Finanzas": "Negócios & Finanças", "Fitness & Salud": "Fitness & Saúde", "Tecnología": "Tecnologia", "Desarrollo Personal": "Desenvolvimento Pessoal",
      "MIS PROYECTOS": "MEUS PROJETOS", "Ideas en acción": "Ideias em ação", "VER PROYECTOS": "VER PROJETOS",
      "Un espacio para compartir proyectos, intereses y experiencias.": "Um espaço para compartilhar projetos, interesses e experiências.",
      "Entrenamiento y salud.": "Treino e saúde.", "Negocios y tecnología.": "Negócios e tecnologia.", "Finanzas personales.": "Finanças pessoais.", "Lugares y experiencias.": "Lugares e experiências.",
      "Educación Financiera": "Educação Financeira", "Viajes y Libertad": "Viagens e Liberdade",
      "Aplicación web en español de gestión y educación empresarial para emprendedores que están empezando.": "Aplicativo web em espanhol de gestão e educação empresarial para empreendedores iniciantes.",
      "TRAYECTORIA": "TRAJETÓRIA", "Experiencia y formación": "Experiência e formação", "HABILIDADES": "HABILIDADES", "Lo que sé hacer": "O que sei fazer", "Idiomas": "Idiomas",
      "CONTENIDO": "CONTEÚDO", "Seguí mi contenido": "Acompanhe meu conteúdo", "Conocé mis proyectos y mis redes.": "Conheça meus projetos e minhas redes.",
      "© 2026 Alexis Araujo. Todos los derechos reservados.": "© 2026 Alexis Araujo. Todos os direitos reservados.",
      "PRODUCTOS": "PRODUTOS", "Selección": "Seleção", "Productos propios y recomendados.": "Produtos próprios e recomendados.", "Algunos enlaces pueden ser de afiliado.": "Alguns links podem ser de afiliado.",
      "Descargar CV": "Baixar currículo", "WhatsApp": "WhatsApp", "Nombre": "Nome", "Correo": "E-mail", "Mensaje": "Mensagem", "ENVIAR POR CORREO": "ENVIAR POR E-MAIL",
      "Tarjeta digital": "Cartão digital", "Guardar contacto": "Salvar contato", "Ver sitio web": "Ver site", "Escaneá para abrir esta tarjeta": "Escaneie para abrir este cartão"
    } },

    version: 6,

    pie: { copyright: "© 2026 Alexis Araujo. Todos los derechos reservados.", frase: "" },

    seo: { titulo: "Alexis Araujo | Sitio oficial",
           descripcion: "Sitio oficial de Alexis Araujo: proyectos, áreas de interés y redes.",
           palabras: "Alexis Araujo", imagen: "" },

    tema: "original",
    /* Ajustes manuales. Vacío = lo que defina el tema. */
    diseno: {}
  };

  /* ---------- TEMAS ----------
     Cada tema cambia tipografías, colores, botones, tarjetas, bordes,
     sombras, espaciado y adorno. Para crear uno: copie una línea. */
  const base = {
    fondo: "#080808", fondo2: "#111111", texto: "#F5F5F5", gris: "#999999", acento: "#E50920", linea: "#262626",
    fTitulo: "Playfair Display", fSub: "DM Sans", fTexto: "DM Sans", fNombre: "DM Sans",
    tTitulo: 38, pTitulo: 600, lhTitulo: 1.05, lsTitulo: 0, cTitulo: "", alTitulo: "", mayTitulo: "none", estTitulo: "normal",
    tSub: 12, pSub: 600, lsSub: 0.34, cSub: "",
    tTexto: 16, pTexto: 400, lhTexto: 1.65, lsTexto: 0, cTexto: "", alTexto: "", estTexto: "normal",
    btnRadio: 3, btnBorde: 1, btnEstilo: "contorno", btnAlto: 13, btnAncho: 22, btnHover: "rellenar",
    radio: 8, borde: 1, sombra: 0, opacidad: 100, hover: "elevar",
    efectos: "si", espacio: 56, separacion: 16, ancho: 1240, adorno: "linea", animacion: 700
  };
  const tema = (nombre, cambios) => ({ nombre, valores: { ...base, ...cambios } });
  const TEMAS = {
    original:   tema("Original AA", {}),
    minimal:    tema("Moderno minimalista", { fondo: "#F6F6F4", fondo2: "#FFFFFF", texto: "#111111", gris: "#5F5F5F", linea: "#DDDDD8", fTitulo: "Manrope", fSub: "Manrope", fTexto: "Manrope", fNombre: "Manrope", radio: 2, btnRadio: 0, btnEstilo: "solido", adorno: "ninguno", espacio: 80, hover: "zoom" }),
    elegante:   tema("Elegante y exclusivo", { fondo: "#0D0B0A", fondo2: "#161210", texto: "#F1E9DD", gris: "#A89C8C", acento: "#B8975A", linea: "#2E2720", fTitulo: "Cormorant Garamond", fNombre: "Cormorant Garamond", tTitulo: 46, radio: 0, btnRadio: 0, espacio: 76, adorno: "marco" }),
    corporativo:tema("Corporativo", { fondo: "#0C1420", fondo2: "#121D2D", texto: "#EEF2F7", gris: "#9AA8BA", acento: "#3D7DD8", linea: "#243349", fTitulo: "IBM Plex Serif", fSub: "IBM Plex Sans", fTexto: "IBM Plex Sans", fNombre: "IBM Plex Sans", radio: 4, btnRadio: 4, btnEstilo: "solido", sombra: 14, adorno: "linea" }),
    tecnologico:tema("Tecnológico", { fondo: "#05080A", fondo2: "#0B1114", texto: "#E6F4F1", gris: "#8AA4A0", acento: "#19C7A8", linea: "#16302C", fTitulo: "Space Grotesk", fSub: "JetBrains Mono", fTexto: "Space Grotesk", fNombre: "Space Grotesk", radio: 0, btnRadio: 0, adorno: "rejilla", hover: "brillo" }),
    creativo:   tema("Creativo", { fondo: "#14101A", fondo2: "#1D1726", texto: "#FAF6FF", gris: "#B3A9C2", acento: "#FF5A36", linea: "#35294A", fTitulo: "Syne", fSub: "Syne", fTexto: "DM Sans", fNombre: "Syne", tTitulo: 44, pTitulo: 800, radio: 22, btnRadio: 40, btnEstilo: "solido", sombra: 24, separacion: 22 }),
    premium:    tema("Premium", { fondo: "#000000", fondo2: "#0A0A0A", texto: "#FFFFFF", gris: "#A6A6A6", acento: "#C9C9C9", linea: "#2B2B2B", fTitulo: "Playfair Display", fNombre: "Playfair Display", tTitulo: 44, pTitulo: 500, radio: 1, btnRadio: 1, lsSub: 0.45, espacio: 88, sombra: 30, adorno: "marco" })
  };

  /* Fuentes disponibles en el panel (Google Fonts, licencia abierta). */
  const FUENTES = ["Source Serif 4","Barlow","Saira","Manrope","Cormorant Garamond","IBM Plex Serif","IBM Plex Sans","Space Grotesk","JetBrains Mono","Syne","DM Sans","Playfair Display","Inter","Montserrat","Lora","Oswald"];

  /* ---------- REDES ----------  clave = nombre del icono en Font Awesome */
  const marcas = ("github gitlab youtube tiktok instagram facebook facebook-messenger whatsapp telegram x-twitter linkedin threads bluesky mastodon snapchat pinterest reddit discord twitch spotify soundcloud apple itunes google google-play app-store vimeo dribbble behance medium dev hashnode stack-overflow codepen figma bitbucket docker npm python patreon paypal steam xbox playstation tumblr quora skype slack signal-messenger line weixin qq weibo vk odnoklassniki viber deviantart flickr unsplash 500px product-hunt hacker-news kaggle xing strava airbnb amazon etsy shopify wordpress blogger kickstarter mixcloud bandcamp audible goodreads researchgate orcid letterboxd trello jira yelp meetup imdb keybase").split(" ");
  const REDES = {};
  marcas.forEach(m => REDES[m] = "fa-brands fa-" + m);
  Object.assign(REDES, { web: "fa-solid fa-globe", correo: "fa-solid fa-envelope", telefono: "fa-solid fa-phone", enlace: "fa-solid fa-link" });

  /* ---------- UTILIDADES ---------- */
  const copia = o => JSON.parse(JSON.stringify(o));

  /* Combina lo guardado con lo original, para que no falten campos. */
  function combinar(def, dato) {
    if (dato === undefined || dato === null) return copia(def);
    if (Array.isArray(def) || typeof def !== "object" || !def) return dato;
    const r = { ...dato };
    for (const k in def) r[k] = combinar(def[k], dato[k]);
    return r;
  }

  /* Actualiza contenido guardado con la versión anterior sin borrar nada. */
  function preparar(dato) {
    const d = combinar(DEFECTO, dato);
    if (!dato.version) {
      const antes = d.secciones.findIndex(s => s.tipo === "contenido");
      const nuevas = DEFECTO.secciones.filter(s => ["trayectoria", "habilidades"].includes(s.tipo) && !d.secciones.some(x => x.tipo === s.tipo));
      d.secciones.splice(antes < 0 ? d.secciones.length : antes, 0, ...copia(nuevas));
      const p = d.secciones.find(s => s.tipo === "proyectos");
      if (p && !p.tarjetas.some(t => t.nombre === "Atlas de Negocios")) p.tarjetas.unshift(copia(DEFECTO.secciones.find(s => s.tipo === "proyectos").tarjetas[0]));
    }
    /* Versión 3: se usa la foto perfil.jpg en la portada. */
    if ((dato.version || 0) < 3) {
      const h = d.secciones.find(s => s.tipo === "portada");
      if (h && h.portada.url === "portada.jpg") h.portada = copia(DEFECTO.secciones[0].portada);
    }
    /* Versión 4: la portada muestra portada.png, no la foto de perfil. */
    if ((dato.version || 0) < 4) {
      const h = d.secciones.find(s => s.tipo === "portada");
      if (h && h.portada.url === "perfil.jpg") Object.assign(h, { portada: copia(DEFECTO.secciones[0].portada), mostrarNombre: false, mostrarFirma: false });
    }
    /* Versión 5: la portada es portada.jpg y el logo completo logo-completo.png. */
    if ((dato.version || 0) < 5) {
      const h = d.secciones.find(s => s.tipo === "portada");
      if (h && h.portada.url === "portada.png") h.portada.url = "portada.jpg";
      if (d.logo.completo === "portada.png") d.logo.completo = "logo-completo.png";
    }
    /* Versión 6: composición con nombre, firma y foto; textos más sobrios. */
    if ((dato.version || 0) < 6) {
      d.secciones.forEach(x => {
        const base = DEFECTO.secciones.find(b => b.id === x.id);
        if (x.tipo === "portada") {
          x.mostrarNombre = true; x.mostrarFirma = true;
          Object.assign(x.portada, { ajuste: "cover", y: 15, gris: false, brillo: 92 });
        }
        if (!base) return;
        const antiguos = { "sobre-mi": "Soy Alexis Araujo. Me interesan", proyectos: "Acá comparto", contacto: "Seguí mi contenido" };
        if (antiguos[x.id] && String(x.texto).startsWith(antiguos[x.id])) x.texto = base.texto;
        if (x.titulo === "Seguime en redes") x.titulo = base.titulo;
        (x.tarjetas || []).concat(x.collage || []).forEach(t => { const i = t.imagen || t; if (i.url && i.url.includes("images.unsplash.com")) i.gris = false; });
      });
      d.idiomas.pt = { ...DEFECTO.idiomas.pt, ...d.idiomas.pt };
    }
    d.version = DEFECTO.version;
    return d;
  }

  /* Devuelve una copia con los textos traducidos. */
  const TRADUCIBLES = ["texto","titulo","etiqueta","boton","nombre","detalle","descripcion","aviso","copyright","frase","periodo","cargo","lugar","nivel","idioma","profesion","ciudad","mensaje"];
  function traducir(d) {
    const dic = d.idiomas.pt, c = copia(d);
    (function andar(o) {
      for (const k in o) {
        if (o === c && (k === "idiomas" || k === "marca")) continue;
        if (typeof o[k] === "object" && o[k]) andar(o[k]);
        else if (TRADUCIBLES.includes(k) && dic[o[k]]) o[k] = dic[o[k]];
      }
    })(c);
    return c;
  }

  /* Idioma elegido por el visitante. */
  const leerIdioma = () => { try { return localStorage.getItem("aa-idioma") || "es"; } catch (e) { return "es"; } };
  const ponerIdioma = i => { try { localStorage.setItem("aa-idioma", i); } catch (e) {} };

  /* Enlace de WhatsApp a partir del número con código de país. */
  const whatsapp = c => { const n = String(c.whatsapp || "").replace(/\D/g, ""); return n ? `https://wa.me/${n}?text=${encodeURIComponent(c.mensaje || "")}` : ""; };

  /* Solo permite enlaces seguros (bloquea "javascript:" y similares). */
  function url(u) {
    u = String(u || "").trim();
    if (!u) return "";
    if (/^(https?:|mailto:|tel:|#)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith("//")) return "";
    return u; // archivo del mismo proyecto, ej.: perfil.jpg
  }

  const CFG = window.AA_CONFIG || {};
  const nube = !!(CFG.SUPABASE_URL && CFG.SUPABASE_KEY);
  const CLAVE = "aa-sitio";

  /* Nombres alternativos para "perfil" y "portada": si la imagen indicada no
     carga, se prueba con estos (GitHub distingue mayúsculas de minúsculas). */
  const variantes = base => [base, base[0].toUpperCase() + base.slice(1)]
    .flatMap(n => ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG"].map(x => n + "." + x));
  function respaldo(img, base) {
    const lista = variantes(base);
    img.addEventListener("error", () => { const s = lista.shift(); if (s) img.src = s; else img.remove(); });
  }

  /* Lee el contenido: Supabase -> (modo local) navegador -> contenido.json -> original */
  async function cargar() {
    try {
      if (nube) {
        const r = await fetch(`${CFG.SUPABASE_URL}/rest/v1/sitio?id=eq.1&select=datos`, { headers: { apikey: CFG.SUPABASE_KEY }, cache: "no-store" });
        const f = await r.json();
        if (f[0]) return preparar(f[0].datos);
      } else {
        const l = localStorage.getItem(CLAVE);
        if (l) return preparar(JSON.parse(l));
      }
    } catch (e) { console.warn("No se pudo leer lo guardado:", e); }
    try {
      const r = await fetch("contenido.json", { cache: "no-store" });
      if (r.ok) return preparar(await r.json());
    } catch (e) { /* el archivo es opcional */ }
    return copia(DEFECTO);
  }

  return { DEFECTO, TEMAS, FUENTES, REDES, CFG, nube, CLAVE, img, red, estilo, copia, combinar, preparar, traducir, leerIdioma, ponerIdioma, whatsapp, url, cargar, respaldo };
})();
