import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/liquidez-fuera-de-rango";
export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) {
  const t = (es: string, english: string) => en ? english : es;
  return <>
    <Callout>{t("No: salir de rango no liquida una posición de liquidez sin préstamos ni apalancamiento. Deja de generar nuevas comisiones por intercambios mientras el precio esté fuera, pero conserva sus activos y las comisiones ya acumuladas. Su valor sí puede caer.", "No: going out of range does not liquidate a liquidity position with no borrowing or leverage. It stops earning new trading fees while the price is outside, but retains its assets and accrued fees. Its value can still fall.")}</Callout>

    <h2>{t("Liquidez fuera de rango: el susto de ver cero comisiones", "Out-of-range liquidity: the shock of seeing no new fees")}</h2>
    <p>{t("Abres la app y ves que no entran comisiones nuevas. La posición puede haber quedado en una sola moneda. Si vienes del trading, parece una liquidación; reaccionar por miedo puede sumar costos y cambiar tu exposición justo cuando menos lo esperabas.", "You open the app and see no new trading fees. The position may now hold just one token. If you come from trading, it looks like liquidation; reacting out of fear can add costs and change your exposure when you least expect it.")}</p>
    <p>{t("No es necesariamente un error: el precio cruzó los límites de tu liquidez. Antes de moverla, entiende qué tienes y qué riesgo sigues asumiendo.", "It is not necessarily an error: the price crossed your liquidity boundaries. Before moving it, understand what you hold and which risks remain.")}</p>

    <h2>{t("Liquidez activa vs. inactiva", "Active vs. inactive liquidity")}</h2>
    <p>{t("La liquidez concentrada trabaja entre un precio mínimo y uno máximo. Dentro de ese rango puede cobrar comisiones si los intercambios utilizan tu liquidez; fuera, no participa en esos intercambios. Estar en rango no garantiza volumen ni ganancias.", "Concentrated liquidity works between a minimum and maximum price. Within that range it can earn fees when trades use your liquidity; outside, it does not participate in those trades. Being in range does not guarantee volume or profits.")}</p>

    <h2>{t("Ejemplo: Bitcoin entre $80,000 y $100,000", "Example: Bitcoin between $80,000 and $100,000")}</h2>
    <p>{t("Imagina una posición inicial de $1,000 en un par Bitcoin/dólares digitales. Al cruzar todo el rango, los intercambios cambian su composición:", "Imagine an initial $1,000 position in a Bitcoin/digital-dollar pair. As the price crosses the entire range, trades change its composition:")}</p>
    <CompareTable cols={[t("Activos en la posición", "Assets in the position"), t("Comisiones nuevas", "New trading fees")]} rows={[
      { label: t("Dentro del rango", "Within range"), cells: [t("Puede combinar ambos activos", "May combine both assets"), t("Solo si utilizan tu liquidez", "Only if trades use your liquidity")] },
      { label: t("Debajo de $80,000", "Below $80,000"), cells: [t("Bitcoin", "Bitcoin"), t("No", "No")] },
      { label: t("Encima de $100,000", "Above $100,000"), cells: [t("Dólares digitales", "Digital dollars"), t("No", "No")] },
    ]} />
    <p className="text-sm text-muted-foreground">{t("Ejemplo ilustrativo de la liquidez, sin contar comisiones acumuladas ni residuos. No significa que conserves los $1,000: el valor cambia. En Bóveda Bitcoin se utiliza cbBTC, no Bitcoin nativo, junto con USDC; ambos añaden riesgos del emisor.", "Illustrative liquidity example, excluding accrued fees and residual amounts. It does not mean you keep the $1,000: value changes. The Bitcoin Vault uses cbBTC, not native Bitcoin, alongside USDC; both add issuer risks.")}</p>

    <Checklist title={t("Qué hacer: esperar, rebalancear o retirar", "What to do: wait, rebalance or withdraw")} items={[
      t("Esperar: si el precio regresa y los intercambios usan tu liquidez, vuelves a cobrar sin reajustar. No hay garantía de que regrese.", "Wait: if the price returns and trades use your liquidity, fee earning resumes without adjusting. There is no guarantee it will return."),
      t("Rebalancear: recolocar la liquidez cerca del precio actual puede reactivarla, pero implica operaciones, costos y una nueva mezcla de activos. No recupera automáticamente las pérdidas.", "Rebalance: moving liquidity near the current price can reactivate it, but involves transactions, costs and a new asset mix. It does not automatically recover losses."),
      t("Retirar: si ya no quieres esa exposición, puedes sacar la liquidez según las condiciones del protocolo. Retirar no equivale a convertir automáticamente todo en dólares.", "Withdraw: if you no longer want that exposure, you can remove liquidity subject to protocol conditions. Withdrawing does not automatically convert everything into dollars."),
    ]} />
    <p>{t("Para comparar con mantener tus monedas, lee ", "To compare with holding your coins, read ")}<Link to={en ? "/en/blog/hold-or-provide-liquidity" : "/blog/holdear-o-proveer-liquidez"}>{t("holdear Bitcoin o proveer liquidez", "hold Bitcoin or provide liquidity")}</Link>{t(". Revisa también la ", ". Also review ")}<Link to={en ? "/en/blog/defi-safety-impermanent-loss-wallet-keys" : "/blog/seguridad-defi-perdida-impermanente-llaves"}>{t("pérdida impermanente y los riesgos en DeFi", "impermanent loss and DeFi risks")}</Link>{t(" y qué cambia entre ", " and the differences between ")}<Link to={en ? "/en/blog/meteora-direct-vs-boveda" : "/blog/meteora-directo-vs-boveda"}>{t("gestionar liquidez a mano o automatizarla", "manual and automated liquidity management")}</Link>.</p>

    <h2>{t("La parte honesta: salir de rango no elimina el riesgo", "The honest part: going out of range does not remove risk")}</h2>
    <p>{t("Puedes seguir perdiendo valor en el activo que quedó y obtener menos que al guardar las cantidades originales. Las comisiones pueden no compensar esa diferencia. El mantenimiento autorizado tampoco garantiza ganancias ni protege el capital.", "The remaining asset can keep losing value, and your position can underperform holding the original quantities. Trading fees may not offset that difference. Authorized maintenance does not guarantee profits or protect capital either.")}</p>

    <h2>{t("Preguntas frecuentes sobre posiciones fuera de rango", "Out-of-range liquidity position FAQ")}</h2>
    <h3 className="font-semibold">{t("¿Salir de rango significa perder todo?", "Does going out of range mean losing everything?")}</h3>
    <p>{t("No por salir de rango: no se cierra a la fuerza una posición sin deuda. Sus activos permanecen en la posición del protocolo, controlada por tu billetera. Aun así, puede haber pérdidas por precio, emisor o fallos del protocolo.", "Not because of going out of range: a debt-free position is not forcibly closed. Its assets remain in the protocol position controlled by your wallet. Price changes, issuer issues or protocol failures can still cause losses.")}</p>
    <h3 className="font-semibold">{t("¿Vuelve a cobrar comisiones si el precio regresa?", "Does fee earning resume if the price returns?")}</h3>
    <p>{t("Sí, si los intercambios vuelven a utilizar tu liquidez. No necesitas firmar para que el precio reentre en un rango que no has cambiado; no se garantiza cuánto cobrarás.", "Yes, if trades use your liquidity again. No signature is needed for the price to reenter an unchanged range; the amount you earn is not guaranteed.")}</p>
    <h3 className="font-semibold">{t("¿Conviene rebalancear apenas sale de rango?", "Should you rebalance as soon as it goes out of range?")}</h3>
    <p>{t("No siempre. Compara el costo de reajustar, tu exposición y cuánto tiempo aceptarías estar sin comisiones. Esperar evita operaciones, pero también mantiene el riesgo del activo que quedó.", "Not always. Compare adjustment costs, your exposure and how long you would accept earning no trading fees. Waiting avoids transactions but retains the remaining asset’s risk.")}</p>
    <p className="text-sm text-muted-foreground">{t("Fuente del mecanismo: ", "Mechanism source: ")}<a href="https://docs.meteora.ag/core-products/dlmm/dynamic-positions" target="_blank" rel="noopener noreferrer">{t("documentación oficial de posiciones DLMM de Meteora", "Meteora’s official DLMM position documentation")}</a>.</p>
  </>;
}