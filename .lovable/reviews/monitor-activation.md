# Activación pendiente de las tareas independientes

El usuario eligió **solo guardar**, sin publicar ni cambiar programación (7 de diciembre de 2026). El cron actual y su ruta siguen intactos; los nuevos trabajos están preparados, pero no activos. No marcar el aviso `error_log_finding_541edf69b90aca89346cdd255b19b3a9` como resuelto antes de verificar producción.

## Validación antes de activar
- Las pruebas locales cubren autenticación, validación, continuación registrada, desconexión simulada, concesiones, avance persistente y límites antes de nuevas firmas.
- La entrada local real devuelve 401 a visitantes, 400 a una petición autenticada con override y 503 cuando el entorno no suministra `Request.waitUntil`; en ese caso no inicia trabajo.
- El adaptador Nitro instalado añade `Request.waitUntil` en Cloudflare; verificarlo en un artefacto Worker antes del cambio. El sandbox local no permite demostrar la continuación real después de responder.
- El límite de la plataforma es 30 segundos después de responder o desconectarse. El presupuesto de 20 segundos evita iniciar más unidades, pero no cancela una llamada en curso; los registros duraderos y los cursores permiten recuperarla. No prometer duración ilimitada, finalización garantizada de simulaciones lentas ni escala ilimitada.

## Secuencia con autorización explícita de publicación
1. Publicar y comprobar `/api/public/jobs/run-monitor`: autenticación administrada, respuesta 202 rápida y registro `start`/`complete` del trabajo **health**, sin lanzar firmas reales para esta prueba.
2. Listar la programación actual de nuevo. Crear ocho llamadas HTTP administradas con el mismo intervalo de dos minutos (`*/2 * * * *`), destino `/api/public/jobs/run-monitor` y cuerpo exacto `{"job":"migrate"}`, `{"job":"predict"}`, `{"job":"cashapp"}`, `{"job":"pyusd"}`, `{"job":"incoming"}`, `{"job":"treasury"}`, `{"job":"autopilot"}` y `{"job":"range"}`. Nombres: `monitor-<job>`.
3. Actualizar la llamada existente `check-system-status` por su ID/nombre recién listados para mantener el intervalo y usar el destino nuevo con `{"job":"health"}`. No cambiar el cron mediante SQL ni escribir credenciales en código. La ruta vieja queda disponible como compatibilidad, pero deja de ser el destino programado.
4. Los bloqueos de firmas y registros pendientes existentes se conservan. Las nuevas tareas generales tienen su propia concesión, mientras el Piloto mantiene su bloqueo por billetera; evitar superposición temporal innecesaria con el cron anterior.
5. Observar varias pasadas: respuestas 202, duraciones, finalizaciones, recuperación de pendientes, ausencia de errores por desconexión y avance por todos los usuarios. Cada nueva llamada suma 720 ejecuciones diarias: nueve independientes suman 6,480 al día, frente a 720 de la llamada anterior. Confirmar ese volumen con el operador antes de crear la programación.
6. Revisar la duración de la simulación más lenta y el tiempo de vuelta del cursor por billetera. Si no caben o hay demasiados usuarios, mantener el aviso abierto y adaptar a una cola duradera o particiones por invocación, sin ampliar permisos ni recortar comprobaciones de transacciones.

No se crearon nuevas llamadas programadas, no se cambió la existente y no se ejecutaron movimientos de dinero durante esta revisión.