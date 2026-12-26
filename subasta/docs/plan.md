# Plan de Subasta

Estado (2026-12-26): Andres eligió **Puesto** y pidió publicar la demo. Faltan confirmar las dudas de las [reglas](reglas.md). La app no está empezada: lo publicado es la demo.

## Idea

Un remate en la Cancha: toldo azul, cartulinas con números y un dado. La app tira, anota y dice a quién le toca; la gracia pasa en la mesa.

## Pantallas

| Pantalla | Qué manda |
| --- | --- |
| Mesa | Dados, números, teléfonos y nombres. Empezar |
| Invitar (solo si cada uno usa su teléfono) | El código y quién ya entró |
| ¿Quién eres? (invitado) | Tocar tu nombre |
| Partida | El dado, a quién le toca y qué hacer con el número |
| Final | El orden de salida. Otra ronda |

## Tres maneras de ver la partida

- **Puesto (elegido):** una fila por persona. Se encienden los que necesitan el número y se toca la fila. Nada cambia de lugar.
- **Remate:** solo quien juega, con el dado grande y botones. No se ve a los demás.
- **Pizarra:** ordenada por número, con quién necesita cada uno. Con muchas personas y 2 o 3 dados se aprieta.

## Diseño

- Colores: toldo `#13489a`, sombra `#0d3576`, cartulina `#f7f9ff`, tinta `#0c1c3d` y un acento, amarillo flúor `#f5f03c`: lo que se puede tocar o tachar ahora.
- Letra: Rubik, la misma de Golden Chip, por ahora.
- Movimiento: el dado gira 0,4 s con el resultado ya puesto, y la raya se dibuja al tachar. Nada hace esperar.
- Un segundo toque muy seguido no decide una venta, y la última decisión se puede deshacer hasta el siguiente tiro.

## Con y sin servidor

- **Sin servidor:** la partida entera en un solo teléfono, que se pasa o lo maneja uno.
- **Con servidor:** cada uno ve la mesa en su teléfono y se le prende su turno. Alcanza con lo que `mesa-api` ya hace: ver [servidor.md](servidor.md).
- Quien no tenga teléfono o se quede sin batería juega desde el de quien armó la mesa.

## Referencias

Vistas solo en su descripción o en artículos, sin probar las apps:

- [Shut the Box](https://apps.apple.com/app/id493056500), dados y números que se cierran: se toca directo la ficha que coincide.
- [Jackbox](https://www.builtinchicago.org/articles/jackbox-games-design-party-pack): en el teléfono, pocos controles y solo lo del momento.
- [Number Stepper, de 21st.dev](https://21st.dev/@uvain/components/liro-number-stepper.md): menos y más para cantidades chicas. Solo la idea, sin código.

## La demo

```powershell
npm run build -w subasta       # crea subasta/dist/index.html, un solo archivo
node subasta/mock/probar.mjs   # prueba las reglas
```

Para comparar los tres diseños, abrirla con `#disenos` al final de la dirección. En "Cada uno", los otros teléfonos son inventados y juegan solos.
