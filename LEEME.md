# El Abuelo de las Gangas — publicar y mantener

## Los archivos

| Archivo | Qué es | ¿Lo tocas? |
|---|---|---|
| `index.html` | La web entera | Solo si cambias textos fijos |
| `estilo.css` | El diseño | Casi nunca |
| `app.js` | Funcionamiento **y tu configuración** | **Sí, una vez al principio** |
| `panel-web.html` | Tu herramienta para generar el catálogo | Es tu panel de trabajo |
| `productos.json` | El catálogo real | Se regenera cada semana |
| `img/` | Logo, ilustración del abuelo y fotos fijas | Rara vez |
| `fonts/` | Las tipografías | Nunca |
| `fotos/` | Fotos de los productos | Se regenera cada semana |

---

## Antes de subir nada

Abre `app.js` con TextEdit y cambia el bloque de arriba:

```js
telefono: "34600000000",   // ← tu WhatsApp: 34 + número, sin espacios
```

Con eso, **todos** los botones de WhatsApp de la web quedan apuntando a tu móvil, incluidos los de cada producto (que además llevan el nombre y la referencia escritos en el mensaje).

Ahí mismo puedes ajustar las etiquetas que salen sobre la foto según el estado:

```js
etiquetas: { A: "Nuevo sin usar", B: "Revisado y probado", C: "Con detalle, más barato" }
```

Ojo con esto: la sección **«A mí no me la cuelan»** dice que si un producto tiene un rasguño te lo quedas tú. Si acabas vendiendo producto de grado C, cambia ese texto en `index.html` o estarás prometiendo algo que no cumples. Es el tipo de detalle que se nota.

**El logo** ya está puesto en la cabecera y en el pie (`img/logo.png`), y de él salen el icono de la pestaña (`img/icono.png`) y la imagen que aparece al compartir el enlace por WhatsApp (`img/og.jpg`). Si algún día cambias el logo, sustituye esos tres archivos manteniendo los nombres.

**Falta una foto:** el círculo de la sección del abuelo espera `img/almacen.jpg` (cuadrada, tú en el almacén). Mientras no esté, sale un recuadro avisando. Ponla: esa foto es la que hace creíble todo lo demás.

---

## Publicar (una sola vez)

1. **github.com** → cuenta → **New** → nombre `abuelo` → **Public** → sin marcar casillas → **Create repository**.
2. Pincha **uploading an existing file**.
3. Abre la carpeta y **arrastra lo que hay dentro** (no la carpeta en sí). Las subcarpetas `img`, `fonts` y `fotos` sí se arrastran enteras.
4. **Commit changes**.
5. **vercel.com** → **Continue with GitHub** → plan **Hobby** (gratis) → **Add New… → Project** → **Import** en `abuelo` → **Deploy**. Sin tocar ninguna opción.
6. En 40 segundos tienes la web en línea.
7. Dominio propio: cómpralo (unos 12 €/año) y en Vercel **Settings → Domains → Add**.

Desde ahí, todo lo que subas a GitHub se publica solo en 30 segundos.

> Si abres `index.html` con doble clic en el Mac verás los productos de ejemplo, no los tuyos: el navegador bloquea la lectura de `productos.json` en archivos locales. En Vercel funciona.

---

## La rutina semanal (5 minutos por tanda)

1. Rellenas las fichas en **Panel de Ventas** como siempre. Lo que quieras publicar, en estado `disponible`.
2. **Exportas** el JSON.
3. Doble clic en **`panel-web.html`** y sueltas el archivo dentro.
4. Pones **categoría** (Muebles / Jardín / Juguetes) y **estado** a cada uno. Lo demás viene relleno de tu ficha.
5. **Descargar productos.json** y **Descargar fotos.zip**.
6. Descomprimes y en GitHub: **Add file → Upload files** → arrastras `productos.json` y la carpeta `fotos` → **Commit changes**.

**Lo vendido desaparece solo**: en cuanto cambias el estado en Panel de Ventas a `wallapop`, `mano`, `bizum` o `mio`, deja de salir en la exportación.

**Las tres ofertas del carrusel de arriba** se cogen solas de los primeros productos que tengan foto. No hay que tocarlas.

### Qué campo va a dónde

| Panel de Ventas | Web |
|---|---|
| `referencia` | Va en el mensaje de WhatsApp, no se muestra |
| `descripcion` | Nombre y detalle (editables en Panel Web) |
| `precioInicial` | Precio tachado |
| `precioWeb` | Tu precio |
| `medidas` | Se añade delante del detalle |
| `foto` | Se reduce a 900 px → `fotos/REFERENCIA.jpg` |
| `estado` | Solo se publica `disponible` |

**Comprueba que `precioInicial` es el precio de la web, no lo que te costó a ti.** La página presume de que pones el precio real al lado sin descuentos inventados; si el tachado es falso, se cae toda la promesa.

### Añadir una categoría

En `panel-web.html`, constante `CATS`. La añades ahí y aparece sola como filtro en la web. Si pasas de tres familias, cambia también el texto «3 familias: muebles, jardín y juguetes» del `index.html`.

---

## La rutina automática (lo que quieres usar)

Configúralo una vez y publicar pasa a ser **un botón**.

### Preparación (10 minutos, una sola vez)

1. Sube la web a GitHub y conéctala a Vercel (pasos de arriba).
2. Abre `panel-web.html` → despliega **Publicar directamente en la web**.
3. Sigue las instrucciones de «Cómo se crea el token» que hay ahí mismo: creas un token de GitHub que **solo puede tocar ese repositorio**, con el permiso Contents en «Read and write».
4. Escribe tu repositorio (`tuusuario/abuelo`), pega el token y pulsa **Guardar configuración**.

### A partir de ahí, cada tanda de palé

1. Exportas el JSON desde Panel de Ventas.
2. Lo sueltas en Panel Web.
3. Repasas categoría y estado de los nuevos.
4. **Publicar en la web**.

Y ya está. Sin descargas, sin zips, sin GitHub, sin arrastrar carpetas. Vercel detecta el cambio y republica en menos de un minuto.

### Detalles que te ahorran tiempo

- **Solo sube las fotos que faltan.** Si un producto ya estaba publicado, su foto no se vuelve a subir. Con 100 artículos, la segunda tanda tarda segundos. Si alguna vez cambias fotos y quieres forzarlo, marca «Volver a subir todas las fotos».
- **Todo va en un único commit**, así que el historial de GitHub queda limpio: una línea por tanda, con la fecha y el número de artículos.
- **Panel Web recuerda** la categoría y el estado de cada referencia: la segunda vez solo tocas los productos nuevos.
- Los botones de **Descargar productos.json** y **fotos.zip** siguen ahí por si algún día falla internet o prefieres hacerlo a mano.

### Si algo falla

El registro de abajo te dice qué ha pasado en cada paso. Los errores más típicos:

| Mensaje | Qué significa |
|---|---|
| 401 | El token no vale o ha caducado. Crea uno nuevo. |
| 403 | Al token le falta el permiso **Contents: Read and write**. |
| 404 | El repositorio o la rama están mal escritos. |
| 409 | El repositorio está vacío: sube la web a mano una primera vez. |

### El paso siguiente (cuando quieras)

Lo más eficiente sería que **Panel de Ventas publicara solo**, sin pasar por Panel Web: un botón «Publicar en la web» dentro de tu propia app, que coja los productos en `disponible` y haga lo mismo. La categoría y el estado tendrían que ser campos de la ficha, y entonces el circuito sería: rellenas la ficha en el almacén → botón → web actualizada. Eso ya es tocar tu app, no la web.
