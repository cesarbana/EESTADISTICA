# Matemáticas y Estadística · 6.° a 11.°

Sitio web estático (HTML, CSS y JavaScript, sin instalación) publicado con GitHub Pages:
**https://cesarbana.github.io/EESTADISTICA/**

| Parte | Qué tiene | Quién la ve |
|---|---|---|
| Estadística y Probabilidad | 3 tomos, 20 unidades y 3 proyectos: capítulo en PDF, presentación, cuaderno de Colab y simulacro | Todos |
| Por grado | Guías, laboratorios, bancos, simulacros y tomos de Matemáticas, Estadística y Geometría (6.° a 11.°) | Todos |
| Simuladores | Ley de los grandes números, suma de dos dados, media y mediana, muestras | Todos (funcionan sin internet) |
| Simulacros | Preguntas tipo Saber de los capítulos, calificadas al instante | Todos |
| Zona docente | Libros con respuestas, presentaciones editables con notas, anexos | Solo docentes aprobados |
| Administración | Aprobar o rechazar docentes, subir archivos protegidos, ver la actividad | Solo el administrador |

## Archivos

```
index.html                 Portal público (rutas #/estadistica, #/grado-9/mat, #/simulador/dados…)
assets/estadistica.js      Catálogo del libro de Estadística (IDs de Drive, solo estudiante)
assets/data.js             Catálogo por grado (IDs de Drive, solo estudiante)
assets/simulacros.js       Preguntas tipo Saber (sacadas de los capítulos del libro)
assets/sims.js             Simuladores
assets/config.js           ← AQUÍ se activa la zona docente (Supabase)
cuenta/                    Ingresar · Registro · Olvidé mi contraseña · Nueva contraseña
docente/                   Zona docente
admin/                     Panel de administración
privacidad.html            Política de tratamiento de datos (Ley 1581 de 2012)
supabase/schema.sql        Base de datos, roles y seguridad
supabase/recursos_estadistica.sql   Catálogo inicial del material docente
archivos/                  PDF alojados en el propio sitio (Tomo 1 del estudiante)
sw.js, manifest.webmanifest       Instalación en el celular y uso sin conexión
```

## Zona docente: estado de la configuración

Proyecto de Supabase: **zona-docente** (región São Paulo, plan gratis), creado el 22 de diciembre de 2026.

Ya hecho:
- Base de datos, roles, reglas de seguridad y almacenamiento privado `docente` (`supabase/schema.sql`).
- Catálogo inicial de 49 recursos docentes de Estadística (`supabase/recursos_estadistica.sql`).
- Conexión del sitio en `assets/config.js` (URL y clave publicable, que son públicas).

Falta (solo se hace desde el panel de Supabase, https://supabase.com/dashboard → proyecto *zona-docente*):

1. **Direcciones permitidas.** *Authentication* → *URL Configuration*:
   - *Site URL*: `https://cesarbana.github.io/EESTADISTICA/`
   - *Redirect URLs* (agrega las dos):
     `https://cesarbana.github.io/EESTADISTICA/cuenta/ingresar.html`
     `https://cesarbana.github.io/EESTADISTICA/cuenta/restablecer.html`
2. **Servidor de correo (importante).** El correo que trae Supabase solo envía a los miembros del proyecto y muy pocos mensajes por hora. Para que les llegue a todos los docentes, configura uno propio en *Authentication* → *Emails* → *SMTP Settings*. Con Gmail:
   - En tu cuenta de Google activa la verificación en dos pasos y crea una **contraseña de aplicación** (https://myaccount.google.com/apppasswords).
   - Host `smtp.gmail.com`, puerto `465`, usuario `cesarbana@gmail.com`, contraseña: la de aplicación; remitente: tu correo, nombre «Zona docente».
3. **Correos en español.** *Authentication* → *Emails* → *Templates*:
   - *Confirm signup*: asunto «Confirma tu correo · Zona docente»; texto: «Hola. Para confirmar tu correo y continuar con tu solicitud, pulsa aquí: `{{ .ConfirmationURL }}`».
   - *Reset password*: asunto «Crea una nueva contraseña»; texto: «Pediste cambiar tu contraseña. Pulsa aquí (el enlace vence en una hora): `{{ .ConfirmationURL }}`. Si no lo pediste, ignora este correo».
4. **Volverte administrador.** Regístrate en la página (*Zona docente* → *Regístrate*) y confirma tu correo. Luego, en *SQL Editor*:
   ```sql
   update public.perfiles set rol = 'admin', estado = 'aprobado' where email = 'cesarbana@gmail.com';
   ```
5. **Proteger los archivos.** En *Panel de administración* → *Recursos docentes*, arrastra los PDF y PPTX del docente (los mismos de Drive). Cada archivo se asigna solo a su recurso por el nombre y queda en el almacenamiento privado. Después quita el enlace público de esas carpetas en Drive.

Para empezar de cero en otro proyecto: ejecuta `supabase/schema.sql` y luego `supabase/recursos_estadistica.sql` en el *SQL Editor*, y cambia `assets/config.js`. **Nunca** pegues la clave *service_role* o *secret* en el sitio.

## Cómo funciona el acceso

1. El docente se registra: nombre, institución, municipio, cargo y grados. Debe aceptar la política de datos.
2. Confirma su correo con el enlace que le llega.
3. Queda **pendiente**: puede entrar, pero solo ve el material del estudiante.
4. Tú lo **apruebas** (o rechazas, con un motivo) en el panel. El botón «Avisar» abre un correo ya redactado para él.
5. Aprobado, ve el material del docente. Cada archivo se abre con un enlace firmado que vence en 5 minutos, y cada apertura queda registrada.
6. Puedes **suspender** a alguien en cualquier momento, o darle permisos de **administrador**.
7. «Olvidé mi contraseña» envía un enlace para crear una nueva. Desde «Mi cuenta», cada docente corrige sus datos y cambia su contraseña.

La seguridad no depende de esconder botones: la base de datos solo entrega recursos y archivos a quien está aprobado (reglas RLS de Supabase). Se probó con usuarios pendientes, aprobados, administradores y visitantes sin cuenta.

## Material del estudiante en Drive

Los botones abren archivos de Google Drive. Para que cualquier estudiante los vea, cada archivo del estudiante debe estar compartido como «Cualquier persona con el enlace · Lector». **No compartas carpetas que mezclen estudiante y docente.** Las carpetas de geometría y los «Temas por separado (estudiante y docente)» de 11.° mezclan las dos versiones: comparte esos archivos uno por uno.

## Actualizar contenido

- **Nueva unidad o archivo del estudiante:** agrega su ID de Drive en `assets/estadistica.js` o `assets/data.js`.
- **Nuevo material docente:** panel → *Recursos docentes* → *Nuevo recurso* (o arrastra los archivos).
- **Nuevas preguntas de simulacro:** `assets/simulacros.js` (`k` es la posición de la opción correcta, empezando en 0).

## Costos

GitHub Pages y el plan gratis de Supabase (50.000 usuarios al mes, 500 MB de base de datos y 1 GB de archivos) bastan para este uso. Un proyecto gratis de Supabase se pausa si pasa una semana sin actividad: se reactiva con un clic desde el panel de Supabase.
