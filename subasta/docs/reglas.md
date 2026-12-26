# Reglas de Subasta

Contadas por Andres el 2026-12-26. Lo marcado como **por confirmar** lo supuso Claude para poder armar la demo.

## Cómo se juega

1. Quien arma la mesa elige cuántos dados (1, 2 o 3; normalmente 1), cuántos números junta cada uno (normalmente 4) y anota los nombres.
2. **Juntar números:** por turnos, cada persona tira hasta completar los suyos. Quedan anotados y todos los ven.
3. **Remate:** por turnos, se tira una vez. Quien tiró decide qué pasa con el número que salió:
   - lo **tacha** de los suyos, si lo tiene;
   - se lo **vende** a alguien que lo necesita, y se tacha el de esa persona;
   - si nadie lo tiene o nadie lo quiere, **pasa** al siguiente.
4. El trato se hace hablando, en la mesa. La app solo anota a quién se le tacha.
5. Quien tacha todos sus números sale, en primer lugar. Los demás siguen hasta que queda uno, que es el último.
6. Al final se ve el orden en que salieron.

## Por confirmar

| Duda | En la demo |
| --- | --- |
| Con 2 o 3 dados, ¿se suman o cada dado es un número? | Se suman |
| ¿Puede salir el mismo número dos veces al juntarlos? | Sí, y cada tiro tacha uno solo |
| Si tienes el número, ¿lo puedes vender igual? | Sí |
| Si un comprador termina en el turno de otro, ¿sale en ese momento? | Sí |
| ¿Quién empieza? | El primero de la lista |
| ¿Los números están a la vista? | Sí, así todos saben a quién ofrecerle |

## Cuánto dura

Medido con 4.000 partidas de 5 personas con 4 números (`node subasta/mock/probar.mjs`). Son los tiros del remate, sin contar los de juntar números, y suponen que siempre se tacha o se vende cuando se puede.

| Dados (sumados) | Partida típica | Tiros que no le sirven a nadie |
| --- | --- | --- |
| 1 | 32 tiros | 46 % |
| 2 | 44 tiros | 62 % |
| 3 | 53 tiros | 70 % |
