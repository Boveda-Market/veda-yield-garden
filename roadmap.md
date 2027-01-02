## Reemplazo de posiciones clásicas amplias
- [x] Cierre y reapertura en 69 bins con recibos durables, fondos exclusivos del cierre y protecciones conservadas.
- [x] 69 pruebas dirigidas y versión de producción aprobadas; hallazgo de cierre fallido corregido y cubierto por prueba. Cierre real de Bool simulado en 989 bytes, sin firmas.
- [x] 2,307 pruebas generales aprobadas; cierre de Bool también simulado con el motor publicado bajo el entorno local de producción (965 bytes), sin firmar. Política existente verificada por lectura, sin ampliar permisos.
- [ ] Activación: espera publicación y primer reemplazo real; la reapertura completa no se ejercitó en la red con dinero.

## Tanda selectiva de Doble o Nada
- [x] Pausar nuevas 5 min; principal 15 min 33.0%–34.9% y reentrada 60.0%–64.9%; perfiles separados, abiertas y presupuesto conservados.
- [x] Compilación limpia y revisión independiente sin hallazgos.
- [x] Pruebas completas aprobadas: 2,288 pruebas en 344 archivos.
- [ ] Activación: espera publicación; cada 15 min, 96 arranques diarios.

## Sobrante solo tras un recentrado confirmado
- [x] Un recentrado en vuelo guarda su sobrante previsto como provisional; solo al confirmarse en la red pasa a sobrante real (sumando el que ya estuviera pendiente).
- [x] Si el recentrado falla, vence o se interrumpe, esa previsión se descarta: el piloto no puede cambiar a SOL tokens que ya estaban en la billetera.
- [x] 2.287 pruebas aprobadas y compilación limpia.
- [ ] Activación pendiente de publicación.

## Segundo intercambio automático del sobrante
- [x] El sobrante del token que queda fuera de los rangos tras un recentrado Pro se cambia a SOL/USDC en una operación aparte, simulada y verificada (débito exacto del token, mínimo garantizado en la moneda del par y todos los rangos intactos), cuando vale $0.50 o más.
- [x] Se registra solo en el historial de la posición, sin aviso por Telegram; si ya no llega al mínimo o lo cambiaste a mano, se olvida y no se reintentan.
- [x] 50 pruebas dirigidas y 2,285 del proyecto aprobadas. Falta publicar y observar el primer cambio real.
- [ ] Activación: espera publicación del dueño.

## Ampliación Pro de varios rangos
- [x] Hasta ocho rangos Pro; conservar distribución con intercambio según proporción real, límite de sobrante 3%, todos los rangos verificados al cosechar/salir y límites privados intactos.
- [x] 91 pruebas dirigidas y build de producción aprobados; WAR/SOL detectada sin bloqueo por sus cinco rangos y valorada en lectura real. Simulaciones de intercambio frenadas por impacto/liquidez, sin firmas; no se cambió autorización ni configuración.
- [x] Tamaño de la operación corregido: un intercambio neto, reparto afinado al precio final y reposición por pesos; WAR/SOL (4 rangos, fuera de rango) preparada en 1,215 de 1,232 bytes con recentrado, Autocompound, salida y valor verificados en simulación real, sin firmas. 94 pruebas dirigidas.
- [ ] Primer recentrado real de WAR/SOL: espera publicación. No probado con más de 4 rangos reales ni en el runtime de publicación local.
- [ ] Activación publicada: espera publicación del dueño.

## Posiciones propias: piso móvil y área compacta
- [x] Sin stop inicial; piso desde +60% que conserva 80% de ganancia máxima (valor + cosechas), junto a Take Profit por precio; salidas y recibos conservados.
- [x] Área dedicada en Billetera, con métricas de última revisión, dirección completa y ajustes desplegables.
- [x] 73 pruebas dirigidas aprobadas; compilación correcta y revisión sin hallazgos críticos/altos. Panel ES/EN comprobado con datos de ejemplo en celular/escritorio, sin desbordes y métricas iniciales visibles. Sesión privada y salidas reales no ejercitadas.
- [ ] Activación publicada: espera publicación por el dueño.

## Precio exacto en 5 min y techo de reentrada
- [x] 5 min solo 45.0%–45.9% y reentrada opuesta 60%–69.9% con perfiles nuevos; principal de 15 min, abiertas y presupuesto conservados.
- [x] 72 pruebas dirigidas aprobadas.
- [ ] Activación: espera publicar; arranques cada 15 min, 96 diarios.

## Protección de posiciones propias del dueño
- [x] Take Profit por escalones de PnL (por defecto +30%) que solo cosecha comisiones a SOL/USDC sin cerrar, mínimo 0.005 SOL / $1; el piso móvil queda como único cierre. Falta publicar y observar la primera cosecha real.
- [x] Guardar pisos −20% / 0% / +20%, capital y cosechas verificadas por posición.
- [x] Evaluar cada revisión, salir a wSOL/USDC sin reabrir y conservar recibos/reintentos.
- [x] Controles ES/EN y avisos; 74 pruebas dirigidas y 12 vistas de la tarjeta comprobadas. Salidas simuladas contra SOL: Pro en Node y producción local, clásica en Node; sin firmas. No probada una salida real ni un par contra USDC.
- [ ] Activación real: publicación y encendido de la protección por el dueño; permiso Pro si aún no está concedido.

## Posición DLMM Pro del dueño
- [x] Detectar y validar la posición Pro recién abierta ($LEANBOY / SOL), NFT y dueño.
- [x] Simular el recentrado real fuera de rango y en producción local, sin firmar ni enviar; mismo NFT, saldos e impacto verificados. Política Privy separada registrada.
- [x] Tarjeta real en ocho vistas ES/EN móvil/escritorio con datos de ejemplo; 59 pruebas dirigidas y 2,223 del proyecto aprobadas. Permiso actual del dueño verificado: renovación segura disponible. Compilación correcta; revisión de autorización corregida y comprobada.
- [ ] Activar el mantenimiento: espera publicación y «Autorizar piloto Pro» del dueño en Billetera › Avanzado; primer recibo real pendiente de esos pasos.

## Avisos de desarrollo y Beta
- [x] Añadir avisos discretos ES/EN en pies, bienvenida existente, Sobre, Estado y Términos; Beta solo en logo interno.
- [x] Nueve pruebas aprobadas; veinte vistas ES/EN en celular/escritorio comprobadas, sin desbordes; compilación correcta. Bienvenida privada añadida sin cambiar su frecuencia, no abierta con sesión real.
- [ ] Disponibilidad pública: espera publicación.

## Retirar bloqueo de volumen y evaluar consenso
- [x] Evaluar consenso de últimas tres rondas, flujo agresivo y tendencia de 60 min; análisis preliminar, no validación futura.
- [x] Retirar el bloqueo conservando el volumen silencioso, las abiertas y la versión publicada.
- [x] 61 pruebas dirigidas aprobadas: consenso, volumen alto y freno antiguo, reentrada, abiertas y panel.
- [x] Implementar consenso ≥2/3 en entrada principal 15 min; conservar 5 min y reentrada.
- [x] Activado: publicado como v24.

## Reentrada opuesta de prueba
- [x] Una reentrada de $5 tras trail, opuesto ≥55%, perfil separado, espera 60 s, fuera del último minuto y margen máximo positivo; abiertas conservadas.
- [x] 57 pruebas aprobadas: reglas, presupuesto, perfil en historial privado y compatibilidad; compilación correcta y revisión sin hallazgos.
- [ ] Activación: espera publicación; 15 min, 96 arranques al día.

## Piso alto de 4 horas
- [x] Nuevas pruebas: +60%/80%, sin stop, pausa final 2 min; abiertas, 15 min y presupuesto conservados.
- [x] 57 pruebas aprobadas: reglas, pausa final, compatibilidad, seguimiento, comisiones, tarjetas e historial; compilación correcta.
- [ ] Activación: espera publicación (15 min, 96 arranques al día).

## Flujo de Bitcoin para análisis
- [x] Fuente pública Coinbase, métricas separadas de future.news; entradas y presupuesto intactos.
- [x] Captura acotada por bloque y guardado privado de CVD 60 s, Taker Ratio y OBI.
- [x] 55 pruebas aprobadas; captura real de las tres señales, privacidad y ejecución anterior verificadas; compilación y revisión sin hallazgos.
- [ ] Activación: espera publicación (15 min, 96 arranques al día).

## Contexto de movimiento BTC para análisis
- [x] Referencia privada de BTC por bloque, minutos completos, cambios 5/15 min, rango y dirección provisional; entradas y presupuesto intactos.
- [x] 42 pruebas aprobadas; referencia real BTC comprobada, guardado sin duplicados en transacción deshecha, acceso privado verificado, compilación correcta y revisión independiente sin hallazgos.
- [ ] Activación: espera publicación (15 min, 96 arranques al día).

## Registro de comportamiento de rondas
- [x] Guardar el recorrido Sube/Baja de BTC 5 min, 15 min y 4 h sin abrir jugadas; reglas v13 y presupuesto intactos; versión publicada v13 conservada.
- [ ] Activación: espera publicación (mismos arranques cada 15 min, 96 al día).

## Prueba selectiva v13
- [x] Entrada BTC 15 min 33%–36%, 4–12 min, piso +60%/80%, $5 y una entrada; 5 min en pausa.
- [x] Revisión cada 5 s; ejecución v12 y jugadas anteriores conservadas; presupuesto sin reiniciar.
- [x] 33 pruebas aprobadas: reglas, compatibilidad, comisiones y tarjetas; compilación correcta.
- [ ] Activación: espera publicación (15 min, 96 arranques al día).

## Piso alto de 15 minutos
- [x] Nuevas pruebas: +70% de ganancia → piso del 80% del máximo, sin stop loss; 5 min en pausa, abiertas/4 h/manual intactas.
- [x] 34 pruebas aprobadas: reglas, comisiones, tarjetas y compatibilidad con v11 publicada; compilación correcta y revisión sin hallazgos.
- [ ] Activación: espera publicación.

## 15 min sin ventas y 5 min en pausa
- [x] Nuevas pruebas BTC 15 min: hasta el cierre sin ventas, una por ronda; 5 min en pausa; $5 fijos; 4 h y pruebas abiertas intactas.
- [x] Versión publicada v10 conservada para su ejecución abierta.
- [ ] Activación: espera publicación.

## Ajuste de 5 minutos de la prueba automática
- [x] Nuevas pruebas BTC 5 min: entrada 25%–26.9% con 2–4 min restantes, meta fija +50%, límite −35% y pausa final de 30 s; 15 min, 4 h y pruebas abiertas intactas.
- [x] 52 pruebas aprobadas; versión publicada v9 conservada para su ejecución abierta.
- [ ] Activación: espera publicación.

## Stop tardío de la prueba automática
- [x] Nuevas pruebas BTC 15 min: activar −35% desde 4 min restantes, preservar pausa final, piso y perfiles anteriores.
- [x] 38 pruebas aprobadas; compilación correcta y revisión independiente limpia. v8 publicada conservada; texto nuevo ES/EN. La prueba general de traducciones detecta 559 faltantes previos ajenos a este cambio.
- [ ] Activación: espera publicación.

## Panel de tarjetas terminadas
- [x] Abrir las terminadas en un panel centrado con filtros, desglose y limpieza; abiertas visibles.
- [x] Comprobar apertura, cierre sin borrado y confirmación en celular/escritorio.

- [x] 5 pruebas aprobadas y panel comprobado con datos de ejemplo en celular/escritorio ES/EN, Día/Noche; compilación correcta.

## Organización de la prueba automática
- [x] Resumen neto primero, abiertas separadas, terminadas compactas con filtro por duración; presupuesto y manual plegables, sin duplicados.
- [x] Limpiar todas las terminadas con confirmación; conservar análisis, acumulados y pruebas abiertas.
- [x] Verificar privacidad, filtros, limpieza y tarjetas en celular/escritorio ES/EN.

- [x] 38 pruebas aprobadas; compilación correcta y revisión sin hallazgos críticos/altos; filtros, desglose y limpieza con datos de ejemplo en celular/escritorio ES/EN, Día/Noche.
- [ ] Disponibilidad en el sitio público: espera publicación.

## Piso móvil y tarjetas de análisis
- [x] Piso +20%→+10%, +40%→80% del máximo en nuevas pruebas; preservar perfiles anteriores y reentradas controladas.
- [x] Bitácora en tarjeta; resultados plegados persistentes hasta Cerrar, sin borrar análisis, con paginación.
- [x] 66 pruebas aprobadas; tarjetas ES/EN en celular/escritorio y Día/Noche comprobadas con datos de ejemplo; compilación correcta. La revisión señaló v6 por un manifiesto antiguo; el registro actual de ejecuciones confirma v7 publicada con un run abierto, conservada según la guía.
- [ ] Activación: requiere publicación; mantiene 15 min, 96 arranques al día y consultas de seguimiento que consumen Lovable Cloud.

## Reentradas y prueba de 4 horas
- [x] BTC, reentrada tras meta al lado opuesto, espera 60 s, hasta 3 intentos en 15 min y 4 h; 5 min conserva una entrada.
- [x] Guardado, seguimiento prolongado, estadísticas por duración y versión publicada v6 conservada.
- [x] 51 pruebas aprobadas; compilación correcta; tarjeta y horario 4 h comprobados con datos de ejemplo en celular/escritorio, ES/EN y Día/Noche. Revisión sin hallazgos críticos o altos.
- [ ] Activación: espera publicación; reglas provisionales de 4 h confirmadas.

