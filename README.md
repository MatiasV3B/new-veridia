# New Veridia: La Deuda

Juego original de mundo abierto en Three.js, sin instalación ni compilación. Historia y mundo: `docs/BIBLIA.md`. Normas y hoja de ruta: `CLAUDE.md`.

## Jugar

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000/`. Necesita internet (Three.js viene de jsDelivr) y WebGL 2. No funciona abriendo el archivo con doble clic.

## Controles

Se pueden cambiar todos en el menú **Controles**.

| Tecla | A pie | En coche |
|---|---|---|
| W A S D | Moverse | Acelerar, girar, marcha atrás |
| Ratón o flechas | Mirar | Mirar |
| Mayús izq. | Correr | |
| C | Agacharse | |
| Espacio | Saltar | Freno |
| E | Entrar, salir, hablar, guardar | Reparar y repostar junto al taller |
| F | Subir a un vehículo | Bajar |
| V | Primera o tercera persona | Cabina o exterior |
| X | Cambiar de hombro | |
| B | Mirar atrás | Mirar atrás |
| P o Escape | Pausa | Pausa |

Un segundo real es un minuto del juego. Entrar en el taller guarda la partida.

## Estado

| Fase | Estado |
|---|---|
| 0. Limpieza y base | Hecha |
| 1. San Marcos jugable | Hecha con modelos por código; pendiente de aprobar |
| 2 a 8 | Sin empezar (ver `CLAUDE.md`) |

La fase 1 incluye el barrio, taller y lavandería con interior, tres vehículos con daño y combustible, día y noche, lluvia que quita agarre, Beto, Loco Ray y Sweetie con rutina, cuatro peatones, minimapa, guardado y ajustes de accesibilidad.

**Propuestas sin aprobar:** el aspecto de CJ y de los vecinos, sus horarios y sus frases no salen de la Biblia. Están en `new_veridia/js/data/npcs.js`.

## Modelos 3D

Todos los modelos actuales están hechos por código en `new_veridia/js/models/`. Para usar un GLB, ponlo en `new_veridia/assets/models/` y anótalo en `manifest.json`:

```json
{ "modelos": { "sedan": { "archivo": "sedan.glb", "yaw": 0 } } }
```

El modelo se ajusta solo a la medida del juego. Si falta o falla, se usa el hecho por código. Los identificadores están en `new_veridia/js/data/models.js`. Funciona con edificios, vehículos y objetos; los personajes todavía no, porque necesitan esqueleto y animaciones. Con un GLB, las ruedas del vehículo no giran.

## Pruebas

```bash
npm test
```

```bash
npm run smoke
```

`npm test` prueba la lógica en Node. `npm run smoke` juega en un navegador y necesita Playwright instalado; con `CAPTURAS=capturas` guarda imágenes. No mide los FPS de un ordenador real.
