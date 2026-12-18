# New Veridia — Fase 2: San Marcos

Prototipo original de mundo abierto en Three.js y ES modules. La Fase 2 conserva el bloque base de San Marcos e incorpora sistemas jugables de inventario, combate abstracto, sigilo, teléfono táctico, guardias y retos en tiempo real. Basado en la biblia narrativa «La Deuda de New Veridia»; todo escenario y equipo son ficción.

## Ejecución

Desde `new_veridia/`, servir por HTTP: `python3 -m http.server 8000`; abrir `http://localhost:8000`. Three.js se obtiene desde CDN, por lo que requiere Internet. `new_veridia_fase2.html` es el archivo único (también carga Three.js desde CDN).

## Controles

- WASD moverse; Shift correr; C agacharse; Espacio saltar/freno; ratón mirar; V cámara; F vehículo.
- E usar puerta/objeto, iniciar minijuego; I inventario (junto a coche abre maletero); Tab o P teléfono; Escape pausar o cerrar reto.
- 1/2/3 pistola/SMG/escopeta; clic izquierdo disparar; R recargar; G despejar encasquillamiento; Q cobertura; Z disparo a ciegas; X cambio de hombro; F cuerpo a cuerpo cerca de guardia; T distracción; H ocultar cuerpo de prueba.
- En retos, introducir la secuencia que muestra el panel con WASD. No detiene el reloj ni la IA.

## Sistemas de Fase 2

- Inventario limitado por peso en ropa, mochila, maletero y alijo del taller, con interfaz de transferencia.
- Armas de tres clases, munición y reserva, retroceso representado por dispersión, desgaste, recarga, posibilidad de atasco y mantenimiento (en taller conceptual); salud, blindaje y reaparición hospitalaria con coste. El guardado se bloquea en combate.
- Cobertura manual, fuego a ciegas, cambio de hombro y combate cuerpo a cuerpo de prueba. Detección por guardias/cámaras, ruido, agacharse y distracciones; HUD de detección. Cuerpo ocultable como prototipo.
- Smartphone con mapa/mensajes y acciones locales de cámaras, puerta, alarma y rastreo ficticio.
- Minijuegos de cerradura, caja fuerte y panel eléctrico con tiempo real, fallo recuperable y botín sucio de prueba.
- Guardias con patrulla simplificada, persecución, ataques y estado de moral básico.
- Persistencia v2 con lectura/migración de save v1.

## Escenario para probar

Patio ferroviario al oeste de San Marcos (aprox. coordenadas X=-48, Z=24): guardias, cámaras, puerta electrónica, caja fuerte y efectivo sucio. Acércate y pulsa E para la cerradura; pulsa E junto al punto del alijo para guardar objetos; puede abrirse con minijuego o teléfono. Accede, usa E frente a la caja y supera el reto para recibir el botín. Los ataques activan combate y las cámaras/guardias elevan detección.

## Limitaciones conocidas

Vertical slice de sistemas, no simulación completa. El botín/materiales son marcadores ficticios; la penetración material y la balística no están implementadas en el prototipo. Moral sólo modela una reacción parcial, no IA táctica avanzada con rendición consistente. La cobertura, el asomo y el cambio de hombro son estados/controles básicos. Hacking y minijuegos son interacciones abstractas, no procedimientos reales. Transferencia selecciona el primer objeto de la lista; guardado automático de armas/inventario/estado de misión no está completo. Algunas acciones de mantenimiento, tracking, distracción, cadáveres y panel son prototipos contextuales. Sin navegador headless instalado no se reporta prueba visual automatizada. Requiere CDN externo para Three.js y tipografías.

## Archivos

Módulos nuevos en `js/systems/`, `js/ai/` y `js/ui/phase2.js`; integración en `js/main.js`, actualización de `index.html`, `css/style.css` y `README.md`. Se conserva `new_veridia_fase1.html`.

## Salida independiente

El archivo `new_veridia_fase2.html` integra CSS y módulos JavaScript dentro del HTML; conserva el importmap/CDN de Three.js.
