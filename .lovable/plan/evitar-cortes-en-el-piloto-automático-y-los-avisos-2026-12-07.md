# Evitar cortes en el Piloto automático y los avisos

## Situación verificada
- La tarea publicada se ejecuta cada dos minutos y los registros actuales muestran desconexiones aproximadamente cinco segundos después de cada llamada.
- El código espera a completar comprobaciones, avisos, depósitos y tesorería antes de llegar al Piloto automático. No tiene una continuación independiente de la conexión.
- Esto confirma el problema de duración, pero no demuestra qué operaciones particulares quedaron sin completar: no existen registros de finalización por etapa.
- La corrección de cuentas externas ya está guardada y pasó 28 pruebas; Google y email conservan su billetera protegida. No se probó un acceso real con Phantom ni se publicó.

## Cambios propuestos
1. **Separar las tareas.** Dar al Piloto automático y al seguimiento de rango su propia ejecución, independiente de los avisos de Telegram, entradas de dinero y tesorería. Mantener las comprobaciones de estado aparte.
2. **Trabajo breve y recuperable.** Procesar grupos pequeños con seguimiento persistente, límites de tiempo y recuperación en la siguiente pasada. Confirmar pendientes antes de preparar otra operación; no repetir una transferencia por una respuesta tardía.
3. **Confirmar la recepción rápidamente.** Verificar primero el mecanismo de continuación disponible en el alojamiento y usarlo solo para trabajo acotado; si no permite completar el trabajo de forma segura, usar tareas duraderas separadas. No sustituir la espera actual por promesas abandonadas.
4. **Comprobar los resultados.** Añadir registros sanitizados de inicio, finalización, duración y pendientes por tarea; verificar llamadas cortadas, llamadas superpuestas, fallos de proveedores y recuperación sin duplicaciones.

## Seguridad que se conserva
- Autenticación administrada del programador en cada entrada; nada privado disponible para visitantes.
- Permiso explícito del Piloto, apagado del operador, validación de pertenencia, simulación, límites y firmas actuales sin ampliaciones.
- Bloqueo por billetera y seguimiento independiente por posición; firmas persistidas antes de enviar y confirmación comprobada antes de repetir.
- Avisos deduplicados y controles existentes de entradas, retiros y tesorería intactos.
- No ejecutar movimientos reales para probar sin autorización específica y fondos de prueba.

## Detalles técnicos
- Separar el contenido de `check-system-status.ts` en módulos de trabajo y rutas autenticadas `/api/public/jobs/*`.
- Comprobar las capacidades y los límites reales del Worker antes de elegir la continuación; `waitUntil` por sí solo no garantiza duración ilimitada ni recuperación.
- Usar programación HTTP administrada, nunca SQL manual para sus llamadas; mantener la programación actual hasta que las nuevas rutas estén publicadas y comprobadas.
- Limitar concurrencia saliente a seis por invocación, reducirla si cada unidad abre varias conexiones y conservar cursores persistentes para evitar que los primeros usuarios monopolicen cada pasada.
- Conservar `autopilot_positions`, los recibos antiguos, las concesiones y los límites de firma. Cualquier estado adicional debe ser privado y accesible solo al servicio autorizado.
- Añadir pruebas de desconexión, reintentos, exclusión mutua y progreso justo; comprobar bajo Worker y observar varias pasadas publicadas antes de marcar el aviso como resuelto.

## Resultado y publicación
El Piloto dejará de depender de terminar todas las otras comprobaciones primero, y cada tarea tendrá evidencia de progreso o recuperación. La publicación y el cambio de programación se coordinarán para no dejar llamadas apuntando a rutas inexistentes; el aviso seguirá abierto hasta verificar ejecuciones completas en vivo.