## Seguimiento en la tarjeta automática abierta
- [x] Porcentajes Sube/Baja de la misma ronda, valor y PnL estimado en dólares y porcentaje, reloj restante; sin modificar la estrategia.
- [x] 19 pruebas aprobadas; tarjeta comprobada con datos de ejemplo en celular/escritorio, ES/EN y Día/Noche; compilación correcta.

## Horario de la ronda en las pruebas recientes
- [x] Mostrar el intervalo local de la ronda de 5/15 min desde su cierre real, sin confundirlo con entrada o cierre anticipado.
- [x] 16 pruebas aprobadas; desglose comprobado con datos de ejemplo en celular/escritorio, ES/EN y Día/Noche. Revisión sin hallazgos.

## Tiempos de pruebas automáticas recientes
- [x] Hora local de entrada y duración de cierre en segunda línea; contador de abiertas, ES/EN.
- [x] 13 pruebas aprobadas; cuatro vistas ES/EN en celular/escritorio y Día/Noche con datos de ejemplo: duración fija, contador activo y sin desbordes. Revisión sin hallazgos.

## Prueba automática solo BTC en 5 y 15 min
- [x] Solo Bitcoin; 5 min 25%–31% con 2–4 min restantes y meta +50%; 15 min 28%–35% con 4–12 min y meta +40%; límite −35%; ejecución publicada v5 conservada.
- [x] Ganancia neta acumulada destacada, total y por 5 min / 15 min, ES/EN.
- [ ] Activación: espera publicación del sitio.

## Ampliar prueba automática a ETH y SOL
- [x] BTC, ETH y SOL 15 min con las mismas reglas y presupuesto compartido; ejecución publicada v3 conservada.
- [x] Moneda identificada en tarjetas activas e historial ES/EN; 32 pruebas aprobadas y ocho vistas de tarjetas en celular/escritorio y Día/Noche comprobadas, con datos simulados. Revisión sin hallazgos críticos o altos.
- [ ] Activación ampliada: espera publicación.

## Nueva tanda de la prueba automática sin dinero
- [x] Solo Bitcoin 15 min, entrada 28%–35% con 4–12 min restantes, meta +40% / límite −35%, una jugada por ronda; prueba manual sin cambios.
- [x] Presupuesto simulado de $100 editable con reinicio, comisiones estimadas descontadas, pausa al agotarse y aviso único por Telegram.
- [ ] Activación: espera publicación del sitio.

## Cierre automático de la prueba sin dinero
- [x] Cerrar al dispararse ganancia protegida o límite de pérdida, también bajo el nivel; conservar desglose hasta Borrar, sin cambiar protección real.
- [x] 23 pruebas y cuatro vistas ES/EN de celular/escritorio: cierres, acumulado, persistencia al recargar y borrado manual comprobados; compilación correcta. Sin dinero ni firmas reales.

## Avisos de cierre automático
- [x] Guardar motivo y venta estimada en avisos privados de la cuenta; campanita con lectura y borrado.
- [x] 24 pruebas aprobadas y cuatro vistas ES/EN en celular/escritorio con avisos simulados; motivos, resultados, lectura, borrado y aislamiento comprobados. Sin jugadas ni firmas reales.

## Protección de rebotes en prueba
- [x] Sin meta fija; proteger 60% de ganancia máxima desde +20%, límite −35%, dos cuentas y pausas conservadas.
- [x] Reglas, traducciones y tarjeta ES/EN comprobadas en celular/escritorio con datos simulados; sin firmas reales.

## PnL en vivo de Doble o Nada
- [x] Separar valor de venta menos inversión del premio posible en tarjeta grande y filas compactas, ES/EN.
- [x] 29 pruebas y cuatro inspecciones ES/EN en celular/escritorio con valores simulados; compilación correcta. Sin compras ni firmas reales.

## Ocultar la espera hasta recargar
- [x] Cancelar conserva el intento y oculta la espera durante esta carga; Descartar espera elimina el recordatorio, también en Doble o Nada.
- [x] 27 pruebas; cuatro inspecciones ES/EN en celular/escritorio con espera simulada: Cancelar conserva, recargar reabre y Descartar borra. Sin compras ni firmas reales.

## Colchón de $1 en Doble o Nada
- [x] Reducir a $1 solo en compras para jugadas de $5, con o sin reserva faltante; jugadas mayores y bóvedas sin cambios.
- [x] Desglose ES/EN en la tarjeta de compra y primera jugada: reserva, colchón, saldo, redondeo y USDC a recibir; conservar aviso.
- [x] 55 pruebas dirigidas aprobadas; revisión sin hallazgos. Sin compras ni firmas reales.

## Avisos de Coinbase en Telegram
- [x] Pausar la programación separada de 5 minutos y retirarla del registro; conservar versión publicada para ejecuciones abiertas.
- [x] Integrar incidentes relevantes y resolución explícita en la revisión de estado existente de cada 2 minutos, sin otra programación; preservar avisos únicos y límite/cursor del monitor.
- [x] 47 pruebas aprobadas y cuatro recorridos ES/EN en celular/escritorio: minimizar, restaurar progreso y retomar $10 con fondos simulados. Sin compras, firmas ni mensajes de Telegram reales.
- [x] Compilación correcta y 14 pruebas aprobadas: avisos únicos, resolución explícita, incidentes separados y fallos sin falsas resoluciones. Conexión Telegram verificada sin enviar mensajes de prueba.
- [ ] Activación automática: espera publicación del sitio.

## Espera minimizable del primer depósito
- [x] Seguir explorando / ✕ conserva monto y bóveda; franja con progreso, aviso oficial y cancelación explícita.
- [x] Retomar al llegar nuevos USDC en Billetera; mismo navegador por 24 horas, sin autorización nueva inventada ni compras repetidas.

## Artículo bilingüe sobre Pump.fun
- [x] Añadir artículo ES/EN, portada ilustrada, tabla, enlaces internos y metadatos.
- [x] Cuatro vistas ES/EN en celular y escritorio: portada, tabla, metadatos y ausencia de desbordes; índice ES/EN y sitemap comprobados. Compilación correcta.

## Tarjeta de Doble o Nada en «¿Ganar dinero gratis?»
- [x] Insertar la misma tarjeta BTC 5 min debajo del primer párrafo (ES/EN), marcada como promoción y fuera de la lectura en audio.
- [x] Seis vistas ES/EN, 360/393/1280 px y Día/Noche: tarjeta entre el primer párrafo y el primer subtítulo, ronda en vivo, enlaces, logo, sin desbordes; el audio lee el artículo completo sin la promoción; Sube abre la tarjeta de Sofía y al cerrar se queda en el artículo. 25 pruebas aprobadas y compilación correcta. Sin jugadas ni firmas reales.

## Pendiente: canal de precios en vivo de Doble o Nada
- [ ] Migración al canal nuevo: espera credenciales y suscripción; Angel no las tiene y prefiere mantener el respaldo gratuito.
- [x] Solicitar el precio de respaldo al abrir, sin la espera inicial de 8 segundos ni aclaraciones nuevas.

## Artículo bilingüe «¿Ganar dinero gratis?» + posts X/Threads
- [x] Generar portada ilustrada y publicar artículo ES/EN con tabla comparativa, enlaces internos y metadatos SEO.
- [x] Verificar rutas ES/EN en celular y escritorio, índice del blog y sitemap. Compilación correcta.
- [x] Entregar posts cortos listos para copiar para X y Threads.
- [x] Sustituir el pie de foto de portada por un consejo práctico (ES/EN) y eliminar el recuadro inicial del artículo.

## Eliminar comisión de reclamos de Doble o Nada
- [x] Reclamos y conversión sin cargo de Bóveda ni nueva comisión de afiliados; actualizar recibo, Litepaper, guías y Términos ES/EN.
- [x] 22 pruebas aprobadas, incluida conversión sin deducción; doce vistas ES/EN en celular/escritorio verificadas. Compilación correcta y revisión sin hallazgos. Sin reclamos ni firmas reales.

## Litepaper público y hoja de ruta
- [x] Documento ejecutivo ES/EN con comisiones, límites, riesgos y roadmap propuesto sin fechas.
- [x] Ocho vistas ES/EN, celular/escritorio y Día/Noche: documento, navegación interna, metadatos, tarifas y enlaces desde / y /en comprobados. Compilación correcta.

## Optimizar Regala Bitcoin
- [x] Investigar palabras clave y competencia con Semrush US; distinguir intención de tarjetas para comercios.
- [x] Portada dedicada ES/EN, beneficios, tres pasos, preguntas y metadatos; acceso privado conservado.
- [x] Ocho vistas ES/EN, celular/escritorio y Día/Noche: acción en primera pantalla, enlaces, preguntas, canonical e imagen compartida; compilación correcta. Sin enviar regalos ni abrir acceso público.

## Optimizar Paracaídas financiero
- [x] Foto editorial propia, tres beneficios, cierre enfocado en reserva y accesos lavanda de Sofía ES/EN; avisos conservados.
- [x] Ocho vistas ES/EN, celular/escritorio y Día/Noche: foto cargada, sin desbordes, dos enlaces guiados y acceso a consultoría web; guía de primera bóveda comprobada ES/EN. Compilación correcta.

## Optimizar Ahorro cbBTC
- [x] Enfoque cbBTC ES/EN, paleta Coinbase y botones de Sofía con acceso recurrente.
- [x] Doce vistas ES/EN, Día/Noche, 360/393/1280 px: botones en primer pantallazo, guía activa, preguntas y sin desbordes; acceso recurrente ES/EN comprobado. Once pruebas aprobadas y compilación correcta.

## Logo y portada de origen
- [x] Conservar origen 24 horas y unificar enlaces del logo; mantener Atrás.
- [x] 36 pruebas y cuatro recorridos ES/EN en móvil/escritorio: Alcancía → Bitcoin → Billetera → recarga → logo, entrada directa, blog, guías, términos, regreso paso a paso y fallback.

## Imagen de Alcancía digital
- [x] Añadir fotografía cálida y verificar carga ES/EN en celular y computadora.
- [x] Consejo breve ES/EN comprobado en ocho vistas, imagen cargada y enlaces conservados.

## Tarjetas centradas
- [x] Centrar tarjetas compartidas y convertir Periodo y Posiciones abiertas de Billetera.
- [x] Ocho vistas ES/EN, celular/escritorio y Día/Noche: acceso y Sofía centrados, tarjetas largas y cierre con Atrás/X; 37 pruebas aprobadas. Paneles privados convertidos, no ejercitados con una cuenta con posiciones.

## Tarjetas ámbar y reserva cbBTC
- [x] Aclarar las tarjetas protagonistas de Paracaídas y Alcancía; copy cbBTC con analogía 401(k) en Alcancía ES/EN.
- [x] Dieciséis vistas ES/EN, 393/1280 px y Día/Noche: color, textos, aclaración legible, enlaces y sin desbordes.

## Tarjetas y acceso a Bitcoin de Coinbase
- [x] Tarjetas naranja Bitcoin en Paracaídas y Alcancía ES/EN, enlaces comprobados en 16 vistas.
- [x] Los dos botones «Abrir Bóveda Market» de / y /en llevan a la carta Bitcoin de Coinbase; navegación comprobada en ocho vistas ES/EN, celular/escritorio y Día/Noche.

## Portada global y consultoría
- [x] Reemplazar / y /en por la portada institucional, conservar cartas Bitcoin y Doble o Nada.
- [x] Formulario corto ES/EN con validación, consentimiento y envío privado al correo de consultoría.
- [x] Ocho vistas ES/EN, Día/Noche y celular/escritorio; navegación y SEO comprobados. 41 pruebas aprobadas; revisión sin hallazgos críticos o altos. Envío real de prueba mostró fallo, sin confirmación falsa ni evento de envío.
- [ ] Entrega del correo: espera corrección del dominio en Más → Emails; comprobar después.

## Carta de venta Doble o Nada
- [x] Sugerida continuidad visual y frase «Predicciones de Polymarket, con la experiencia de Bóveda Market»; textos no modificados sin aprobación.
- [x] Paleta azul e Inter solo en esta portada ES/EN, conservando Sube/Baja verde/rojo.
- [x] Nueva paleta e Inter comprobadas en ocho vistas, con montos, pausa, SEO y navegación.
- [x] Reemplazar tarjeta estática por la tarjeta BTC 5 min del blog, con sello Polymarket y carga separada.
- [x] Ocho vistas ES/EN, celular/escritorio y Día/Noche: reloj real, monto $20, pausa/reanudación, sello, enlaces y SEO comprobados; sin enviar jugadas.
- [x] Página dedicada ES/EN, botón directo a Doble o Nada, sin atribución Privy; portada Bitcoin intacta.
- [x] Ocho vistas ES/EN en 393/1280 px, Día/Noche: botón visible en primera pantalla, preguntas, canonical, hreflang y navegación a Doble o Nada comprobados. Trece pruebas de las portadas anteriores aprobadas; compilación correcta. Sin órdenes ni fondos reales.
- [ ] Publicación e indexación: requieren despliegue y comprobación posterior en Google.

## Vista previa del rediseño de Doble o Nada
- [x] Elección, seguimiento y resultado interactivos con datos inventados; juego real intacto.
- [x] Ocho vistas celular/escritorio, ES/EN y Día/Noche: elección, seguimiento, resultado y regreso comprobados; sin órdenes reales.

