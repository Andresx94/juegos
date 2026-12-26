# Subasta y el servidor

**No hace falta cambiar `mesa-api` para la primera versión.** Es una propuesta: todavía no se probó con el servidor.

## Cómo funcionaría

- Cada teléfono escucha los avisos en vivo (`/vivo`). No hace falta WebSocket ni preguntar a cada rato.
- La partida completa va en el `dato` de una persona, con un número de `paso` que sube en cada jugada. Todos usan la del `paso` más alto.
- Solo escribe quien tiene el turno. Para cada jugada: tira o decide, sube el `paso` y manda su `dato`.
- Al juntar números, cada tiro se ve en su teléfono y se manda uno solo al terminar, como pidió Andres.
- Quien arma la mesa manda la lista de nombres; los que entran eligen el suyo. Si dos eligen el mismo, queda el que entró primero.
- El turno de quien no entró lo juega el teléfono de quien armó la mesa.

## Qué revisar al construir

- **Tamaño:** el `dato` tiene un tope de 1 KB. Con 12 personas hay que guardar la partida resumida (los números como texto corto, no el objeto completo).
- **Reinicio del servidor:** al volver con `rehacer`, cada teléfono manda su último `dato` y gana el `paso` más alto.
- **Quien se va en su turno:** quien armó la mesa puede jugar por esa persona. Si los dos escriben a la vez, hay que elegir siempre igual (por ejemplo, el `id` más bajo).
- **Trampa:** el dado lo tira el teléfono, así que alguien que sepa programar podría elegir su número. Entre amigos alcanza.

## Pedido opcional, para más adelante

Que el servidor tire los dados. Solo si importa evitar trampas.
