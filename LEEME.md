# ALEXIS ARAUJO — Sitio oficial

Todos los archivos van sueltos en la raíz del repositorio (sin carpetas).

| Archivo | Para qué sirve |
|---|---|
| index.html, style.css, script.js | Sitio público |
| admin.html, admin.css, admin.js | Panel de administración |
| tarjeta.html, tarjeta.js | Tarjeta digital con QR |
| datos.js | Contenido original, temas y catálogo de redes |
| perfil.jpg | Foto de perfil |
| portada.jpg | Imagen de portada |
| config.js | Conexión con Supabase |
| supabase.sql | Base de datos y permisos |
| logo.png, logo-completo.png, favicon.png | Marca, sin fondo |

## 1. Subir a GitHub (también desde el teléfono)
1. Descomprima el ZIP (no suba el .zip como archivo: GitHub no lo abre).
2. En el repositorio: Add file > Upload files, seleccione todos los archivos y Commit.
3. Settings > Pages > Deploy from a branch > main > / (root).
4. Sitio: https://USUARIO.github.io/REPOSITORIO/  — Panel: agregue admin.html.

Para probar en una computadora: `python -m http.server` en la carpeta y abra http://localhost:8000

## 2. Fotos de perfil y portada
Panel > Imágenes > pegue el enlace directo > revise la vista previa > Guardar.
`perfil.jpg` es su foto ("Sobre mí"). `portada.jpg` es la imagen de portada (reemplácela con la suya, con ese mismo nombre en minúsculas). `logo-completo.png` es su logo y `logo.png` la firma AA recortada de él.
Pinterest: pegue el enlace del pin (pinterest.com/pin/...) o la dirección de la imagen (i.pinimg.com). Los enlaces cortos pin.it no sirven.
No pegue la dirección de una página (Google, Instagram): debe ser la de la imagen.
Las fotos de tarjetas y collage son provisionales (Unsplash), no son fotos de Alexis.

## 3. Publicar cambios para todos (Supabase, plan gratuito)
Sin este paso el panel trabaja en MODO LOCAL: solo usted ve los cambios, en ese navegador.
1. Cree un proyecto en supabase.com.
2. SQL Editor: ejecute supabase.sql.
3. Authentication > Users > Add user (su correo y una contraseña fuerte). Desactive el registro público (Sign In / Providers > Allow new users to sign up).
4. SQL Editor: ejecute el `insert` comentado al final de supabase.sql con su correo.
5. Project Settings > API: copie URL y clave anon/publishable en config.js y suba el archivo.
6. Entre en admin.html y pulse Guardar una vez.

**Datos:** el panel guarda todo como un documento en la tabla `sitio`; el sitio lo lee al abrirse.
**Seguridad:** Supabase verifica la sesión y las reglas RLS solo dejan escribir a quien esté en `administradores`. La contraseña no está en el código. Nunca use la clave service_role/secret.
El contenido guardado (incluso lo oculto) puede ser leído por cualquiera: no guarde secretos en el panel.

Sin base de datos: Panel > Configuración general > Descargar contenido.json y súbalo al repositorio.
(Con Supabase conectado, Supabase tiene prioridad.)

## 4. Personalizar y ampliar
- Textos, orden, colores, tipografías, temas, logo, redes y productos: desde el panel.
- Nueva sección: Panel > Secciones > elegir tipo > Crear sección. Agregue su ancla al menú en Panel principal.
- Nuevo TIPO de sección: función en `PLANTILLAS` (script.js) y nombre en `TIPOS` (admin.js).
- Nuevo tema: una línea en `TEMAS` (datos.js).
- Estilos: variables al inicio de style.css. Animaciones: clase `.aparece` y duración en Diseño y temas.
- Eliminar elementos: botón Eliminar en cada lista del panel.

## 5. Perfil profesional
- Contacto, WhatsApp y CV: panel > Contacto y CV. Puede subir `cv.pdf` y escribir ese nombre.
- Trayectoria, habilidades e idiomas: panel > Secciones. Se ven cuando tienen datos.
- Portugués: panel > Portugués.
- Tarjeta digital: `tarjeta.html`. El QR apunta a la dirección donde esté publicada.
- Dominio propio: cómprelo en un registrador y configúrelo en Settings > Pages > Custom domain.

## Recursos externos
Font Awesome Free (cdnjs), Google Fonts, Unsplash (imágenes provisionales), supabase-js y qrcode-generator (jsDelivr).

## Límites
- El formulario de contacto abre el correo del visitante (no envía desde un servidor).
- Los proyectos sin enlace abren una ficha; para una página propia, créela y pegue su enlace.