## Tarjetas de Radar 5M
- [x] Vista separada de pista, espera y racha con datos inventados; sin modificar Doble o Nada.
- [x] Ocho vistas ES/EN en celular/escritorio y Día/Noche comprobadas, con selección de $20 y lado sin enviar jugadas; compilación correcta.

## Regreso sin jugada elegida después de Coinbase
- [x] Todas las recargas desde Doble o Nada conservan monto, moneda y duración y piden elegir Sube/Baja de nuevo.
- [x] Dos entradas de compra, nueva ronda y aviso ES/EN cubiertos por pruebas; pantalla pública comprobada en 393/1280 px, sin compras ni firmas reales.
- [ ] Regreso real de Coinbase con la cuenta del usuario: requiere publicación y su compra.

## Reserva de Doble o Nada y tarjetas bilingües
- [x] Cotizar y preparar solo el faltante hasta 0.01 SOL para jugadas; conservar reserva de bóvedas.
- [x] Desglose de jugada, reserva, colchón, saldo y USDC a recibir; tarjetas de reserva sin referencias a abrir bóvedas y textos ES/EN.
- [x] 122 pruebas aprobadas; ocho vistas ES/EN en 393/1280 px con reserva ilustrativa comprobadas: desglose, colchón solo para $5, totales y botón visible. Compilación correcta; revisión sin hallazgos críticos o altos. Sin compras ni firmas reales.

## Colchón solo para la jugada mínima
- [x] Aplicar $2 únicamente a jugadas de $5; montos mayores sin colchón, conservando reserva y USDC exactos.
- [x] 69 pruebas aprobadas: cálculo y compra ES/EN, saldo parcial y reserva. Compilación correcta; sin compras ni firmas reales.

## Coinbase para Doble o Nada
- [x] Sumar colchón visible de $2 solo a compras para jugadas y conservar mínimo $5.
- [x] Verificar saldo y reserva con lecturas frescas al regresar; conservar monto y permitir completar faltantes.
- [x] 91 pruebas aprobadas: cálculo, compra, retorno suficiente/insuficiente y reservas; entrada pública con Sofía comprobada ES/EN en 393/1280 px. Compilación correcta; revisión sin hallazgos críticos o altos.
- [ ] Compra y regreso reales con sesión del usuario: requieren su autorización; no se ejecutaron compras ni firmas.

## Organización del área de Guías
- [x] Agrupar el índice ES/EN por objetivo en seis paneles compactos, con Empieza aquí abierto; conservar búsqueda y todos los enlaces.
- [x] Ocho vistas ES/EN en 393/1280 px y Día/Noche comprobadas: apertura/cierre, 31 enlaces únicos conservados, búsqueda, estado sin resultados y navegación a la guía. Cuatro pruebas de búsqueda aprobadas; compilación correcta.

## Botón y navegación de guías
- [x] Recuperar contraste del botón de Doble o Nada y separar el estilo de botones/enlaces en todas las guías.
- [x] Más guías en panel compacto desplegable con enlaces ES/EN conservados.
- [x] Ocho vistas ES/EN en 393/1280 px y Día/Noche comprobadas: contraste del botón ≥4.75:1, apertura/cierre, enlaces localizados y botón → rondas. Sin pagos ni firmas.

## Tarjeta del artículo como la sección
- [x] Precio grande, reloj, montos rápidos y Sube/Baja con premio estimado; duelo debajo, conservando Sofía y enlaces.
- [x] ES/EN en 393/1280 px: precio, montos $5/$20, premio estimado, pausa, enlaces y Sofía conservando $20 comprobados con ronda ilustrativa; 31 pruebas aprobadas. Sin firmas ni pagos reales.

## Simplificar detalles de Doble o Nada
- [x] Quitar estilos de gráfica, cuatro pasos e historial reciente; mantener Quién va ganando siempre visible sin cambiar operaciones.
- [x] ES/EN en 360/393/1280 px: elementos retirados, Quién va ganando visible, Sube/Baja y duelo en primer pantallazo y $20 → acceso comprobados con ronda ilustrativa; 30 pruebas aprobadas, sin firmas ni pagos.

## Cabecera mínima de Doble o Nada
- [x] Logo y En vivo en una fila; ayuda discreta, Polymarket al pie y descripción directa de la duración seleccionada.
- [x] ES/EN en 360/393/1280 px: primer pantallazo, ayuda, descripciones de 5 min/15 min/4 h y entrada con $20 comprobados con datos ilustrativos. Treinta pruebas aprobadas; sin firmas ni pagos.

## Doble o Nada en el primer pantallazo
- [x] Una tarjeta para selectores, precio, reloj, monto, Sube/Baja y duelo; información repetida y estilos alternativos plegados.
- [x] Ir con la mayoría secundario debajo del duelo y sin animación llamativa; mismo criterio y revisión.
- [x] ES/EN en 360×800, 393×852 y 1280×1800: precio y reloj, montos, Sube/Baja y duelo antes de la navegación; $20 → acceso, detalles, estilos, movimiento y movimiento reducido comprobados con datos ilustrativos. Treinta pruebas aprobadas; sin firmas ni pagos reales.

## Avisos directos
- [x] Quitar frases directas de pérdida en portadas y tarjetas de la app ES/EN, conservando información neutral, Términos, pie legal y artículos.
- [x] Portada y Sofía ES/EN en 393/1280 px comprobadas; 29 pruebas de jornada y tarjeta aprobadas. Sin firmas ni compras reales.

## Pista del duelo
- [x] Línea central punteada hacia la izquierda en artículo y Doble o Nada, con pausa y movimiento reducido.
- [x] Artículo y sección ES/EN comprobados en 393/1280 px con ronda ilustrativa: movimiento, pausa y movimiento reducido, sin cambiar porcentajes.

## Primera jugada guiada desde el blog
- [x] Sofía, monto editable con botones $5/$10/$20/$50 y vista previa viva, antes del acceso compartido.
- [x] Continuar tras Google/email con compra solo Coinbase, conservando monto y reserva real; regresar para elegir una jugada nueva.
- [x] 82 pruebas aprobadas; Sofía → $20 → acceso ES/EN en 393/1280 px verificado con ronda ilustrativa. Revisión independiente sin hallazgos críticos o altos. Sin compras ni firmas reales.
- [ ] Google y compra Coinbase reales: requieren publicación y el dispositivo del usuario.

## Entrada desde Doble o Nada
- [x] Conservar la elección en un borrador de 30 minutos tras Google/email y pasar a la sección sin esperar la billetera en el blog; acceso directo Google/email sin pantalla intermedia.
- [x] Abrir la revisión normal con $5 en la ronda actual al volver de registro o fondeo; mantener la autorización y los límites, incluyendo la reserva faltante en Comprar USDC.
- [x] 136 pruebas aprobadas; tarjeta → acceso comprobado ES/EN en 393/1280 px con ronda ilustrativa, $5 conservados y sin desbordes. Revisión independiente sin hallazgos críticos o altos. Sin firmas ni compras reales.
- [ ] Acceso Google y compra Coinbase reales: requieren el dispositivo del usuario y publicación.

## Cómo reclamar en Doble o Nada
- [x] Guía y artículo ES/EN: disponibilidad tras el cierre, autorización, dólares disponibles, comisión y conversión pendiente, sin plazo garantizado.
- [x] Ocho vistas ES/EN en 393/1280 px comprobadas, sin desbordes; textos de espera y conversión visibles. Sin reclamos ni firmas reales.

## Esperas de Doble o Nada
- [x] Conservar rondas abiertas con cuotas extremas o ausentes, bloquear nuevas jugadas y distinguir esperas con ruedas animadas en artículo y sección.
- [x] 54 pruebas aprobadas; artículo ES/EN en 393/1280 px y sección en celular comprobados con rondas ilustrativas: extremo → cuota ausente → próxima ronda → recuperación, reloj, gráfica conservada, pausa y movimiento reducido. Compilación correcta; revisión independiente sin hallazgos críticos o altos. Sin firmas ni fondos reales.

## Tarjeta interactiva BTC 5 min
- [x] Tarjeta retirada de la guía ES/EN y conservada en el artículo; Guía completa blanco y duelo suave comprobados con ronda ilustrativa en cuatro recorridos ES/EN a 393/1280 px; pausa congela el gráfico. Quince pruebas pasan.
- [x] Versión ligera con duelo real de 96 px, sin explicaciones, enlaces ni ejemplos de dinero; pausa sin destellos. Catorce pruebas y cuatro recorridos ES/EN a 393/1280 px aprobados, altura 244–252 px y sin desbordes.
- [x] Datos reales, reloj de la ronda y precios; sin porcentajes ni premios inventados.
- [x] Sube/Baja guarda la elección y abre acceso o revisión normal; sin firmar ni mover fondos.
- [x] 35 pruebas aprobadas; ronda real, pausa y acceso con intención conservada comprobados ES/EN a 393/1280 px, sin desbordes. Estado de ronda ausente comprobado con respuesta ilustrativa.
- [ ] Completar acceso y revisión con una cuenta real después de publicar: requiere el dispositivo del usuario; el proveedor de acceso no admite localhost.

## Doble o Nada: quién decide el resultado
- [x] Insertar la tarjeta BTC 5 min debajo de la respuesta corta, con enlace a la guía y sin botón duplicado; quince pruebas aprobadas y cuatro recorridos ES/EN a 393/1280 px, pausa y enlaces comprobados, sin desbordes.
- [x] Artículo ES/EN con fuentes oficiales, portada editorial, metadatos y enlaces de entrada/salida.
- [x] Respuesta rápida y enlaces a rondas/artículo al inicio de la guía ES/EN.
- [x] Cuatro recorridos ES/EN a 390/1280 px: guía → artículo → rondas, portada cargada, metadatos, enlaces y sin desbordes; compilación correcta.
- [ ] Publicar: pendiente de despliegue.

## Acceso rápido para usuarios que regresan
- [x] Recuperar «Bienvenido de nuevo» en / y /en; conservar carta cbBTC para visitantes nuevos y campañas.
- [x] Once pruebas aprobadas; bienvenida, portada completa, recarga y campañas comprobadas ES/EN a 390/1280 px. Compilación correcta; huella y sesión real pendientes del dispositivo del usuario.
- [x] Explicar navegador vs. apertura desde el ícono; no cambiar la instalación sin confirmación.

## Jornada de Avanzado (Opción A)
- [x] Billeteras propias exploran y retiran libres; antes de depositar o mover a otra bóveda completan llave → email, con comprobación también en el servidor.
- [x] Aviso y botón «Cerrar sesión y cambiar billetera»; cerrar sesión desconecta la extensión.
- [ ] Probar con una billetera real (Phantom/Jupiter) tras publicar: requiere la extensión y la llave del usuario.

## Espera Coinbase dentro de la secuencia
- [x] Mostrar la tarjeta de progreso desde «Recibiendo tus USDC», con Cancelar y Volver a intentar; conservar espera de jugadas y controles de depósito.
- [x] 125 pruebas de recuperación y depósito aprobadas; tarjeta real y cancelación comprobadas en ocho vistas ES/EN a 390/1280 px. Compilación correcta; sin mover fondos.
- [ ] Repetir regreso real después de publicar: requiere sesión y compra del usuario.

## Recuperar el verde de la app
- [x] Verde en controles y navegación, neutros limpios; conservar portada cbBTC y bóveda Bitcoin naranja.
- [x] Portada, Billetera y Bóvedas comprobadas a 390/1280 px en Día/Noche, sin desbordes; contraste compartido mínimo 4.65:1. Tres pruebas de portada pasan y compilación correcta. Sin sesión privada ni movimientos de fondos.

## Portada principal cbBTC
- [x] Usar la carta de venta en / y /en, con metadatos propios; conservar variantes y enlaces antiguos.
- [x] Portada y canonical comprobados en ES/EN a 390/1280 px, Día/Noche, preguntas y botón a Billetera; ocho pruebas aprobadas y compilación correcta.

## Carta de venta Bitcoin de Coinbase
- [x] Página propia ES/EN, beneficios visuales, interés compuesto, origen de intereses, tres pasos y preguntas frecuentes; portada principal intacta.
- [x] Verificado a 390/1280 px en ES/EN y Día/Noche: acción visible en primera pantalla, preguntas, sin desbordes y navegación a Billetera; ocho pruebas de portadas pasan y compilación correcta. Sin operaciones financieras.
- [ ] Publicar la carta de venta: espera autorización del usuario.

## Sugerencias de Memoria (25 dic 2026)
- [x] Cierre de bóvedas: una sola regla para volver a revisar la cotización, usada por bóvedas regulares y de rango.
- [x] Depósito combinado: montos y posiciones leídos por nombre de paso; registros guardados siguen siendo válidos.
- [x] «Balance total»: cálculo compartido en Billetera y Mi Portafolio; las jugadas abiertas de Doble o Nada no cuentan y tienen su tarjeta compacta en Mi Portafolio (decisión de Angel).
- [x] Regalos: la regla de reembolsos apartados queda solo en la base de datos, con prueba que avisa si aparece un estado nuevo; definición activa comprobada.
- [ ] Ver el nuevo total en Billetera con una jugada abierta real: requiere sesión y una jugada del usuario.

## Artículo: llave privada en papel
- [x] Portada original y datos de seguridad revisados.
- [x] Artículo bilingüe con enlaces, SEO y advertencias claras.
- [x] Verificar en celular/escritorio: ES/EN, portada, enlaces y SEO; seis pruebas del blog aprobadas.
- [x] Publicación solicitada.
- [ ] Confirmar disponibilidad pública: el despliegue sigue pendiente; la comprobación todavía devuelve 404.
- [x] Guardar versiones breves de X y Threads en Buffer: dos borradores confirmados, sin publicar en redes.

