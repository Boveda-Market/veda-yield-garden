# Reinversión cruzada Bitcoin + TRUMP

## Implementado
- Solo parejas activas registradas de la misma billetera; los registros antiguos de estrategias cerradas no se usan.
- Cosecha compañera a partir de $0.50 bruto, sumando las dos monedas con valoración entera. Por debajo del mínimo se dejan las ganancias en su posición.
- Cosecha y venta de la moneda compañera en una operación atómica dentro de su pool exacto: se verifica que su liquidez y los saldos previos no cambien. Se conserva la tarifa de cosecha vigente; el crédito es neto, no bruto.
- El rebalanceo del destino añade el crédito confirmado y convierte las ganancias hacia su moneda, incluso si son pequeñas respecto al capital. Si la cotización adicional no es segura, se intenta el rebalanceo normal sin consumir el crédito.
- Si la cosecha confirma después de que el destino ya se centró, el crédito se recupera mediante conversión y depósito en ese mismo rango, sin retirar ni mover su capital.
- Si ambas están fuera de rango, no se inicia una nueva cosecha cruzada. La primera que se centre no puede ser donante para la segunda dentro del mismo episodio.
- Registro privado de firma, vigencia, saldo disponible anterior y crédito antes de enviar; confirmación ambigua o fallo de lectura nunca autorizan otra firma para la misma etapa.
- Mismos permisos restringidos del piloto; sin nuevas transferencias externas, sin usar dólares disponibles ni JupUSD o reserva de operaciones como ganancias.

## Comprobaciones
- 236 archivos de pruebas; 1,287 pruebas pasan.
- Pruebas nuevas: mínimo exacto, los dos sentidos de la estrategia, ambas fuera de rango, pérdida de saldo/capital, límites de impacto, firma modificada, permisos revocados, fallo al guardar, envío ambiguo, crédito confirmado y recuperación después del rebalanceo.
- Se corrigieron seis expectativas anteriores que aún asumían las tarifas de cierre eliminadas; no se cambiaron otras reglas financieras.
- Última compilación: correcta. No se creó ningún nuevo programador ni se publicó.
- Lectura real de la billetera con estrategia: dos parejas registradas, solo una todavía activa; Bitcoin y TRUMP dentro del rango. Ganancias observadas de aproximadamente $0.023 y $0.175, respectivamente. El preparador opcional devuelve ninguna operación por el mínimo de $0.50. Estos importes son una observación puntual, no una estimación futura.
- La tabla de créditos tiene cero operaciones iniciadas. No se firmó ni envió dinero de la cuenta del operador.

## Límite de verificación
La ejecución financiera real cosecha → firma autorizada → confirmación → reinversión no se ha completado: la versión no está publicada y la cuenta observada no cumple las condiciones de activación. La verificación del entorno publicado necesita la nueva publicación y una oportunidad elegible o una billetera Privy de prueba con fondos autorizados. Las pruebas no permiten prometer cero fallos de red, costos nulos o eficiencia del 100%.