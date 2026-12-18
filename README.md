# New Veridia — Fase 1: San Marcos

Prototipo original de mundo abierto en Three.js, ES modules y geometría low-poly creada por código. La escena se centra en San Marcos y el Taller Los Hermanos. No pretende ser una campaña completa: combate, NPC con rutinas, lluvia, misiones y los demás distritos están fuera de esta fase.

## Cómo ejecutar

### Proyecto modular (recomendado)
1. Descomprime `new_veridia_fase1.zip`.
2. Sirve la carpeta con un servidor HTTP local, por ejemplo: `python3 -m http.server 8000` dentro de `new_veridia`.
3. Abre `http://localhost:8000` en un navegador WebGL moderno. Se necesita conexión para descargar Three.js desde un CDN.

### Archivo único
Abre `new_veridia_fase1.html` directamente o sírvelo por HTTP. JavaScript está integrado en el HTML; Three.js sigue cargándose desde el CDN. En algunos navegadores, el bloqueo de módulos externos bajo `file://` puede impedir iniciar WebGL; si ocurre, usa servidor local.

## Controles
- **W/A/S/D:** caminar / conducir.
- **Shift:** correr.
- **C:** agacharse.
- **Espacio:** saltar a pie / freno de mano en el coche.
- **Mouse:** mirar; clic en escena para activar Pointer Lock.
- **V:** alternar primera y tercera persona a pie o conduciendo.
- **F:** subir/bajar del vehículo cercano.
- **E:** entrar/salir del taller o guardar en el punto interior.
- **Esc:** pausar/reanudar.

## Sistemas incluidos
- Menú de partida nueva, carga y dificultad **Fácil / Normal / Difícil**.
- Pausa con guardar, cargar y salir al menú. Guardado versionado en localStorage; no se guarda con `inCombat` activo. Autosave al entrar al taller.
- Movimiento, salto y colisión AABB sencilla a pie; conducción arcade con aceleración, frenado, dirección sensible a velocidad, combustible y daño por colisión.
- Tres coches estacionados; cámara dual, minimapa canvas, reloj, prompts y mensajes de guardado.
- Bloque urbano con calles, aceras, edificios, canal, vías del patio ferroviario, lavandería de Sweetie, mercado y taller con interior básico.

## Límites conocidos de esta fase
- La ciudad es un blockout geométrico, no una reproducción final ni una malla de mapa navegable extensa; edificio/interiores son representaciones simplificadas.
- El bloque `inCombat` es solo una bandera sin sistema de combate.
- No hay peatones, tráfico, audio, animaciones completas, clima dinámico ni tareas narrativas jugables.
- Se utiliza CDN externo para Three.js y fuentes; para la primera carga hace falta Internet.
- Física deliberadamente arcade y cámara de coche simplificada. El portón funciona como paso de entrada/salida contextual, no como animación móvil.