## Activar una reserva desde cero
- [x] El toque explícito reemplaza el borrador anterior por Bitcoin con $10, limpia su pausa y abre el selector sin priorizar el recordatorio ni los centavos.
- [x] Conservar recuperación normal, historial y registros de operaciones iniciadas; 37 pruebas aprobadas y tarjeta real comprobada con datos ilustrativos a 393/1280 px. Sin firmas ni fondos reales.
- [ ] Repetir con packratagent en el teléfono: requiere publicación y sesión del usuario.

## Consultas al regresar de Coinbase
- [x] Billetera y depósito comparten la lectura completa; las monedas se consultan juntas en dos programas, con cuenta verificada y últimos valores conservados.
- [x] Revisiones repartidas en minutos pares/impares, con dos minutos por trabajo; horarios y ejecuciones reales confirmados. Retrasos acotados dentro de cada grupo se activan al publicar.
- [x] 176 pruebas específicas aprobadas; consulta compartida comprobada en navegador a 393/1280 px con datos ilustrativos, sin mover fondos. Revisión independiente sin hallazgos críticos o altos. Producción compilada y abierta bajo Wrangler local; llamada sin sesión rechazada.
- Comprobación general: 1,761/1,765 pruebas pasan; cuatro fallos en preguntas frecuentes y cobertura EN ajenos al depósito, sin modificar esos contenidos.
- [ ] Repetir el depósito adicional real de $3: requiere publicación, refresco y autorización del usuario.

## Cierre tras envío y reintentos de depósito
- [x] Añadir ✕ solo tras enviar el depósito; comprobar que cerrar la tarjeta no interrumpe la confirmación ya iniciada.
- [x] Reintentar lecturas transitorias con límite y diagnósticos sin datos privados; compartir la regla de lectura inicial entre teléfono y servidor.
- [x] Tarjeta real aislada comprobada en ES/EN a 393 y 1280 px; pruebas de cierre, recuperación y validaciones aprobadas.
- [ ] Repetir el recorrido real en el teléfono tras publicar; requiere sesión y autorización del usuario.

## Redondeo de Coinbase sin margen extra
- [x] Redondear solo el faltante hacia arriba al dólar entero, sin colchón fijo ni porcentual.
- [x] Nota ES/EN: montos estimados, posible recepción menor y sobrante disponible.
- [x] 36 pruebas aprobadas: dólares exactos, fracciones, saldo existente, reserva y monto enviado a Coinbase. Compilación correcta; sin compras ni firmas.

## Depósito adicional tras Coinbase
- [x] Reintentar la lectura temporal de la bóveda con límite, sin repetir pagos ni firmas.
- [x] Mostrar «Añadiendo fondos a tu bóveda…» y etapas de depósito adicional en ES/EN.
- [x] 83 pruebas aprobadas: recuperación tras reserva pagada, fallo persistente y rechazos reales sin repetir firmas. Tarjeta real aislada comprobada ES/EN a 393/1280 px; compilación correcta.
- [ ] Recorrido real: requiere publicación y sesión del usuario; no mover fondos en las comprobaciones.

## Activación directa con $10
- [x] Abrir el selector desde Billetera sin pasar por «Comenzar»; conservar montos pendientes.
- [x] Sugerir $10 en el primer depósito y añadirlo a los montos rápidos.
- [x] 38 pruebas aprobadas y tarjetas reales comprobadas con datos ilustrativos en 393/1280 px: $10, sin Comenzar y Continuar visible. Sin compras ni firmas.
- [ ] Repetir con la cuenta nueva en el teléfono: requiere publicación y sesión del usuario.

## Inicio simplificado con Sofía
- [x] Cambiar el botón de portada a «Ver el App» y conservar Billetera como destino.
- [x] Dejar una sola introducción «Tu cuenta inteligente»; «Siguiente» abre el acceso sin las dos paradas intermedias.
- [x] Recorrido portada → una introducción → acceso directo → cierre comprobado a 393 y 1280 px; 20 pruebas aprobadas y compilación correcta. Traducciones ES/EN conservadas; sin iniciar sesión ni mover fondos.

## Reserva en Billetera
- [x] Añadir el desglose en dólares y explicación al tocarlo, sin cambiar el total ni las operaciones.
- [x] Explicación, ocultación y precio no disponible comprobados con valores ilustrativos en 390/1280 px y ES/EN; tres pruebas de valoración pasan y compilación correcta. Sin sesión real ni movimientos de fondos.

## Preparación continua después de Coinbase
- [x] Reutilizar la presentación de preparación desde las comprobaciones iniciales, sin botón intermedio en el avance automático.
- [x] Conservar revisión para permisos pendientes, lecturas fallidas, saldo insuficiente y errores; sin modificar transferencias ni firmas.
- [x] 86 pruebas aprobadas; preparación sin botón y revisión con permiso pendiente comprobadas con la tarjeta real a 390/1280 px y en inglés, sin mover fondos.
- [ ] Repetir el regreso real desde Coinbase: requiere publicación y teléfono del usuario.

## Regreso de Coinbase a Billetera
- [x] Normalizar el regreso con Atrás a Billetera y evitar la cotización inicial en Bóvedas durante la compra pendiente.
- [x] Mantener el monto elegido al tocar «Volver a intentar», con cotización nueva.
- [x] Regreso a Billetera sin tarjeta automática comprobado en navegador a 390/1280 px; pruebas del monto, recuperación e historial aprobadas.
- [ ] Recorrido real con cuenta nueva: requiere publicación y sesión del usuario en su teléfono.

## Primer depósito: espera y términos visibles
- [x] Términos y botones juntos en la primera pantalla; comprobados con la tarjeta real y datos simulados a 360/390/1280 px, también en inglés.
- [x] Consultas verificadas paralelas; historial profundo omitido únicamente tras confirmar en la red que la billetera no tiene transacciones. Precios, reserva y verificación conservados.
- [x] 67 pruebas aprobadas y compilación correcta; revisión independiente sin hallazgos graves. Sin mover fondos.
- [ ] Repetir el recorrido real y medir la espera en el celular: requiere publicación y sesión del usuario.

## Reintento de carga de Billetera
- [x] Reintentar automáticamente la carga de la pantalla una vez, con espera animada y límite de un minuto por página; conservar la recuperación de archivos antiguos y el registro de errores.
- [x] Recuperación sin tocar botones y fallo persistente comprobados con errores simulados a 390/1280 px; reintento manual conservado.
- [ ] Recorrido real con cuenta nueva: requiere publicación y sesión del usuario.

## Tour sin sesión y cuentas existentes
- [x] Separar intentos de visitante de depósitos propios usando la fecha de registro del acceso seguro.
- [x] Recordatorio, nuevo registro y pendientes legítimos comprobados: 91 pruebas pasan y regla ejercitada en navegador a 390/1280 px. Revisión independiente detectó diferencia de reloj de registro y se corrigió con regresión.
- [ ] Recorrido en el celular con la cuenta real: requiere sesión del usuario y publicación.

## Rango de apertura NVIDIA
- [x] Apertura NVIDIA con 15 bins por lado (31 incluyendo el central); otras bóvedas y rebalanceo sin cambios.
- [x] 48 pruebas de rango, acceso NVIDIA y rebalanceo pasan; compilación correcta. Sin mover fondos.
- [ ] Apertura real tras publicar: requiere autorización y sesión del usuario.

# Roadmap

## Atrás después de Coinbase
- [x] Confirmar el desajuste de dirección y pantalla al navegar después del regreso.
- [x] Protección limitada a la entrada original; seis pruebas pasan, incluidos Atrás, Adelante, URLs repetidas y cierre de tarjetas. Recorrido comprobado en navegador a 390/1280 px; compilación correcta.

## Regalar una bóveda como experiencia
- [x] Artículo emocional bilingüe con portada ilustrada, metadatos y enlaces internos.
- [x] Cuatro comprobaciones ES/EN a 390/1280 px: portada cargada, título, canonical, preguntas, enlaces y sin desbordes; seis pruebas del blog pasan y compilación correcta.
- [ ] Publicación e indexación: requieren despliegue y comprobación posterior en Google.

## Artículo: acciones tokenizadas y oro digital
- [x] Artículo bilingüe con portada, tabla, riesgos, preguntas frecuentes y enlaces internos; datos de xStocks y GLDx contrastados con el emisor.
- [ ] Publicación: requiere despliegue confirmado.

## Oro digital vs. Bitcoin
- [x] Títulos y descripciones ES/EN, explicación de oro tokenizado con fuente primaria, tres preguntas frecuentes, enlace al artículo de USDC y fecha de actualización; portada y direcciones conservadas.
- [x] Cuatro comprobaciones ES/EN en 390/1280 px: títulos, descripciones, canonical, fecha, tres preguntas y enlace de USDC; sin desbordes. Doce pruebas del blog pasan y compilación correcta.
- [ ] Publicación e indexación: requieren despliegue y comprobación posterior en Google.

## Portadas unidas a los artículos
- [x] Portada vinculada a cada ficha; página, listado y vista compartida usan la misma imagen, sin lista por dirección.
- [x] Las 98 asociaciones y el contenido de las portadas se conservaron exactamente; 34 pruebas pasan y navegación del blog al artículo comprobada ES/EN en 390/1280 px, con imagen cargada y vista compartida correcta.
- [ ] Publicación: requiere despliegue confirmado.

## SEO de la portada
- [x] Metadatos orientados a Bitcoin/USDC, preguntas y pasos compartidos ES/EN, Organization y enlaces a tres artículos pilar; titular visible conservado.
- [x] Versiones accesibles conservadas para campañas, con canonical a / y /en y fuera del sitemap.
- [x] Ocho comprobaciones de portadas ES/EN en 390/1280 px: títulos, canonical, preguntas, enlaces y sin desbordes; 24 pruebas pasan y compilación correcta.
- [ ] Publicación e indexación: requieren despliegue y comprobación posterior en Google.

## Tanda 4: cinco artículos prioritarios
- [x] Títulos y descripciones ES/EN, enlaces internos y fecha de actualización 2026-12-24; portadas y direcciones conservadas.
- [x] Preguntas frecuentes añadidas a Meteora, predicción, Money Market y reserva personal; remesas conserva las suyas.
- [x] Diez páginas ES/EN comprobadas a 390/1280 px: títulos, descripciones, preguntas frecuentes, fechas, JSON-LD e imagen compartida; sin desbordes. Las 27 pruebas del blog pasan y compilación correcta. No se comprobó indexación en Google.
- [ ] Publicación: requiere despliegue confirmado.

## Tanda 3: comparativas y conceptos financieros
- [x] Seis artículos ES/EN: títulos y descripciones, tres preguntas frecuentes, enlaces internos y fecha de actualización 2026-12-24, conservando direcciones y portadas.
- [x] Doce páginas comprobadas en 390/1280 px: títulos, descripciones, preguntas frecuentes, fecha, imagen compartida y sin desbordes de página; 27 pruebas del blog pasan y compilación correcta. La vista previa emite avisos de analítica y carga diferida; no se comprobó indexación en Google.
- [ ] Publicación: requiere despliegue confirmado.

## Tanda 2 (primera parte): SEO de exchange, rendimiento con Bitcoin y convertir Bitcoin a dólares
- [x] Títulos y descripciones ES/EN, subtítulos orientados a búsquedas, enlaces internos, tres preguntas frecuentes y fecha de actualización 2026-12-24 en los tres artículos.
- [ ] Publicación: requiere despliegue confirmado.
- [x] Resto de la Tanda 2 aplicado ES/EN: mínimo para invertir en Bitcoin, Bitcoin vs. dólares digitales y dólar a peso colombiano. Retirar Bitcoin a Cash App queda sin optimizar por decisión aprobada (método no visible en Retirar).

## Tanda 1 (segunda parte): SEO de cuatro artículos centrales
- [x] Títulos y descripciones ES/EN para Pool de liquidez, Autocustodia, Meteora DLMM vs. Bóveda y Liquidez concentrada; tres preguntas frecuentes añadidas en los tres que no las tenían; fecha de actualización 2026-12-24.
- [x] Veinte pruebas del blog aprobadas; ocho páginas ES/EN comprobadas en 390/1280 px con título, descripción, preguntas frecuentes y sin desbordes; compilación correcta.
- [ ] Publicación: requiere despliegue confirmado.

## Tanda 1: SEO de tres artículos centrales
- [x] Títulos, descripciones y tres preguntas frecuentes en español e inglés para Seguridad DeFi, APR vs. APY y Bóveda Bitcoin con cbBTC; fecha de actualización 2026-12-24.
- [x] Doce pruebas del blog/búsqueda aprobadas; seis artículos ES/EN comprobados en 390/1280 px con metadatos, preguntas frecuentes y ausencia de desbordes; compilación correcta.
- [ ] Publicación: requiere despliegue confirmado.

## Coinbase en Colombia y arquitectura DeFi con USDC
- [x] Contenido bilingüe, fuentes, enlaces recíprocos y metadatos.
- [x] Dos portadas ilustradas; ocho recorridos ES/EN en 390/1280 px, metadatos, preguntas frecuentes, enlaces recíprocos y listado. Nueve pruebas del blog/búsqueda aprobadas.
- [ ] Publicación: requiere despliegue confirmado.

