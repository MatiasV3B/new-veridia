# GTA: New Veridia — memoria del proyecto

## Visión y autoridad de fuentes
- Juego de acción original **GTA: New Veridia — La Deuda de New Veridia**. Tono callejero con humor áspero, lealtades imperfectas y sátira de la privatización urbana; mostrar consecuencias en personas, negocios y barrios. No copiar propiedad intelectual ajena.
- Prioridad narrativa: `docs/BIBLIA.md` (nombres, geografía, trama y finales); briefing técnico: `docs/BRIEFING.md`. Si falta una fuente, dilo y pide el archivo antes de fijar detalles narrativos. No inventes ni renombres zonas, capítulos, integrantes, personajes o finales.
- No supongas que las URL publicadas ni la configuración de Pages están activas: compruébalas antes de afirmarlo.

## Stack y principios técnicos
- HTML + JavaScript ES modules + Three.js **0.188.0** (fijada) cargado desde jsDelivr mediante `importmap` (`three` y `three/addons/`); **sin bundler**. No migres a Godot 4/GDScript ni adoptes una plataforma (PC/mando/consola) sin decisión explícita del usuario.
- Mundo low-poly. Suelo, calles, paredes interiores y colisiones se generan por código. Personajes, vehículos, edificios y props pueden ser GLB creados con ForgeGUI en `new_veridia/assets/models/`, anotados en `manifest.json`. Si un modelo no está en el manifiesto o falla, se usa su versión hecha por código. No usar assets de otros orígenes.
- UI y documentación en español. Ficción original, módulos pequeños y responsabilidades separadas; cambios acotados y compatibles con lo existente. No reemplazar prototipos antes de inspeccionarlos.

## Estructura de referencia
La estructura acordada para el producto modular es `new_veridia/`; adapta la existente con motivo documentado, no dupliques carpetas por inercia.

```text
new_veridia/
├── index.html · css/style.css
├── assets/models/   GLB + manifest.json
└── js/
    ├── main.js      arranque y bucle
    ├── core/        eventos, estado, entrada, reloj, guardado, ajustes
    ├── data/        distritos, vehículos, NPC, modelos, textos
    ├── physics/     colisiones, movimiento, conducción, navegación (sin Three.js)
    ├── world/       San Marcos, interiores, luz, clima, cargador de modelos
    ├── models/      modelos low-poly hechos por código
    ├── entities/    jugador, NPC, vehículo, animación
    ├── camera/      cámara dual
    └── ui/          HUD, menús, minimapa
tests/unit/ · tests/smoke/
```
Convención de ejes: X este, Z sur, Y arriba. Con giro (`yaw`) 0 se mira hacia -Z. Todos los modelos miran a -Z.

La forma abreviada anterior indica módulos agrupados; conserva rutas/nombres que existan en el repositorio hasta proponer y acordar una migración.

## Convenciones de trabajo
- Antes de modificar: lee este archivo y `docs/`; explora `git status`, estructura, HTML, imports y módulos; determina qué versión es la fuente de verdad. Investiga en paralelo solo en modo lectura.
- Usa `TodoWrite` (o la lista de tareas disponible) para pasos verificables. Haz cambios pequeños; valida y revisa el diff en cada unidad lógica.
- No ocultes limitaciones, errores ni pruebas no ejecutadas. No inventes salidas, tests ni estado de publicación.
- No uses `file://` para validar ES modules: arranca servidor HTTP local.
- Nunca hagas `git push` (incluye Pages) sin confirmación explícita. No uses `--force`.

## Comandos y validación
- Arranque local desde la carpeta servida: `python3 -m http.server 8000`; abrir `http://localhost:8000/` (ajusta la ruta si el proyecto vive en subcarpeta).
- Revisar sintaxis de módulos cambiados: `node --check ruta/al/archivo.js` cuando proceda.
- Pruebas: `npm test` (lógica, `node --test`) y `npm run smoke` (navegador; necesita Playwright ya instalado en la máquina).
- Comprueba rutas/imports, respuesta HTTP, consola/carga de módulos y flujo afectado. Usa Playwright/Puppeteer solo si ya está disponible o su instalación está autorizada. Registra qué prueba se hizo y resultado.

## Estado
- En diciembre de 2026 el usuario pidió **rehacer el juego desde 0**. La versión anterior (Fases 1 y 2) sigue en la etiqueta git `archivo-fase2`; no copiar su código.
- `docs/BRIEFING.md` no existe todavía: falta que el usuario lo aporte.
- El avance real de cada fase está en `README.md`.

## Hoja de ruta y puertas de aprobación
0. **Limpieza y base.**
1. **San Marcos jugable:** movimiento, cámara dual, vehículos, interiores, clima, rutinas y guardado.
2. **Diálogo, capítulos 1 y 2, sigilo, inventario y móvil.**
3. **Combate, minijuegos y policía.**
4. **Economía y banda.**
5. **Las otras seis zonas y transporte.**
6. **Capítulos 3 a 11.**
7. **Golpe a El Dorado, capítulos 12 a 14 y tres finales.**
8. **Sonido, rendimiento y pruebas finales.**
- Solicita aprobación explícita antes de implementar cada fase y al cerrar una fase antes de pasar a la siguiente. Si la instrucción del usuario solo pide plan, entrega solo el plan y espera.
- Antes de cambiar stack, estructura de alto impacto, datos persistentes o alcance, presenta opciones, costes y riesgos y espera decisión.

## Definición de terminado
- Alcance aprobado implementado sin ampliar la ficción ni romper flujos existentes; código y README en español donde corresponda.
- Sintaxis/imports/rutas comprobados; servidor local y pruebas pertinentes ejecutadas. Prueba headless solo si realmente disponible y ejecutada; declarar límites.
- Diff revisado, estado git limpio o cambios enumerados, y resumen con archivos, pruebas/resultados, limitaciones y próximos pasos. Commit lógico permitido tras validación; publicar requiere autorización aparte.

## Repositorio y publicación
- Repo indicado: `https://github.com/MatiasV3B/new-veridia`, rama `main`.
- URL de Pages indicada en briefing: `https://matiasv3b.github.io/new-veridia/new_veridia/` (daba 404 el 23-12-2026). Verifica repo, rama y ajustes vigentes antes de confiar en ellos.
- Salida: proyecto modular `new_veridia/`; el `index.html` de la raíz redirige a él. No publicar sin permiso.
