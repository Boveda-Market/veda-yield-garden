# Activación de las tareas independientes

El 7 de diciembre de 2026 el usuario confirmó que había publicado y autorizó activar el mantenimiento. Se informó del volumen de 6,480 ejecuciones diarias (720 por tarea), frente a 720 de la llamada anterior, y de su mayor uso de Cloud.

## Programación activa
- Destino de las nueve tareas: `/api/public/jobs/run-monitor`, cada dos minutos (`*/2 * * * *`), autenticación administrada, cuerpo estricto `{"job":"<tarea>"}`.
- `check-system-status` (ID 1) ahora ejecuta `health` en el destino nuevo; la ruta anterior sigue disponible, pero ya no está programada.
- ID 8 `monitor-migrate`; 9 `monitor-predict`; 10 `monitor-cashapp`; 11 `monitor-pyusd`; 12 `monitor-incoming`; 13 `monitor-treasury`; 14 `monitor-autopilot`; 15 `monitor-range`.
- La llamada temporal `monitor-health-validation` (ID 7) se eliminó después de verificar salud. Las otras tres programaciones existentes no cambiaron.

## Evidencia de producción
- Petición sin credenciales a `https://bovedamarket.app/api/public/jobs/run-monitor`: 401, sin iniciar trabajo.
- Salud: respuesta 202 a las 18:30 UTC, seguida de estado persistente `complete` a las 18:30:03 UTC; se confirmó la continuación real después de responder.
- Pasadas de las 18:32 y 18:34 UTC: nueve respuestas 202 por pasada, nueve pares de registros `start`/`complete`, estados persistentes completos y ninguna concesión pendiente. Duraciones observadas entre 0.494 y 8.474 segundos.
- Los últimos cortes `AbortError` observados corresponden a la ruta anterior a las 18:30:05 UTC; no aparecieron cortes nuevos en las dos pasadas posteriores.
- Suite completa: 233 archivos / 1,257 pruebas aprobadas; compilación correcta. No hubo cambios en composición, límites financieros, permisos ni firmas.
- Project monitoring no devolvió avisos pendientes; no se inventó ni reutilizó un ID para resolver uno inexistente.

## Límites de lo verificado
- Cinco billeteras tienen el Piloto habilitado; la tarea admite una por invocación. Con el reinicio del cursor, una vuelta completa requiere hasta seis llamadas (aproximadamente 12 minutos). No equivale a comprobar cada billetera cada dos minutos ni garantiza un rebalanceo exactamente a los cinco minutos.
- No había posiciones con estado `pending` al consultar; no se forzó ningún depósito, retiro, alerta personal ni rebalanceo para probar. La evidencia demuestra ejecución del mantenimiento real, no un comprobante de un movimiento financiero nuevo.
- El presupuesto de 20 segundos evita iniciar nuevas unidades, pero no cancela llamadas ya iniciadas; el entorno permite hasta 30 segundos después de responder. Mantener cursores, concesiones y comprobantes duraderos, y revisar cobertura al aumentar usuarios o si se observan simulaciones lentas.