## Cuarto artículo: lending vs. liquidez
- [x] Borrador aprobado, contenido ES/EN, enfoque latinoamericano y metadatos.
- [x] Portada ilustrada, ES/EN en 390/1280 px, metadatos, preguntas frecuentes, enlace relacionado, listado y sin desbordes; ocho pruebas del blog aprobadas.
- [ ] Publicación: requiere despliegue confirmado.

## Tercer artículo: staking vs. liquidez
- [x] Borrador aprobado, contenido ES/EN y metadatos localizados.
- [x] Portada ilustrada; ES/EN comprobados en 390/1280 px, portada cargada, metadatos, preguntas frecuentes, enlace relacionado, listado y sin desbordes. Ocho pruebas del blog aprobadas.
- [ ] Publicación: requiere despliegue confirmado.

## Máximo al añadir a una bóveda existente
- [x] Cotización y preparación verifican la bóveda de destino en la red: reserva hasta 0.01 SOL para añadir, 0.065 SOL para abrir; precios y autorización conservados.
- [x] 110 pruebas aprobadas; tarjeta real con saldos ilustrativos comprobada en 390/1280 px y ES/EN; compilación correcta y revisión independiente sin hallazgos críticos o altos.
- [ ] Comprobación con depósito real y publicación: requieren sesión y autorización del usuario; no se movieron fondos.

## Porcentajes del depósito Bitcoin
- [x] Apartar reserva al calcular porcentajes; conservarlos en fondeo con USDC y quitar rango visible sin cambiar límites internos.
- [x] 65 pruebas de depósito y reserva aprobadas, incluida permanencia en la tarjeta normal y regreso desde fondeo. Tarjeta real de fondeo con datos ilustrativos comprobada en 390/1280 px, ES/EN y Día/Noche; compilación correcta, sin mover fondos.
- [ ] Recorrido en la cuenta yoelbass y publicación: requieren la sesión y autorización del usuario.

## Sincronización visible después de operaciones
- [x] Velo continuo al abrir Mi Portafolio/Billetera, lecturas posteriores a la operación, posición esperada y totales listos; límite de un minuto.
- [x] Reintentos solo de lectura y acotados, aviso tras el minuto, aislamiento por cuenta y salida al llegar los datos; 75 pruebas específicas pasan. Suite completa: 279 archivos y 1,631 pruebas; dos pruebas adicionales del recibo/commit visual verificadas después. Velo real comprobado con datos simulados en 390/1280 px, ES/EN, Día/Noche y movimiento reducido, incluido el aviso tras el límite; compilación correcta. Sin depósito real ni publicación.
- [ ] Recorrido real tras publicar: requiere sesión y depósito autorizado del usuario.

## Pocas fallas visibles en operaciones
- [x] Seguimiento de operaciones ya firmadas: reenvío de los mismos bytes desde el servidor y resultado «vencida» solo cuando ya no puede ejecutarse; aplica al envío central de todas las operaciones.
- [x] Depósito: espera tranquila «sigue en camino» con comprobación automática, «Intentar de nuevo» solo si la red rechazó o dejó vencer la operación; reintentos del recentrado y un reintento de simulación en el servidor.
- [ ] Depósito real tras publicar: requiere sesión y aprobación del usuario.

## Reintentos seguros del depósito
- [x] Mantener la barra sin retrocesos y ampliar lecturas/preparaciones y esperas sin repetir firmas ni pagos.
- [x] Recuperación automática, límites y cancelación comprobados con pruebas; velo animado ES/EN en 390/1280 px y movimiento reducido, sin fondos reales.
- [ ] Depósito real tras publicar: requiere sesión y aprobación del usuario.

## Depósito unificado con Coinbase
- [x] Cotizar depósito + reserva menos saldo con colchón; Bitcoin «Comenzar».
- [x] Continuar al llegar fondos con permisos y firmas existentes, sin repetir intentos automáticamente; velo por etapas y aviso de unos minutos.
- [x] 1,593 pruebas de la suite completa y 35 de cálculo/apertura repetidas tras el ajuste final del velo; catálogo Bitcoin, cotización ilustrativa y velo real con conexión lenta simulada comprobados en 390/1280 px, ES/EN, ambos temas y movimiento reducido. Compilación correcta; revisión independiente sin hallazgos críticos o altos.
- [ ] Recorrido real: requiere la sesión y aprobación del usuario en Coinbase; no mover dinero para probar.

## Coinbase en la misma ventana
- [x] Abrir depósitos y retiros con Coinbase en la misma ventana sin crear pestañas adicionales; conservar montos, recuperación y autorizaciones existentes.
- [x] 35 pruebas de compras, retiros, montos y recuperación aprobadas; navegación real aislada comprobada en 390/1280 px sin pestañas adicionales y conservando el estado de la ventana. Compilación correcta; revisión independiente sin hallazgos. Sin mover dinero.
- [ ] Regreso real desde Coinbase a la app instalada: requiere el teléfono y la sesión del usuario; el sistema puede decidir abrir el navegador.

## Actualización después de operaciones
- [x] Coordinar lecturas por cuenta, conservar recibos y añadir velo de hasta seis segundos con comprobaciones silenciosas a 1.5, 5 y 10 segundos, sin reiniciar sesión ni repetir pagos.
- [x] Catorce pruebas nuevas: aislamiento entre cuentas, salida de sesión, errores y lecturas detenidas, saldo anterior conservado, recibo visible, cierre por botón/hoja y montaje doble. Velo real comprobado con lecturas simuladas en 411/1280 px, ES/EN, Día/Noche y movimiento reducido; Billetera pública abre sin velo y compilación correcta.
- [ ] Validación real: requiere sesión Privy y operación autorizada del usuario; no mover dinero para probar.

## Monto de retiro a Coinbase
- [x] Barras de espera con brillo continuo; reintentos temporales antes de firmar y reenvío de los mismos bytes firmados, sin repetir pagos ni firmas canceladas. 27 pruebas aprobadas; animación comprobada en móvil/escritorio, ambos temas e idiomas y movimiento reducido. Sin retiro real en esta verificación.
- [x] Al volver de Coinbase el retiro se envía solo con barra de progreso, sin «Confirmar retiro»; reintento automático solo si la cuenta aún se conecta, «Reintentar» ante otro fallo (11 pruebas). Pendiente de comprobar con un retiro real.
- [x] Importe editable y 25%/50%/Máximo con tarifa normal, enviado a Coinbase; reserva separada sin conversión.
- [x] 16 pruebas aprobadas; máximo, porcentajes, bloqueo por saldo y envío del monto a Coinbase comprobados. Tarjeta aislada con saldos ilustrativos verificada sin desplazamiento en 360/393/1280 px, ES/EN y Día/Noche; ayuda de reserva abre y compilación correcta.
- [ ] Recorrido real y publicación: requieren autorización y sesión del usuario; no mover dinero para probar.

## Depósito pendiente compacto
- [x] Tarjeta compacta al regresar del fondeo: monto estimado real, desglose, autorización, cambio de monto y Ahora no; permisos conservados.
- [x] 52 pruebas aprobadas; tarjeta aislada con datos ilustrativos comprobada sin desplazamiento en 360×740, 393×852 y 1280×1800, ES/EN y Día/Noche. Compilación correcta.
- [ ] Recorrido real: requiere la sesión y autorización del usuario; no mover fondos en la verificación.

## Tarjeta de depósito: cotización e indicador
- [x] Esperar la cotización completa de activación y reserva, sin mostrar un total parcial; carga, bloqueo de Continuar, total completo y reintento comprobados en pruebas.
- [x] Quitar el indicador verde de piloto automático en la tarjeta, conservando su autorización y funcionamiento; 22 pruebas pasan y compilación correcta.
- [ ] Comprobar la tarjeta con la sesión Privy real del usuario; no se movieron fondos ni se publicó.

## Retomar la activación de regalos
- [x] Recuperar el reclamo confirmado desde el enlace con la cuenta y billetera originales; conservar la activación gratuita y bloquear repeticiones inciertas. La recuperación nunca añade automáticamente otro depósito a una bóveda ya abierta sin recibo local.
- [x] 39 pruebas de destinatario, continuidad, Bitcoin/TRUMP/NVIDIA y traducciones aprobadas; compilación correcta y hallazgo de revisión corregido con prueba de regresión. Enlace sin código comprobado ES/EN en 390/1280 px; recuperación autenticada ejercitada con sesiones simuladas, sin mover fondos.
- [ ] Activación real y publicación: requieren la sesión del destinatario y autorización.

## Velo de carga inicial
- [x] Velo suave con círculo de carga en Billetera y Mi Portafolio; salida gradual, espera de los totales e historial del resumen y límite de seis segundos y sin reaparecer en refrescos posteriores. No cambia saldos ni operaciones.
- [x] Doce pruebas del velo, espera del resumen y traducciones aprobadas. Comprobación aislada en 390/1280 px: sigue cubriendo a los 4.5 segundos, termina al llegar los totales, no reaparece y se libera a los seis segundos. Billetera pública abre sin velo; compilación correcta y revisión independiente sin hallazgos.
- [ ] Comprobación después del acceso con la sesión Privy real: requiere la sesión del usuario; no se movieron fondos. Publicación pendiente de autorización.

## Agentes de IA: solo lectura
- [x] Retirada la preparación de depósitos para agentes; manifiesto, OpenAPI, guía y llms.txt declaran solo lectura.
- [ ] Publicación: hasta publicar, el sitio público sigue aceptando la preparación anterior.

## Artículo: Meteora directo vs. Bóveda
- [x] Verificar mecanismo y preparar artículo ES/EN, portada y enlaces internos con el párrafo aprobado.
- [x] 17 pruebas aprobadas y compilación correcta; portada, párrafo aprobado, enlaces y blog → artículo comprobados en ES celular y EN escritorio.
- [ ] Publicación: pendiente de solicitud explícita.

## Artículo evergreen: minería doméstica y bóvedas
- [x] Fuentes oficiales de consumo, cbBTC y estafas; portada editorial original.
- [x] Artículo ES/EN, enlaces recíprocos, riesgos y metadatos.
- [x] 14 pruebas aprobadas; blog → artículo, portada, enlaces y lectura ES celular/EN escritorio comprobados.
- [ ] Publicación: pendiente de autorización explícita.

## PNL personal en Portafolio
- [x] PNL estimado en tarjetas de bóvedas/estrategias y resumen, separado de intereses y pulso público; historial ambiguo o incompleto queda no disponible.
- [x] 19 pruebas aprobadas y compilación correcta; tarjetas/resumen comprobados con datos ilustrativos en 360/390 px y escritorio, ES/EN, Día/Noche. Revisión independiente sin hallazgos; protección adicional para rebalanceos sin eventos. No se verificó la sesión Privy real ni se movieron fondos. Publicación pendiente de autorización.


## Acceso en dos pasos
- [x] Tres botones reales, con «Entrar con email» primero, abren las mismas opciones de acceso sin iniciar sesión automáticamente.
- [x] Los tres botones, opciones visibles sin desplazamiento, regreso y cierre comprobados en 360/390 px y escritorio, ES/EN y Día/Noche; 15 pruebas pasan y compilación correcta. Sin iniciar una sesión real ni mover fondos.

## Carga inicial y Buffer
- [x] Inicialización explícita de Buffer en raíz y arranque; prueba de paquete optimizado sin Buffer nativo aprobada.
- [x] Eliminada precarga del acceso; fuentes con display optional para evitar sustituciones tardías. Portada → Billetera y entrada directa a Portafolio comprobadas ES/EN en 390×844 y 1280×1800, sin errores y con suma local de saltos 0. La pantalla de espera ya estaba fija y las imágenes ya tenían dimensiones; no se alteraron.
- [x] Compilación correcta y 11 pruebas aprobadas. Guardado sin publicar; la reducción de las métricas de visitantes reales requiere publicación y nuevas mediciones. No se verificó una cuenta Privy con fondos ni se movió dinero.

## Artículo: mercados de predicción vs. apalancamiento
- [x] Artículo ES/EN con fuentes verificadas, portada y enlaces desde la guía y dos artículos; 9 pruebas pasan, lectura y enlaces comprobados en celular y escritorio; publicado y disponible (HTTP 200 en ambas direcciones).
- [x] Hilo de X y post de Threads entregados en el chat para que el usuario los suba; no se enviaron a las redes.

## Artículo: reservas públicas, empresariales y personales de Bitcoin
- [x] Verificar fuentes, distinguir orden ejecutiva/propuesta/ley y corregir el borrador financiero; generar portada y páginas ES/EN con enlaces internos.
- [x] Lectura, portada, metadatos y enlaces comprobados ES/EN en celular y escritorio; ocho pruebas pasan, compilación correcta y revisión independiente sin hallazgos.
- [x] Solicitar la publicación autorizada; el servicio programó el despliegue.
- [x] Confirmar disponibilidad pública: el artículo devuelve HTTP 200.


## Reclamo de regalos: acceso y activación encadenada
- [x] Sobre abierto con acceso Google/correo y autorización única para recibir y activar, sin pasar por Billetera.
- [x] Continuidad de reclamo → depósito verificado sin otra activación; conserva dos operaciones firmadas por el destinatario y evita repetir envíos inciertos. Recuperación de reclamo vencido corregida tras revisión.
- [x] Capturas de tarjetas reales con datos de ejemplo en 360/390/1011 px, ES/EN, Día/Noche; botones visibles, sin desbordes ni errores. 19 pruebas pasan y compilación correcta; revisión independiente completada.
- [ ] Verificación de una activación con dinero real: requiere sesión Privy del destinatario y regalo autorizado; no usar fondos del administrador para probar.

