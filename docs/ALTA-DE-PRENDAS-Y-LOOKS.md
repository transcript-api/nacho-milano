# Altas de prendas y looks · Nacho Milano

## Qué pedir al fotógrafo

- Por prenda y color, un frontal limpio y un recorte real de **esa misma prenda y color** con transparente (WebP o PNG), sin percha, modelo ni sombra de fondo. Un frontal transparente ya sirve para ambas cosas. Mantener caída, forma, color y textura de la prenda original.
- Para la ficha: espalda, perfil y detalle de tejido. Mantener iluminación consistente, el mismo ángulo en cada color y espacio para el recorte. No inventar vistas faltantes.
- Por look: un retrato editorial completo, preferiblemente vertical 4:5, con aire alrededor, más los IDs y colores exactos de hasta tres prendas que lleva. El retrato no sustituye los recortes individuales. La captura de referencia marca la composición, no las fotos ni los textos.
- Pedir junto con las fotos el nombre de catálogo, colores, talles disponibles y referencias/SKU confirmadas. No usar nombres de archivos como stock o precio.

## Preparar en el sitio

1. Guardar fotos aprobadas dentro de `assets/`. Agregar al JSON de catálogo una entrada con el esquema de las demás: ID estable `nm-...`, nombre, categoría, descripción e idioma, `draft:true` y `colors` con nombre, talles y `photos.front`. Si el frontal no tiene transparencia, agregar `photos.cutout`.
2. `node scripts/preparar-catalogo.mjs --check` comprueba datos, rutas y recortes. Luego `--write` genera las fichas nuevas con la misma plantilla y actualiza el catálogo del navegador. No modifica la ficha individual que ya existe, salvo versionar la carga del catálogo, ni publica nada. Si las fotos aún no llegaron, no crear productos de relleno.
3. En este sitio, verificar un talle de cada color: la compra suma inmediatamente la variante real a la bolsa y solo después cae el recorte correcto. Confirmar compra rápida y movimiento reducido. No activar el checkout de Shopify como parte del alta de fotos.

## Looks por prendas (borrador)

En `drafts/looks-por-prenda/` está el componente editorial y su formato. Montar con `NMLooksPorPrenda.mount(host, look)` después de los scripts del catálogo, estilos y puente del carrito. El módulo resuelve los IDs y colores antes de renderizar, enlaza a la ficha exacta y permite elegir talle y agregar **una pieza**, sin agregar el resto. No está montado en la portada: el círculo actual queda intacto hasta revisar el video y tener las fotos definitivas. Para Shopify, resolver cada pieza al ID de variante nativo y conectar al carrito nativo; probarlo en un tema borrador.
