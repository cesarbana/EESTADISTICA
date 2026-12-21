# Sitio: Estadística y Probabilidad

Sitio estático (HTML/CSS/JS puro, sin instalación) para presentar la colección
«Estadística y Probabilidad», tu perfil académico y el avance de la futura
Colección de Matemáticas.

## Estructura
```
index.html         → Página de inicio (colección, autor, próximamente)
tomo1.html          → Unidades y descargas del Tomo 1 (6.°–7.°)
tomo2.html          → Unidades y descargas del Tomo 2 (8.°–9.°)
tomo3.html          → Unidades y descargas del Tomo 3 (10.°–11.°)
matematicas.html    → Página "próximamente" de la Colección de Matemáticas
assets/css/         → Hoja de estilos (colores y tipografía del libro)
assets/js/          → Menú móvil
assets/docs/tomoN/  → Aquí van tus PDF (o las instrucciones para enlazarlos)
```

## Antes de publicar: completa los enlaces
Los botones de descarga (📘 📗 🐍 🖥️) apuntan a `href="#"` como plantilla.
Sigue las instrucciones de `assets/docs/tomo1/LEEME.md`,
`assets/docs/tomo2/LEEME.md` y `assets/docs/tomo3/LEEME.md` para poner los
enlaces reales (a Google Drive o a archivos subidos al propio repositorio).
También reemplaza en `index.html` los enlaces de Google Scholar y CvLAC.

## Publicar gratis en GitHub Pages
1. Entra a [github.com](https://github.com) con tu cuenta y crea un repositorio
   nuevo, por ejemplo `estadistica-y-probabilidad` (puede ser público).
2. Sube todos los archivos de esta carpeta al repositorio. Puedes hacerlo:
   - Desde la web: botón **Add file → Upload files**, arrastras todo el
     contenido de esta carpeta (incluida la carpeta `assets`), y confirmas.
   - O con git, desde una terminal:
     ```
     git init
     git add .
     git commit -m "Primera versión del sitio"
     git branch -M main
     git remote add origin https://github.com/TU-USUARIO/estadistica-y-probabilidad.git
     git push -u origin main
     ```
3. En el repositorio, ve a **Settings → Pages**.
4. En "Source" elige la rama `main` y la carpeta `/ (root)`, y da clic en
   **Save**.
5. En 1–2 minutos GitHub te mostrará la URL pública, algo como:
   `https://TU-USUARIO.github.io/estadistica-y-probabilidad/`
6. Cada vez que subas un cambio (por ejemplo, un nuevo PDF o un enlace), la
   página se actualiza sola en uno o dos minutos.

## Actualizaciones futuras
Cuando tengas listas las unidades de la Colección de Matemáticas, crea
`tomo-mat-1.html` (puedes copiar la estructura de `tomo1.html`) y enlázalo
desde `matematicas.html`.