## Artículo: cinco regalos digitales de Navidad
- [x] Redactar ES/EN con fuentes oficiales, enlaces internos y disponibilidad privada de regalos explícita; titular ajustado para no prometer ganancias ni tiempos garantizados. Trends respondió 429: sin cifras inventadas.
- [x] Generar portada editorial 1200×630, registrar páginas y metadatos; 12 pruebas pasan y navegación desde el blog, portada, enlaces internos y lectura ES celular/EN escritorio comprobados sin desbordes ni errores.
- [ ] Publicación solicitada para el artículo autorizado; el servicio programó el despliegue, pero la comprobación pública todavía devuelve 404. Pendiente únicamente de que termine la publicación.

## Centro de invitaciones
- [x] Compactar enlace/copiar y los cinco accesos para compartir, actualizar el banner a $10 y evitar que Sofía tape los controles; 12 pruebas pasan y copiar/QR se verificaron con datos ficticios en 360/390/1011 px, ES/EN, sin desbordes. La sesión Privy real del administrador sigue pendiente.
- [x] Quitar el banner superior de Billetera y colocar el acceso dorado «Regala una Bóveda» hacia /invita, conservando la exclusividad de la cuenta administradora.
- [x] Priorizar regalos en /invita, reunir enlace, WhatsApp, Telegram, correo y QR, y dejar el panel de ganancias debajo sin cambiar cobros.
- [x] 31 pruebas específicas pasan; cotización privada y copia de enlace verificadas con sesión ficticia. Distribución comprobada en 360/390/1011 px, traducciones EN añadidas. El navegador real pide iniciar sesión: validación con la sesión Privy del administrador pendiente.

## Regalar una Bóveda — Fase 2
- [x] Reemplazar la rotación superior de Billetera por el banner dorado privado de regalos, sin duplicar el acceso; ocho pruebas pasan y apertura → instrucciones → cotización → recarga comprobadas en vista aislada web/celular ES/EN, Día/Noche, sin firmas reales.
- [x] Compactar regalos en un botón estilizado encima de «Explorar Bóvedas», con instrucciones y seguimiento al abrirlo; acceso privado conservado, ocho pruebas pasan y recorrido aislado web/celular ES/EN comprobado sin firmas reales.
- [x] Cerrar la cotización al añadir fondos y regresar a Billetera normal al terminar la recarga, sin reabrir ni enviar el regalo automáticamente.
- [x] Cambiar la autorización final a «Enviar» y conectar «Añadir fondos» al sistema existente cuando falten dólares; comprobar el total con reserva y refrescar saldo/cotización sin enviar automáticamente.
- [x] Flujo real solo para la cuenta administradora: cotización en vivo, pago con una firma, Mis Regalos real, compartir y cancelación con reembolso (bloqueado también en el servidor).
- [x] Fase 3: página /regalo con sobre que se abre, reclamo gratis con Google/correo (una firma del amigo, tesorería paga la red), vínculo de referido y apertura de la Bóveda en Billetera. Sin prueba con dinero real todavía.
- [x] Simplificar la vista privada: «Regala una Bóveda», instrucciones en tres pasos, solo Bitcoin/TRUMP, sin nota de tranquilidad y «Mis Regalos» oculto hasta guardar un ejemplo; explicar que el correo se abrirá desde la aplicación del usuario cuando exista el enlace real.
- [x] Mostrar la interfaz completa también en Billetera, exclusivamente para el correo de la sesión Privy del administrador indicado por el usuario; conservar ejemplos sin firmas ni fondos. Otra cuenta no ve los controles.
- [x] Confirmación del usuario: mantener regalos solo en el panel privado por ahora; no modificar textos públicos.
- [x] Explicar la diferencia entre la prueba privada y el acceso público, y por qué este último necesita aclarar la custodia temporal.
- [x] Añadir preparación privada en el panel: monto desde $5, bóveda, tarjeta, dedicatoria y vista previa; sin crear regalos ni mover dinero antes de completar el reclamo.
- [x] Mostrar desglose ilustrativo y seguimiento de ejemplo con cancelación, sin enlaces de reclamo inexistentes ni correos enviados.
- [x] Verificar interacciones ES móvil/EN escritorio en una vista aislada, Día/Noche y 23 pruebas aprobadas; sin errores ni imágenes faltantes. Acceso con sesión Privy real no verificado; no se movió dinero.
- [ ] Habilitar el recorrido real y compartir: depende del reclamo de Fase 3 y de autorización para distinguir públicamente la custodia temporal.

## Regalar una Bóveda — Fase 1
- [x] Crear registros privados, cuentas individuales de custodia y códigos de reclamo irreversibles; montos desde $5 y sin vencimiento.
- [x] Cotizar y apartar la reserva nativa sin cargos de activación; bloquear intentos por firma esperada, verificar fondeo/cancelación y proteger todas las obligaciones con limpieza automática de expirados.
- [x] Mantener la función sin interfaz pública: el usuario decidió no modificar por ahora los textos existentes de autocustodia.
- [x] Dos revisiones independientes de seguridad; 20 pruebas específicas y suite completa de 240 archivos/1,309 pruebas aprobadas, compilación correcta y cotización/agregado reales verificados. Sin firmas, transacciones reales ni publicación.

## Artículo: Money Market Account y bóvedas digitales
- [x] Adaptar el artículo existente a opción B con BAB y títulos ES/EN, conservando direcciones, portada, fuentes y riesgos; lectura y navegación verificadas en web/celular en ambos idiomas, sin desbordes ni errores; 26 pruebas pasan y compilación correcta. Sin publicar.
- [x] Redactar opción C con fórmula AIDA en ES/EN, diferenciando cuenta bancaria, fondo money market y bóveda inteligente con fuentes oficiales y riesgos.
- [x] Registrar portada editorial, páginas bilingües, catálogo y metadatos; navegación desde el blog, tabla móvil y lectura ES/EN verificadas en celular y escritorio, sin desbordes ni errores; 26 pruebas pasan y compilación correcta. Sin publicar.

## Avisos de Telegram del Piloto automático
- [x] Mostrar solo ↗️/↘️ según la salida del rango y el desglose exacto entre comisiones reinvertidas y disponibles.
- [x] Conservar dirección e importes durante confirmaciones tardías; 62 pruebas y compilación correctas, sin ejecutar movimientos reales.

## Artículo: liquidez diaria vs. plazos fijos
- [x] Redactar opción A ES/EN con fuentes, comparación, riesgos y contexto de «liquidez diária» en Brasil para atraer lectores.
- [x] Generar portada editorial, registrar páginas y comprobar celular/escritorio en ambos idiomas; 26 pruebas pasan, portada y guía de salida verificadas sin errores.
- [x] Artículo listo para la solicitud de publicación autorizada tras verificación y revisión básica de seguridad; confirmación de despliegue depende del servicio de publicación.

## Artículo: precio de Bitcoin y volatilidad
- [x] Redactar ES/EN con el titular A, fuentes, ejemplo ilustrativo, riesgos y enlaces de entrada/salida; distinguir volatilidad, volumen e intereses de ganancia total.
- [x] Generar portada editorial y registrar ambas páginas, catálogo y metadatos localizados con imagen compartida.
- [x] Navegación desde el blog, portada y lectura comprobadas ES/EN en celular y escritorio, sin desbordes ni errores; 26 pruebas pasan y compilación correcta. Sin publicar.

## Optimización del mensaje de portada
- [x] Añadir inicio desde $20, acceso con Google y sin descarga en la portada principal ES/EN; conservar titular, subtítulo y «Abrir el App» hacia Billetera.
- [x] Texto y botón visibles, sin desbordes, y continuidad hasta Billetera comprobados ES/EN en celular y escritorio; dos pruebas pasan y compilación correcta. Sin publicar.

## Artículo explicativo de la Bóveda Bitcoin
- [x] Redactar artículo ES/EN sobre mecanismo, cbBTC, mantenimiento, control y riesgos, con fuentes y enlaces de entrada/salida.
- [x] Generar portada en tinta y acuarela, registrar el artículo y sustituir el enlace del pilar en ambos idiomas.
- [x] Navegación pilar → artículo y blog → artículo verificada ES celular/EN web, portada cargada y metadatos correctos, sin errores de navegador; 8 pruebas pasan y compilación correcta. Guardado sin publicar.

## Avisos de supervisión: billeteras y trabajo automático
- [x] Corregir creación/selección de billetera para cuentas externas, conservando Google/email y pertenencia; 28 pruebas pasan y compilación correcta. Sin sesión Privy real para verificar acceso Phantom; no se movieron fondos ni se publicó.
- [x] Preparar nueve tareas independientes con respuesta rápida registrada, cursores y concesiones privados; Piloto acotado por billetera y presupuesto antes de nuevas firmas. 126 pruebas pasan y compilación correcta; entrada real local rechaza visitantes/overrides y no inicia trabajo sin continuación disponible. Sin firmas ni movimientos reales.
- [x] Activar las nueve llamadas independientes en producción: salud validada antes de cambiar la llamada anterior, dos pasadas completas a las 18:32/18:34 UTC con 202 y finalización persistente, sin cortes nuevos; 233 archivos/1,257 pruebas pasan. Cinco billeteras habilitadas, vuelta del Piloto de hasta 12 minutos; no se forzó ningún movimiento financiero. Evidencia y límites documentados.

## Espera después de pulsar depósito
- [x] Botón cambia solo tras pulsarlo a «Preparando dirección de depósito…» con animación y traducción EN; ocho métodos compartidos cubiertos, bloqueo de repetición y reintento tras error probados. Retiros ya muestran texto de espera y animación; no se cambiaron instrucciones ni enlaces de Venmo. Sin operaciones reales ni publicación.

## Simplificar la tarjeta Bitcoin
- [x] Quitar el paso de estadísticas de Sofía y llegar directamente al botón «Comenzar desde $20 mínimo», con traducción; 32 pruebas pasan y recorrido hasta Google comprobado ES celular/EN web, sin errores ni firmas. Autorización y revisión existentes conservadas; sin publicar.

## Medición de Sofía
- [x] Registrar inicio, pasos, cierre, artículos y acceso del recorrido en Analytics, sin datos personales; catálogo validado con tres eventos nuevos.
- [x] Comparar cuentas con guía y sin guía observada en Usuarios, con filtros, atribución privada y depósitos verificados por titular/pool; no confundir cuentas antiguas sin medición con ruta directa.
- [x] Conectar Clarity con consentimiento explícito, textos ocultos, sin identificadores personales y excluyendo panel/seguridad/cuenta/prueba; carga y suspensión comprobadas con proveedor simulado.
- [x] Recibir el ID de Clarity del proyecto del operador y configurar la integración con consentimiento explícito.
- [x] Explicar al operador cómo crear el proyecto gratuito de Clarity y obtener su ID; no tiene cuenta todavía.
- [x] Validar eventos, permisos y recorrido ES móvil/EN escritorio hasta la tarjeta Google; cero errores, rechazo detiene Clarity, política legible; 228 archivos/1,199 pruebas verdes y build OK.
- [ ] Publicar y comprobar recepción real en GA4/Clarity y atribución con sesión Privy: requiere publicación autorizada y sesión real; no se ejecutó depósito ni se comprobó un panel autenticado en navegador.

## Prueba de cuatro portadas
- [x] Implementar cuatro portadas ES/EN con enlaces directos y textos aprobados.
- [x] Rotar la portada principal tras 30 minutos sin interacción, mantenerla en recargas y fijarla al interactuar o acceder a la cuenta; recorrido real comprobado en navegador.
- [x] Registrar visualizaciones y acciones por variante en Analytics sin datos personales; 16 vistas ES/EN en móvil/escritorio, eventos y primera carga comprobados; 213 archivos y 1,126 pruebas verdes, build OK.

- [x] Bóvedas: tour libre de Sofía sin elegir Bitcoin ni modificar depósitos; guía de reserva Bitcoin conservada en Billetera y Mi Portafolio. 14 pruebas y recorrido completo ES/EN en web/celular verificados; ambos recorridos de reserva abren la tarjeta Bitcoin sin firma.

- [x] Reparar los cinco grupos de pruebas desactualizados y ejecutar la suite completa sin consultas externas simuladas; 211 archivos y 1,099 pruebas pasan, sin cambiar comportamiento financiero ni permisos.

- [x] Control de reinversión en caídas solo para Bitcoin/TRUMP en /admin, activado por defecto, con tolerancia adaptativa de 0.5%–1.5%, impacto máximo de 1.5% y prioridad dinámica acotada en el piloto; GTA6/DCTY y los permisos de firma se conservan. 68 pruebas específicas y build OK; no se ejecutó un rebalanceo real.

- [x] Simulador interactivo exclusivo de /admin: recorrido nuevo con Sofía, Google simulado, permiso del piloto, recarga, revisión, comprobante y reinicio; aislado de sesiones, fondos y operaciones reales. Recorrido completo ES y acceso directo EN verificados en celular/escritorio, sin cortes ni errores.
- [x] Acceso directo Billetera → Google → Bóveda Bitcoin con $20 y apertura automática; permiso explícito del piloto para cuentas Google sin opción de apagado, conservando desconexión de llaves externas y apagado global del operador. 92 pruebas pasan; intento de navegador verificado sin firma. La ejecución real con Google y fondos sigue en su tarea pendiente.

