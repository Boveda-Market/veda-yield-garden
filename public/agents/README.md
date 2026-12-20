# Bóveda Market · Integración de agentes

Integración independiente y de solo lectura. Bóveda Market está pensada para personas: los agentes pueden consultar datos públicos, pero no depositar, retirar, preparar, firmar ni enviar operaciones. Todo movimiento de dinero lo hace una persona dentro de la app. No afiliada ni incorporada al catálogo oficial de SendAI. No concede acceso al código, a cuentas privadas ni al firmante del piloto.

## Consultar primero

```sh
curl https://bovedamarket.app/api/public/agent/vaults
curl 'https://bovedamarket.app/api/public/agent/vaults?vault_id=btc'
```

- OpenAPI 3.1: https://bovedamarket.app/api/public/agent/openapi.json
- MCP, transporte Streamable HTTP: https://bovedamarket.app/mcp
- Manifiesto: https://bovedamarket.app/api/public/agent/manifest.json
- Herramientas MCP: `list_vaults`, `get_vault_stats`, `list_vault_markets`, `list_blog_posts`.
- Lecturas públicas sin inicio de sesión: nombres, riesgo, direcciones públicas, estadísticas del mercado y artículos. Nunca datos privados ni balances personales.

`estimated_apr_percent` = comisiones reportadas del pool en 24 h / TVL actual × 365 × 100. Es APR simple estimado, no APY ni interés personal garantizado. Puede variar o caer a cero; existe riesgo de pérdida. La liquidez y las comisiones se consultan en la API pública de Meteora; precio y volumen en DexScreener, siempre por dirección exacta. No se usan las tasas ilustrativas del catálogo.

`null` significa dato no disponible, nunca cero. `data_status` refleja cobertura de datos, no permiso para operar. `fetched_at` indica cuándo se consultó, no la hora de observación del proveedor. Caché compartido durante 60 segundos por instancia; refresco con espera máxima de 8 segundos. No hay garantía de disponibilidad ni límite distribuido de consultas. Reconsulta antes de decidir; los datos públicos no son una cotización de ejecución.

## Solana Agent Kit v2

Descarga `/agents/boveda-agent-kit.mjs` en tu proyecto. Requiere `solana-agent-kit` v2 y su versión compatible de `zod`; Bóveda no instala el kit en la app ni recibe sus credenciales.

```js
import bovedaPlugin, { readBovedaMarkets } from './boveda-agent-kit.mjs';
// Con una instancia de SolanaAgentKit ya configurada en tu proyecto:
agent.use(bovedaPlugin);
const catalog = await readBovedaMarkets({ vault_id: 'btc' });
```

La acción `BOVEDA_PUBLIC_MARKETS` ignora la billetera del agente: solo consulta información pública. No deposita, importa llaves, firma ni envía. Para Claude u otros clientes MCP, agrega la dirección MCP en un cliente que admita Streamable HTTP; no necesitas autorizar cuentas para estas lecturas.

## Solo lectura

No existe ninguna ruta para preparar, firmar o enviar operaciones. La antigua preparación de depósitos fue retirada y responde `read_only`. No se aceptan sesiones, llaves ni tokens; nunca los pidas ni los incluyas en instrucciones. No automatices la app en nombre de una persona.

## Publicación y registros externos

Estos enlaces en producción reciben la nueva versión solo después de republicar Bóveda Market. Un manifiesto generado no confirma despliegue. Este adaptador no constituye publicación oficial en SendAI ni inscripción en un registro MCP; esas inscripciones dependen de la revisión y los requisitos de terceros. Mantén las herramientas públicas como solo lectura al registrar el conector.

La ficha para el registro oficial MCP está preparada en `/agents/server.json`, con el nombre `app.bovedamarket/veda-yield-garden`. Antes de enviarla, verifica la nueva versión publicada, valida la ficha con `mcp-publisher validate` y acredita el control de `bovedamarket.app` mediante el flujo oficial `mcp-publisher login dns` o `login http`. Esa autorización requiere credenciales de publicación propias, no llaves de usuarios ni secretos de Bóveda. Solo después de obtenerla se usa `mcp-publisher publish`. No se ha enviado esta ficha ni modificado DNS.