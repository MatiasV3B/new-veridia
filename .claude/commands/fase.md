# Fase $ARGUMENTS — plan, aprobación y ejecución controlada

1. Lee CLAUDE.md y los documentos pertinentes en docs/. Inspecciona estado git y código antes de proponer cambios. No descartes cambios locales.
2. Usa TodoWrite. En modo plan, resume alcance, archivos, dependencias, riesgos, pruebas y criterios de aceptación. No edites todavía.
3. Para y solicita aprobación explícita. Si el usuario pidió solo planificación, termina aquí.
4. Tras aprobación explícita: implementa en cambios pequeños y revisa cada diff. No inventes contenido canónico si falta la Biblia.
5. Ejecuta pruebas reales; valida módulos por servidor HTTP local, no file://. Smoke test headless solo si está disponible; registra limitaciones.
6. Solicita aprobación antes de pasar a otra fase. No hagas push/publicación ni acciones remotas sin permiso explícito.
7. Informa archivos, comandos, resultados, limitaciones y pendientes. Sé claro sobre lo que no se probó.