- [x] Tour de visitantes ES/EN actualizado, paso compacto de pérdida impermanente enlazado a artículo de seguridad, llaves y DeFi; recorrido Billetera → guía → Bitcoin y blog verificados web/celular, portada cargada y Día/Noche comprobados; 8 pruebas pasan, sin alterar operaciones ni publicar el sitio.

- [x] Recorridos conectados Billetera → Bitcoin → acceso con $20, guía contextual de recarga/revisión y continuidad de sesión; ES/EN, Día/Noche y web/celular verificados; 55 pruebas pasan sin firma desde el tour.
- [ ] Completar Google → recarga → depósito real del nuevo recorrido: requiere sesión Privy de prueba y fondos autorizados; la sesión de prueba de Cloud no autentica Privy. Continuidad interna probada con sesión simulada, sin afirmar ejecución real.

- [x] Artículo de reserva personal Bitcoin desde $20: ES/EN, fuentes oficiales, portada 1200×630, enlaces y navegación blog → artículo → bóvedas verificados web/celular; 8 pruebas pasan, sitio sin republicar.

- [x] Consultas públicas de bóvedas con APR simple verificado, datos ausentes en null y refresco acotado compartido con MCP; consultas reales verificadas en preview.
- [x] OpenAPI, documentación y adaptador independiente de lectura para Solana Agent Kit v2; composición sigue protegida, 41 pruebas pasan.
- [x] MCP existente ampliado a 4 herramientas, extracción correcta y consulta real verificada; ficha de registro validada contra esquema oficial, portada revisada web/celular.
- [ ] Republicar la nueva integración: requiere confirmación de publicación; la revisión publicada anterior no cambia con el catálogo generado.
- [ ] Inscribir en registro MCP y solicitar incorporación oficial a SendAI: requiere autorización del publicador para acreditar el dominio y revisión externa; ficha y adaptador listos, sin inscripción ni afiliación oficial.

- [x] Restaurar desconexión sin cierre de sesión: pausa, revocación y verificación conservadas; 36 pruebas pasan sin logout ni navegación, confirmación/cancelación verificadas en web y celular con tarjeta aislada.

- [x] Añadir «Desconectar llave» en Avanzado: pausa propia, revocación en Privy, verificación de ausencia del firmante y no reactivación automática; 42 pruebas finales pasan y confirmación/cancelación revisadas en web/celular con una tarjeta aislada.
- [x] Usuario confirmó que la desconexión funciona en su billetera; quitar el aviso persistente de permiso retirado sin cambiar la revocación.

- [x] Revisar error de importación: configuración pública de Privy confirma TEE; separar fallos de importación y autorización con referencias sanitizadas (12 pruebas pasan).
- [x] Usuario confirmó que la importación ya funciona.

- [x] Restaurar acceso avanzado en el login; billeteras propias mantienen las operaciones existentes (el bloqueo externo está desactivado), sin guías automáticas de Google.
- [x] Formulario de importación mediante SDK de Privy en Billetera, autorización verificada, confirmación, Telegram, instalación y recordatorio cada 10 accesos por dispositivo.
- [x] Acceso de agentes con composición autenticada de depósitos, firma propia y deslizamiento automático; rechazo de llaves, destinos y permisos arbitrarios.
- [x] 80 pruebas pasan; acceso a selector de billeteras comprobado web/celular, formulario vacío revisado en una prueba visual aislada y ruta pública rechaza composición anónima.
- [ ] Validar importación y operación real hasta confirmación: requiere billetera Privy de prueba, ejecución TEE habilitada y fondos de prueba autorizados; no se importaron llaves reales ni se firmó dinero. Verificación de producción bajo Worker pendiente: no hay artefacto de producción disponible en este entorno.
- [x] Explicar el formulario de importación y su exposición temporal de la llave; usuario aceptó habilitarlo.

- [x] Artículo comparativo Bitcoin regular vs. cbBTC frente a computadoras cuánticas: ES/EN, portada, fuentes, enlaces internos y revisión web/celular (10 pruebas pasan), sin publicar el sitio.

- [x] Preparar dos artículos ES/EN: riesgo cuántico de Bitcoin/cbBTC y relato ilustrativo de Tito Cripto con 1,400 Bitcoin; fuentes, portadas, enlaces y revisión web/celular (10 pruebas pasan y navegación comprobada), sin publicar el sitio.

- [x] Preparar artículo Cash App/casinos y guía Cash App → Bóveda Bitcoin, ES/EN, con fuentes, portadas, entrada/salida enlazadas y navegación verificada en web/celular; sitio sin publicar.

- [x] Enlazar los cinco grupos de guías y blogs relacionados: 40 páginas ES/EN, navegación y legibilidad verificadas en web/celular.

- [x] Artículos ES/EN sobre cargo por balance mínimo y comisión de Cash App al banco, con portadas y enlaces.

- [x] Artículo aprobado sobre ahorrar sin perder ATH Móvil: ES/EN, portada, fuentes y revisión web/celular; listo para solicitar la publicación del sitio.

- [x] Ampliar «Foros y opiniones» con Quora, quejas y experiencias en búsquedas y contexto de borradores ES/EN.

- [x] Etiqueta «Proveedor de liquidez» y subtítulo aprobado en la portada principal, ES/EN; verificados web y celular.

- [x] Tabla /gana-dinero: montos $200/$1,000/$2,500 con 50%–120% anual (opciones 2+3)

- [x] Publicar borrador aprobado sobre seguro de depósitos: fuentes, portada y artículo ES/EN.

- [x] Ajustar /gana-dinero y su versión inglesa hacia intereses en dólares sin trading, conservando tabla y rotación.

- [x] Eliminar la rotación: portada principal fija de intereses en dólares y demás portadas disponibles en sus enlaces públicos.

- [x] Publicar borrador aprobado: acciones, ETF o cuenta de ahorro (ES/EN, con portada y fuentes).

- [x] Wordmark navideño en BÓVEDA/MARKET y quitar el cuadro y el círculo que encierran el logo (ícono transparente, sin anillo ni caja pulsante).
- [x] Ícono navideño también en la app instalada: public/icon-512.png, /icon-192.png, /favicon.png y manifest con fondo negro; el hero de portada conserva el bóveda clásica (public/vault-classic.png).

- [x] Quitar «Live 24/7» del logo y poner bajada «Liquidity Provider» (ES/EN).

- [x] Quitar la gráfica pendiente de Portafolio con saldo; pruebas 21/21 y pulso público verificado en web/celular (cuenta privada no disponible).

- [x] Depósito guiado cbBTC/TRUMP desde Coinbase con Sofía (activación con la misma moneda, cambio y depósito con progreso); pendiente probar con una cuenta real que reciba las monedas.

- [x] Menú «Depositar dólares»: quitar «Enviar dólares desde mi Coinbase» (ya está en «Transferir desde otra app») y la tarjeta de texto «Coinbase · Elige cómo traer tu dinero»; el logo pasa a la fila «Comprar dólares» y el botón de volver sube a la cabecera.

- [x] Menú de Coinbase restaurado con tres opciones en orden: Comprar dólares, ¿Traes cbBTC o TRUMP? (Sofía) y Enviar dólares desde mi Coinbase; sin la tarjeta de texto, logo en «Comprar dólares» y volver en la cabecera.

- [x] Paso 4 del tour como consejo de manejo de riesgo de Sofía (Opción 1) con gemelo EN; artículo de seguridad con sección «Decide cuánto arriesgar» ES/EN y secciones renumeradas; la burbuja del tour ahora crece para mostrar el enlace sin cortar el texto (5 estaciones ES/EN sin desborde); 13 pruebas pasan.

## Piloto automático independiente

- [x] Auditar las cinco billeteras inscritas: tres esperas antiguas contrastadas con dos fuentes y desbloqueadas; la cuarta bóveda está dentro de rango y la quinta no tiene bóvedas abiertas.
- [x] Separar estado, confirmaciones y reintentos por posición; conservar permiso compartido, límites y firma segura; proteger la transición desde el cron anterior.
- [x] Recuperar firmas vencidas mediante vigencia comprobada en la red, sin interpretar fallos de lectura como vencimiento; avisar solo éxitos.
- [x] Suite general: 212 archivos y 1,117 pruebas verdes; validación final adicional: 32 pruebas verdes. Recuperación de la firma real verificada sin firma ni envío; registros privados con acceso solo del servicio protegido.
- [ ] Publicar la nueva versión y confirmar el siguiente rebalanceo real: requiere autorización para publicar; no se ejecutaron movimientos durante esta revisión.

## Nombre del operador y contacto de consultoría
- [x] Reemplazar el nombre mostrado del operador en textos y traducciones, conservando el nombre Bóveda Market.
- [x] Cambiar el correo del pie de las portadas y su contacto SEO; web/celular y ES/EN verificados, 14 pruebas pasan, sin crear ni verificar un buzón.

## Cuenta privada de prueba y limpieza de Billetera
- [x] Quitar tarjetas de primeros dólares y biometría de Billetera sin eliminar las opciones de seguridad.
- [x] Sustituir la vista privada simplificada por las pantallas normales, según la corrección del usuario; no montar el simulador ni mostrar sus fondos ficticios.
- [x] 25 pruebas pasan; recorrido aislado ES móvil/EN escritorio comprobado hasta Mi Portafolio con $20 ficticios y reinicio a $0, cero llamadas a firmas/permisos, sin errores ni desbordes; compilación correcta.
- [ ] Confirmar la identificación automática al entrar con la cuenta indicada: requiere su sesión Privy real; se verificó con sesión ficticia local, sin abrir Google ni consumir correos. Publicación pendiente de autorización.

## Restaurar vista normal de la cuenta de prueba
- [x] Restaurar la cuenta al diseño y navegación normales de cualquier cuenta nueva de email; sin pantalla alternativa ni saldo ficticio.
- [x] Bloquear firmas, envíos y nuevos permisos reales para la cuenta indicada en la sesión compartida; 16 pruebas pasan, vista pública verificada en celular/escritorio. La sesión Privy real de esa cuenta no está disponible para comprobar su vista autenticada.

## Continuidad de la primera reserva
- [x] Regresar del artículo APR a la misma tarjeta Bitcoin y estación de Sofía, sin abrir otra pestaña; Atrás del navegador y del artículo comprobados ES/EN, celular/escritorio, sin errores. 25 pruebas específicas pasan; no se alteraron depósitos ni permisos.
- [x] Volver desde «Seguridad y recuperación» a la misma estación del tour; Atrás del celular y del artículo comprobados en ES/EN, celular/escritorio y desde Billetera/Portafolio, sin otra pestaña ni errores.
- [x] Tour de visitantes de tres pasos: «Continuar» abre la tarjeta de Google sin visitar Bóvedas ni cambiar depósitos; 23 pruebas pasan y ES móvil/EN escritorio comprobados hasta el acceso y cierre, sin errores ni firmas. No se creó una cuenta real de Google.
- [x] Visitantes: «Empezar mi reserva» abre la guía de Sofía; cuentas nuevas con billetera activa: «Continuar con mi reserva» abre directamente la Bóveda Bitcoin con el recorrido existente, sin repetir registro ni tour.
- [x] Texto activo aclarado y traducción inglesa añadida; 12 pruebas pasan y recorrido público ES/EN verificado en celular/escritorio sin errores. La vista autenticada real no se abrió en el navegador; su continuidad se comprobó con pruebas del recorrido.

- [x] Cerrar el tour de «Empezar mi reserva» (y la guía de la tarjeta Bitcoin) regresa a Mi Billetera en vez de dejar a la persona en Bóvedas; 7 pruebas nuevas y recorrido visitante Billetera → tour → Bóvedas → cierre, más Portafolio → cierre, verificados en celular; tres pruebas de vistas se ajustaron al nuevo acceso de navegación.

## Reinversión cruzada Bitcoin + TRUMP
- [x] Cosecha compañera desde $0.50 bruto, conversión atómica de solo lo cosechado y reinversión neta en la bóveda rebalanceada; sin nueva cosecha cruzada si ambas salen de rango en el mismo episodio.
- [x] Recibos/créditos privados antes de emitir transacciones; recuperación sin repetición, saldo previo protegido, respaldo de rebalanceo normal y depósito de recuperación dentro del rango sin mover capital ni cambiar permisos.
- [x] 236 archivos / 1,287 pruebas pasan y compilación correcta; seis expectativas de tarifas antiguas actualizadas. Lecturas reales: estrategia activa dentro de rango y ambas ganancias por debajo de $0.50; las simulaciones opcionales se omiten como corresponde. Sin firmas, envíos, alteración del programador ni publicación.
- [ ] Publicar y comprobar un ciclo real de cosecha compañera → reinversión confirmada: falta publicación de esta versión y una oportunidad real elegible o una billetera Privy de prueba con fondos autorizados; no se forzó el rebalanceo de la cuenta del operador. Validación de ejecución publicada bajo Worker pendiente.

## Artículo PAS: subida de tasas y ahorro
- [x] Incorporar el borrador aprobado ES/EN con fuentes, enlaces y portada editorial.
- [x] Verificar navegación y lectura ES/EN en celular/escritorio: portada, metadatos, entrada desde Blog y salida enlazada, sin desbordes ni errores; 26 pruebas pasan.
- [x] Solicitar publicación del artículo aprobado; finalización de despliegue no comprobada.

