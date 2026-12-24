import { Link } from "@tanstack/react-router";
import { PostLayout } from "@/components/blog-layout";
import { Callout, Checklist, CompareTable } from "@/components/blog-visuals";

const P = "/blog/staking-vs-liquidez";
export function Page() { return <PostLayout path={P} es={<Body en={false} />} enBody={<Body en />} />; }

function Body({ en }: { en: boolean }) {
  const t = (es: string, english: string) => en ? english : es;
  return <>
    <Callout>{t("No son lo mismo: el staking nativo ayuda a proteger una red; proveer liquidez facilita intercambios. Ambos pueden generar ingresos, pero ninguno garantiza ganancias ni protege automáticamente tu capital.", "They are not the same: native staking helps secure a network; providing liquidity enables swaps. Both can generate income, but neither guarantees profits or automatically protects your capital.")}</Callout>
    <p>{t("Tus activos pueden generar ingresos sin que estés comprando y vendiendo todo el día. Pero antes de perseguir un porcentaje atractivo, pregunta algo más importante: ", "Your assets can generate income without you buying and selling all day. But before chasing an attractive percentage, ask a more important question: ")}<strong>{t("¿de dónde sale ese dinero y qué riesgo estás asumiendo?", "where does that money come from, and which risks are you taking?")}</strong></p>
    <p>{t("Staking y liquidez parecen similares desde fuera. Por dentro, hacen trabajos distintos.", "Staking and liquidity provision look similar from the outside. Underneath, they do different jobs.")}</p>

    <h2>{t("¿Qué es staking y de dónde salen sus recompensas?", "What is staking, and where do its rewards come from?")}</h2>
    <p>{t("En redes como Ethereum, el staking ayuda a validar transacciones y proteger la red. Recibes recompensas por participar, pero existen penalizaciones y condiciones de salida según la modalidad elegida.", "On networks such as Ethereum, staking helps validate transactions and secure the network. You receive rewards for participating, but penalties and exit conditions depend on the method you choose.")}</p>
    <p><strong>{t("Bitcoin no tiene staking nativo.", "Bitcoin has no native staking.")}</strong>{t(" Si alguien ofrece «staking de Bitcoin», necesitas entender qué servicio hay detrás y quién controla los fondos.", " If someone offers ‘Bitcoin staking,’ you need to understand the underlying service and who controls the funds.")}</p>

    <h2>{t("¿Qué significa proveer liquidez?", "What does providing liquidity mean?")}</h2>
    <p>{t("Aportas activos a una piscina que otras personas utilizan para intercambiarlos. A cambio, puedes recibir parte de las comisiones de esas operaciones. La mezcla de tus activos cambia con los intercambios y el precio.", "You supply assets to a pool that other people use to swap them. In return, you can receive a share of the trading fees. Your asset mix changes with swaps and prices.")}</p>
    <p>{t("No necesitas hacer trading manual, ", "You do not need to trade manually, ")}<strong>{t("pero sigues expuesto al mercado.", "but you still have market exposure.")}</strong></p>
    <CompareTable cols={[t("Staking nativo", "Native staking"), t("Proveer liquidez", "Providing liquidity")]} rows={[
      { label: t("Trabajo de tus activos", "What your assets do"), cells: [t("Ayudar a proteger la red", "Help secure the network"), t("Facilitar intercambios", "Enable swaps")] },
      { label: t("Fuente de ingresos", "Income source"), cells: [t("Recompensas por validación", "Validation rewards"), t("Comisiones de intercambios", "Trading fees")] },
      { label: t("Riesgo distintivo", "Distinctive risk"), cells: [t("Penalizaciones según la red y modalidad", "Penalties depending on the network and method"), t("Pérdida impermanente y cambios en la mezcla de activos", "Impermanent loss and changes in asset mix")] },
      { label: t("Disponibilidad", "Availability"), cells: [t("Depende de las condiciones de salida", "Depends on exit conditions"), t("Depende del protocolo; fuera de rango no equivale a bloqueado", "Depends on the protocol; out of range does not mean locked")] },
    ]} />

    <h2>{t("El porcentaje más alto no siempre deja más dinero", "A higher percentage does not always leave you with more money")}</h2>
    <p>{t("Imagina que aportas $1,000 y acumulas $40 en comisiones, pero tu posición pasa a valer $900, sin incluir esas comisiones. Tendrías $940 antes de otros costos: cobrar comisiones no evitó una pérdida de $60.", "Imagine supplying $1,000 and earning $40 in fees, while your position falls to $900, excluding those fees. You would have $940 before other costs: earning fees did not prevent a $60 loss.")}</p>
    <p className="text-sm text-muted-foreground">{t("Ejemplo hipotético, no una proyección. Tampoco calcula la pérdida impermanente: requiere comparar tu posición con lo que valdrían los mismos activos si simplemente los hubieras conservado.", "Hypothetical example, not a projection. It does not calculate impermanent loss either: that requires comparing the position with the value of holding the same original assets.")}</p>
    <p>{t("Por eso conviene entender primero ", "That is why it helps to first understand ")}<Link to={en ? "/en/blog/hold-or-provide-liquidity" : "/blog/holdear-o-proveer-liquidez"}>{t("holdear Bitcoin o proveer liquidez", "holding Bitcoin vs. providing liquidity")}</Link>{t(" y los ", " and ")}<Link to={en ? "/en/blog/defi-safety-impermanent-loss-wallet-keys" : "/blog/seguridad-defi-perdida-impermanente-llaves"}>{t("riesgos de pérdida impermanente en DeFi", "impermanent loss risks in DeFi")}</Link>.</p>

    <Checklist title={t("Tres preguntas antes de elegir", "Three questions before choosing")} items={[
      t("¿De dónde sale el ingreso? Validación, intercambios e incentivos temporales no son lo mismo.", "Where does income come from? Validation, swaps and temporary incentives are not the same."),
      t("¿Cómo recuperas tus activos? Revisa plazos, costos y restricciones.", "How do you get your assets back? Check timelines, costs and restrictions."),
      t("¿Qué pasa si cambia el precio? Comprende tu exposición y cómo funciona el rango de tu liquidez.", "What happens if prices change? Understand your exposure and how your liquidity range works."),
    ]} />
    <p>{t("En liquidez concentrada, revisa ", "For concentrated liquidity, read ")}<Link to={en ? "/en/blog/out-of-range-liquidity" : "/blog/liquidez-fuera-de-rango"}>{t("qué ocurre cuando tu posición sale de rango", "what happens when your position goes out of range")}</Link>.</p>
    <p><strong>{t("La mejor opción no es la que promete más: es la que entiendes lo suficiente para asumir sus riesgos.", "The best option is not the one promising the most: it is the one you understand well enough to accept its risks.")}</strong></p>

    <h2>{t("Preguntas frecuentes sobre staking y liquidez", "Staking vs. liquidity pools FAQ")}</h2>
    <h3 className="font-semibold">{t("¿Proveer liquidez es staking?", "Is providing liquidity the same as staking?")}</h3>
    <p>{t("No. Facilita intercambios; el staking nativo participa en la seguridad de una red.", "No. It enables swaps; native staking participates in securing a network.")}</p>
    <h3 className="font-semibold">{t("¿Se puede perder dinero con ambas opciones?", "Can you lose money with either option?")}</h3>
    <p>{t("Sí. El precio del activo puede caer y cada modalidad añade riesgos propios, incluidos los del servicio o protocolo utilizado.", "Yes. Asset prices can fall, and each method adds its own risks, including those of the service or protocol you use.")}</p>
    <h3 className="font-semibold">{t("¿Bóveda hace staking de Bitcoin?", "Does Bóveda stake Bitcoin?")}</h3>
    <p>{t("No. Sus bóvedas de liquidez no son staking nativo ni minería de Bitcoin. Bóveda Bitcoin utiliza cbBTC, una representación de Bitcoin emitida por Coinbase, junto con USDC, una stablecoin vinculada al dólar; ambos añaden riesgos del emisor.", "No. Its liquidity vaults are neither native staking nor Bitcoin mining. The Bitcoin Vault uses cbBTC, a representation of Bitcoin issued by Coinbase, alongside USDC, a dollar-linked stablecoin; both add issuer risks.")}</p>
    <p className="text-sm text-muted-foreground">{t("Fuentes del mecanismo: ", "Mechanism sources: ")}<a href="https://ethereum.org/staking/" target="_blank" rel="noopener noreferrer">{t("staking en Ethereum", "Ethereum staking")}</a>{t(" y ", " and ")}<a href="https://blog.uniswap.org/how-liquidity-provision-in-defi-works" target="_blank" rel="noopener noreferrer">{t("provisión de liquidez en Uniswap", "Uniswap liquidity provision")}</a>.</p>
  </>;
}
