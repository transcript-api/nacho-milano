# Nacho Milano · looks por prenda y bolsa
**Borrador, sin modificar la tienda pública ni reemplazar el círculo en producción.** La vista de esta rama usa fotos ya publicadas como prueba de estructura, no el material pendiente. No incluye imágenes, texto de marca ni video de la referencia.

## Qué muestra la referencia

Video vertical en 30 fps, 590 cuadros de video. Un cuadro equivale a cerca de 33 ms; las marcas de abajo corresponden al archivo, no a la duración de una transición HTML medida directamente. Hay movimiento de cámara, por lo que la perspectiva y el toque exacto de cursor son aproximados.

| Archivo | Lo que se ve | Traducción para Nacho |
|---|---|---|
| 0,67–2,17 s | El look enfocado cambia; los laterales son otros looks. A la derecha se sustituyen **sus** prendas, no un catálogo suelto. | Foto editorial dominante, vecinos seleccionables más chicos. Cambiar prendas y encabezado juntos, sin cambiar el alto del bloque. |
| 3,33–3,77 s | El botón de una pieza cambia; la bolsa aparece cerca del suelo, abre la boca y las asas rebotan de manera separada. | Confirmación de variante antes de disparar la escena. Bolsa de papel negro mate, logo blanco, dos asas con puntos fijos y flexión desfasada. No alterar el ritmo de caída que ya aprobó Santi. |
| 3,83–4,43 s | El abrigo sale de su zona, cruza la boca y el frente de la bolsa lo oculta. En reposo se ve un fragmento de tela sobre el borde. | La prenda sale de **su** tarjeta. Separar fondo de la bolsa, prenda y frente para oclusión real. La tela que asoma en el video es una observación, no una instrucción de cambiar la entrada ya aprobada. |
| 4,43–5,13 s | El pie de la bolsa queda quieto mientras las cuerdas terminan de asentarse. La sombra toca primero la huella de la base en perspectiva, no un óvalo flotante separado. | Mantener la huella oblicua y dos sombras: contacto pegado a la base y ambiente suave. En Nacho se conserva la pausa acordada de 1,5 s, no se copia la pausa más corta del video. |
| 5,17–5,33 s y 6,90–7,10 s | Sale la bolsa y queda libre nuevamente el escenario. El segundo agregado repite la interacción por pieza. | Conservar la curva suave hasta el ícono real, sin desplazar el carrito ni bloquear scroll. El nuevo agregado usa su propio talle, color y recibo. |
| 10,83–13,87 s | Se ve otro bloque: el perchero general de la tienda. Al seleccionar una prenda, esta se destaca y el resto queda al fondo. | No confundir el perchero general con el perchero particular de cada look. Mantener el perchero general de Nacho y su lugar en la portada. |
| 14,80–16,60 s | Una compra individual repite la bolsa; se distingue el lateral plegado, la abertura, un asa que cede más y el desprendimiento de la sombra al salir. | Usar la misma escena también en fichas, no un segundo carrito ni una física distinta. No inventar espalda o recorte a partir de una foto de campaña. |

## Qué probar con la primera sesión de fotos

- Un look completo con espacio lateral para la bolsa; hasta tres prendas reales de ese look. No rellenar con una tercera si solo se fotografiaron dos.
- Por prenda/color: frontal, espalda y tejido, más frontal transparente si la foto de catálogo trae un fondo. Para girar un modelo se necesitan vistas reales registradas; las fotos nuevas no se espejan para fabricar una espalda.
- Traducir etiquetas, pero no IDs ni colores canónicos. Mantener el talle que se eligió en la pieza correspondiente.
- Ensayar una sola pieza primero: elegir talle, confirmar el incremento exacto, ver salir el recorte desde su posición, seguir deslizando, abrir el carrito y recargar. Repetir con una segunda pieza en el mismo look y comprobar que no agregó la tercera. Validar la sección original, el probador y la foto real antes de reemplazar el círculo.
- En Shopify, mapear cada combinación producto/color/talle a su ID de variante nativo y confirmar el resultado de su carrito antes de animar. La vista de prueba trabaja con el carrito actual, no prueba Shopify ni mueve dinero.