## Tarjeta de regalo digital
- [x] Presentación compartida para portada, envío y recepción; textos ES/EN sin cambiar custodia, permisos o firmas.
- [x] 47 pruebas de regalos y portada aprobadas; portada ES/EN comprobada en celular y computadora, sin desbordes ni cambio a la portada principal. Recepción y activación con dinero real no verificadas: requieren regalo y sesión Privy autorizados.

## Efectivo con MoneyGram
- [x] Retirar → MoneyGram (efectivo en tienda) y Depositar → «Depositar efectivo», ventana oficial de MoneyGram, firma de la billetera y avisos por Telegram; visible solo para el operador mientras la llave sea de prueba.
- [x] Receptor de avisos verificado en `/api/public/moneygram/webhook`; 17 pruebas de reglas y recorrido pasan.
- [ ] Guardar la llave secreta de prueba (MONEYGRAM_SECRET_KEY): espera al usuario.
- [ ] Probar un retiro y un depósito de prueba con la llave: no verificado contra MoneyGram todavía.
- [ ] Registrar el aviso con el dominio propio, aprobar KYB y cambiar a la llave real: espera a MoneyGram.

## Artículo: exchange seguro y Coinbase
- [x] Artículo ES/EN con entrada y salida Coinbase, disponibilidad por país/cuenta sin lista fija engañosa, riesgos, portada editorial y enlaces válidos.
- [x] Blog → artículo, portada cargada, metadatos, seis enlaces internos y guía de retiro comprobados en ES móvil/EN escritorio sin errores; cinco pruebas de portadas pasan y compilación correcta.
- [x] Solicitar publicación por autorización del usuario; finalización del despliegue no comprobada.

## Guía: Coinbase no disponible
- [x] Guía ES/EN en tres pasos, fuente oficial sobre redes, disponibilidad condicionada y enlaces recíprocos al artículo de exchanges.
- [x] Artículo → guía, índice → guía y retiro comprobados ES celular/EN escritorio; cinco enlaces internos por idioma, canonical y descripción correctos; sin desbordes ni errores, compilación correcta.
- [x] Publicación autorizada solicitada; el servicio programó el despliegue.
- [ ] Confirmación pública: pendiente de que termine el despliegue; no se afirma disponibilidad todavía.
- [x] Prueba de 90 días: devolución de $5 y retiro gratis solo al vender todo y salir 100% por Coinbase; sin cargo de $2; textos y Términos
- [x] Prueba de 90 días: cancelada por el usuario el 2026-12-23; ya no requiere una prueba real.

## Texto de la prueba de confianza
- [x] Añadir la oferta exclusiva para salidas por Coinbase a la portada y aclarar activación, venta total y Términos en ES/EN; sin cambiar operaciones ni recordatorios.
- [x] Portada y enlace a condiciones comprobados ES/EN en 390/1280 px, botón principal visible y sin desbordes; 54 pruebas existentes pasan y compilación correcta. Los avisos privados no se comprobaron con una sesión real; la venta real sigue pendiente.

- [x] Oferta solo en portada y Términos: retirados los avisos promocionales de activación y Coinbase (también venta parcial) en ambos idiomas; cálculos y comprobantes intactos. Compilación correcta y portada/condiciones comprobadas en celular/escritorio. Avisos privados no comprobados con sesión real.

## Regreso al retiro anterior
- [x] Eliminar devolución y salida total especial, conservar retiro normal y comprobantes históricos.
- [x] Retirar oferta de portada y Términos ES/EN; 61 pruebas pasan y ocho comprobaciones públicas en celular/escritorio. Retiro real no ejecutado.

## Depósito pendiente por cuenta
- [x] Aislar los borradores al cambiar de cuenta y descartar recordatorios antiguos sin propietario.
- [x] Conciliar primeras bóvedas ya abiertas y evitar cotizaciones automáticas con menos del mínimo.
- [x] Pruebas de cambio de cuenta, cierre/reapertura, cancelación y recuperación legítima; verificación visual aislada en celular y escritorio. No se entró a la cuenta real del dueño ni se movieron fondos.

## Nombre del depósito en USDC
- [x] Unificar «Depositar USDC» / «Deposit USDC» en botones, instrucciones, guías, Términos, ayuda de Sofía y esperas; sin modificar saldos, tarifas ni operaciones.
- [x] 35 pruebas existentes aprobadas y compilación correcta; etiqueta en Billetera pública, dos guías y Términos comprobados en ES celular/EN escritorio. Sin sesión Privy real ni movimientos de fondos; publicación pendiente.

## Balances siempre al día
- [x] Regla central: lectura automática de balances tras cualquier operación firmada; velo al cerrar los avisos de retiro a Coinbase, Cash App y MoneyGram. Pruebas automáticas aprobadas; retiro real no ejecutado y publicación pendiente.

## Artículo: holdear o proveer liquidez
- [x] SEO ES/EN optimizado: títulos cortos con Bitcoin, descripciones, subtítulos, enlaces, tres preguntas breves y datos estructurados con portada y fecha de actualización. Once pruebas pasan; metadatos, canonical/hreflang, portada y lectura sin desbordes comprobados en 390/1280 px en ambos idiomas; compilación correcta. Cambios sin publicar ni verificar indexación en Google.
- [x] Artículo corto PAS ES/EN con riesgos, portada en tinta y acuarela y enlaces internos.
- [x] Cinco pruebas del blog aprobadas; navegación blog → artículo → relacionado, portada y canonical comprobados ES celular/EN escritorio sin desbordes; compilación correcta.
- [x] Publicación autorizada solicitada; el servicio programó el despliegue.
- [ ] Confirmar disponibilidad pública cuando termine el despliegue.

## Artículo: liquidez fuera de rango
- [x] Borrador aprobado y mecanismo contrastado con documentación oficial; portada en tinta y acuarela.
- [x] Versiones ES/EN, SEO, tabla conceptual, preguntas frecuentes y enlaces internos.
- [x] Metadatos, portada y navegación blog → artículo → relacionado comprobados en ES/EN a 390/1280 px; tabla desplazable en celular, ocho pruebas del blog aprobadas y compilación correcta.

## Salida y regreso de Coinbase
- [x] Aviso «Abriendo Coinbase…», recarga única al volver con Atrás y botones «Cancelar» / «Volver a intentar» en «Esperando tus USDC». 82 pruebas aprobadas; aviso comprobado a 390 y 1280 px con datos simulados. Sin publicar; el regreso real desde Coinbase en el celular queda por repetir.

- [x] Recibo al reclamar un premio de Doble o Nada: botón principal «Volver a jugar» (lleva a Doble o Nada) y debajo «Ir a mi Billetera» más pequeño.
- [x] Confirmación de jugada más rápida: se confirma al aparecer la posición o el estado de la orden; aviso con enlace a Mi Portafolio tras 10 s.

## Cartas de reserva estratégica
- [x] Crear Paracaídas financiero y Alcancía digital ES/EN, avisos al inicio y al final y enlaces a consultoría.
- [x] Metadatos propios, alternancia de idioma y decisión de sitemap en cada página.
- [x] Comprobar celular/escritorio, Día/Noche y navegación sin operaciones financieras.
- [x] Identidad verde/grafito compartida en ambas cartas, titulares reforzados, tarjetas y pasos numerados; dieciséis vistas ES/EN, Día/Noche y celular/escritorio verificadas, con avisos y formulario conservados.

## Portada de consultoría web
- [x] Crear /consultoria-web y /en/web-consulting con palabras clave reales, formulario de consultoría y enlaces a las cartas de reserva.
- [x] Enlazarla desde la portada global y recordar su origen en el logo.
- [x] Comprobado en celular/escritorio, Día/Noche, español e inglés (8 vistas).
- [ ] Páginas por nicho: pendiente de que Angel elija el primer sector.

## Tarjeta intermedia eliminada del recorrido de Sofía
- [x] Al terminar el recorrido en Mi Billetera abren directo las opciones para entrar (Google, email, avanzado); la tarjeta «Crea tu cuenta inteligente» con los tres pasos ya no aparece.
- [x] 27 pruebas aprobadas y dos vistas en celular y escritorio sin la tarjeta anterior ni errores. Compilación correcta.
- [ ] Pendiente de decisión de Angel: la misma tarjeta sigue apareciendo al tocar botones de dinero en otras pantallas.

## Tarjeta intermedia eliminada en todas las pantallas
- [x] La tarjeta de acceso abre directo «Continuar con Google», «Entrar con email» y «Avanzado» en Billetera, bóvedas, Doble o Nada y los recorridos de Sofía; sin pasos previos ni botón «Atrás».
- [x] Comprobado en celular (393×852): comprar USDC, «¿Ya tienes cuenta?», bóveda Bitcoin y Sube de Doble o Nada abren directo las opciones; sin errores de página.

## Avisos de demora de Coinbase
- [x] Consultar incidentes públicos cada 60 segundos mientras la tarjeta está abierta, sin compartir datos de cuentas.
- [x] Mostrar aviso relevante antes de Coinbase y durante la espera de bóvedas y Doble o Nada; aclarar que Cancelar no cancela la compra.
- [x] 42 pruebas aprobadas; tarjeta compartida comprobada ES/EN en celular y escritorio con incidentes simulados relevantes, ajenos y consulta fallida; sin compras ni firmas.

## Guardado de la Prueba sin dinero
- [x] Cada prueba terminada se guarda en la cuenta (cierre y fin de ronda) con bitácora y recorrido de porcentajes, solo para la cuenta de prueba.
- [ ] Analizar los resultados y proponer ajustes cuando Angel acumule pruebas guardadas.

## Meta fija en la Prueba sin dinero
- [x] Meta fija de +30% sin piso móvil, límite −35% y sugerencia de 15 min / lado perdedor 22–35%, solo en la prueba.
- [ ] Nueva tanda de 20–30 pruebas y decidir si la protección real adopta la meta fija.

## Prueba sin dinero automática
- [x] Interruptor «Automático con la app cerrada»: Bitcoin, 5 y 15 min, $5, lado perdedor entre 22% y 35%, reentradas tras cerrar la anterior (una abierta por ronda), meta +30% y límite −35%.
- [x] Las pruebas automáticas se guardan marcadas aparte y suman al Resultado acumulado; el modo manual se conserva.
- [ ] Publicar para que empiece a correr (la tarea automática solo funciona en la app publicada) y comprobar las primeras pruebas automáticas guardadas.

## Reentradas de la prueba automática
- [x] Permitir entradas sucesivas de $5 en la misma ronda, desde una nueva lectura tras el cierre; guardar cada resultado con identidad separada.
- [x] 27 pruebas aprobadas: reentradas, identidades separadas, PnL, compatibilidad v1 y modo manual; compilación correcta.
- [ ] Publicar v2 para activar las reentradas y observarlas en la cuenta de prueba.

## Arranque cada 15 minutos de la prueba automática
- [x] La tarea automática arranca cada 15 min (96 al día en vez de 288) y vigila unos 14 min seguidos en bloques de ~55 s, leyendo cada 10 s.
- [x] Cada bloque se reintenta solo hasta 3 veces más si falla; las pruebas guardadas se retoman en el siguiente arranque.
- [ ] Publicar para activar el horario nuevo.

## Registro de recargas de la prueba sin dinero
- [x] Cada inicio o reinicio del presupuesto simulado se guarda con monto y fecha; la tarjeta muestra cuántas veces, el total y la última.
- [ ] Publicar para verlo en la app pública.

## Presupuesto siempre visible en la prueba automática
- [x] «Presupuesto y recargas» sale siempre en la tarjeta, sin desplegar; reglas y prueba manual siguen plegables.
- [ ] Publicar para verlo en la app pública.

## Filtros de prueba sin pausa
- [x] Aplicar cruce previo y evitar mismo lado abierto 5/15 min; conservar versión publicada y abiertas.
- [x] 51 pruebas aprobadas, compilación limpia y revisión sin hallazgos críticos o altos.
- [ ] Activación pendiente de publicación; mismo arranque cada 15 min.

## Banda de 5 min cerrada a 48%
- [x] Cerrar la entrada automática de BTC 5 min a 45%–48% (fuera 49%) con perfil `late-tie-5m-v3`; conservar abiertas, 15 min, reentrada, presupuesto y freno de volumen.
- [ ] Activación pendiente de publicación; mismo arranque cada 15 min.

## Posiciones propias con Piloto automático (billetera 8Jp2…5P91)
- [x] Detectar solas las posiciones DLMM abiertas en Meteora fuera del catálogo, emparejadas con USDC o SOL.
- [x] El Piloto automático las recentra al salir de rango (sin comisión, sin tocar otros saldos, SOL de la posición separado de la reserva); simulado sobre posiciones reales de ambos tipos.
- [x] Tarjeta en Billetera › Avanzado con interruptor de pausa por posición.
- [ ] DLMM Pro: pendiente. Necesita un permiso de firma nuevo para el piloto (el actual no admite ese programa) y una posición real abierta para probarlo.
- [ ] Publicar para activarlo y abrir una posición pequeña de prueba para ver el primer recentrado real.

## Cosecha de comisiones y detección rápida (billetera 8Jp2…5P91)
- [x] Al recentrar posiciones propias (clásico y Pro), las comisiones quedan en la billetera en SOL o USDC; solo el capital vuelve al rango. Simulado sobre la posición Pro real y sobre posiciones clásicas reales.
- [x] Revisión cada 2 minutos solo para esa billetera; recentra tras dos revisiones seguidas fuera de rango.
- [ ] Publicar para activarlo (la revisión rápida ya está programada y empieza a funcionar al publicar).
