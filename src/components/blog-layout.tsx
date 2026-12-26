import { useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Headset } from "lucide-react";
import { SiteNavigation } from "@/components/site-navigation";
import { Button } from "@/components/ui/button";
import { useI18n, type Lang } from "@/lib/i18n";
import { SITE_URL, langLinks } from "@/lib/seo-lang";
import { BlogHero, COVERS } from "@/components/blog-hero";
import { BlogAudio } from "@/components/blog-audio";
import { EditorialLinks } from "@/components/editorial-links";
import { GUIDES } from "@/components/guide-layout";
import { searchContent } from "@/lib/content-search";

/** Two editorial voices: technical research and everyday/news. */
export const AUTHORS = {
  research: { name: "Investigación DeFi", nameEn: "DeFi Research", role: "Mercados y protocolos, en profundidad", roleEn: "Markets and protocols, in depth", initials: "ID" },
  sofia: { name: "Sofía Holdd", nameEn: "Sofía Holdd", role: "Ahorro y bóvedas inteligentes", roleEn: "Savings and smart vaults", initials: "SH" },
  editorial: { name: "Redacción Bóveda", nameEn: "Bóveda Editorial", role: "Ahorro, adopción y noticias del día a día", roleEn: "Savings, adoption and everyday news", initials: "RB" },
} as const;
export type AuthorId = keyof typeof AUTHORS;

/** Blog posts: friendly, conversational trend articles (guides stay evergreen how-tos). */
export const POSTS = [
  {
    cover: COVERS.pumpfun,
    to: "/blog/que-es-pump-fun-riesgos-memecoins", toEn: "/en/blog/what-is-pump-fun-risks-memecoins", date: "2026-12-26", minutes: 3, author: "sofia",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "¿Qué es Pump.fun? 3 riesgos antes de entrar",
    titleEn: "What Is Pump.fun? 3 Risks Before You Trade",
    desc: "Entiende qué es Pump.fun, cómo funcionan las memecoins, los perpetuos y sus recomendaciones pagadas, y qué revisar antes de arriesgar tu dinero.",
    descEn: "Learn what Pump.fun is, how memecoin launches, perpetuals and rewarded callouts work, and which risks to check before putting money in.",
  },
  {
    cover: COVERS.freemoneyreserve,
    to: "/blog/ganar-dinero-gratis-mito-vs-reserva-propia", toEn: "/en/blog/earning-free-money-myths-vs-real-reserve", date: "2026-12-26", minutes: 3, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Ganar dinero gratis? Mito vs. tu reserva",
    titleEn: "Earning Free Money? Myths vs. Real Reserve",
    desc: "¿Buscas cómo ganar dinero gratis en internet? Descubre el costo oculto en tiempo, datos y comisiones, y cómo construir una reserva que sí controlas.",
    descEn: "Searching how to earn free money online? See the hidden cost in time, data, and paycheck advances—and how building your own reserve actually works.",
  },
  {
    cover: COVERS.predictionresolution,
    to: "/blog/doble-o-nada-quien-decide-resultado", toEn: "/en/blog/double-or-nothing-who-decides-result", date: "2026-12-25", minutes: 4, author: "research",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Doble o Nada: ¿quién decide el resultado?",
    titleEn: "Prediction markets: who decides the result?",
    desc: "Cómo funciona Doble o Nada en Bóveda Market: rondas de Polymarket, precio de referencia, probabilidades, premios y riesgos antes de jugar.",
    descEn: "How Polymarket rounds work in Bóveda Market: who decides the result, reference prices, market odds, payouts and risks before you play.",
  },
  {
    cover: COVERS.paperkey,
    to: "/blog/guardar-llave-privada-en-papel", toEn: "/en/blog/write-private-key-on-paper", date: "2026-12-24", minutes: 4, author: "sofia",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Hacks y datos: guarda tu llave privada en papel",
    titleEn: "Data Breaches: Back Up Your Private Key on Paper",
    desc: "Los robos de datos recuerdan por qué conviene guardar tu llave privada fuera de internet. Cómo respaldarla en papel y qué riesgos no elimina.",
    descEn: "Data breaches are a reminder to keep your private key backup offline. Learn how to write it on paper and which risks a backup cannot remove.",
  },
  {
    cover: COVERS.giftexperience,
    to: "/blog/regalar-una-boveda-experiencia-bitcoin", toEn: "/en/blog/gift-a-vault-bitcoin-experience", date: "2026-12-24", minutes: 3, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Regalar experiencias: una bóveda con propósito",
    titleEn: "Experience gifts: a vault with purpose",
    desc: "Regala una experiencia con una tarjeta digital desde $10 más costos de red. El regalo espera en dólares; al reclamarlo, tu ser querido puede abrir su Bóveda Bitcoin.",
    descEn: "Give an experience with a digital gift card from $10 plus network costs. The gift waits in digital dollars; once claimed, your recipient can open a Bitcoin Vault.",
  },
  {
    cover: COVERS.tokenizedassets,
    to: "/blog/acciones-tokenizadas-y-oro-digital", toEn: "/en/blog/tokenized-stocks-and-gold-explained", date: "2026-12-24", minutes: 4, author: "sofia",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Acciones tokenizadas y oro digital: qué son",
    titleEn: "Tokenized Stocks & Gold: How They Work",
    desc: "Qué son las acciones tokenizadas, los xStocks y el oro tokenizado, en qué se diferencian de la acción real y qué riesgos revisar antes de comprarlos.",
    descEn: "What tokenized stocks, xStocks and tokenized gold are, how they differ from the real share, and which risks to check before buying tokenized assets.",
  },
  {
    cover: COVERS.bovedasecurity,
    to: "/blog/seguridad-boveda-google-email-passkeys", toEn: "/en/blog/boveda-security-google-email-passkeys", date: "2026-12-24", minutes: 4, author: "sofia",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Seguridad en Bóveda: Google, email y passkeys",
    titleEn: "Bóveda Security: Google, Email & Passkeys",
    desc: "Por qué Bóveda Market usa Google, correo y passkeys sin contraseñas propias: billetera sin custodia con Privy, qué protegemos y qué depende de ti.",
    descEn: "Why Bóveda Market uses Google, email codes and passkeys instead of passwords: non-custodial Privy wallet security, what we protect and what is on you.",
  },
  {
    cover: COVERS.coinbasecolombia,
    to: "/blog/coinbase-colombia-guia-boveda-bitcoin", toEn: "/en/blog/coinbase-colombia-cbbtc-guide", date: "2026-12-24", minutes: 4, author: "sofia",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Coinbase en Colombia: guía y Bóveda Bitcoin",
    titleEn: "Coinbase in Colombia: cbBTC & next steps",
    desc: "Guía para usuarios de Coinbase en Colombia: USDC, cbBTC, comisiones y riesgos. Cómo explorar Bóveda Bitcoin y conservar un plan de salida.",
    descEn: "A guide for Coinbase users in Colombia: USDC, cbBTC, fees and risks. Explore Bitcoin Vault with a clear funding and withdrawal plan.",
  },
  {
    cover: COVERS.usdcdefi,
    to: "/blog/como-boveda-genera-rendimiento-usdc", toEn: "/en/blog/how-boveda-generates-usdc-yield", date: "2026-12-24", minutes: 5, author: "sofia",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Cómo Bóveda genera rendimiento con USDC",
    titleEn: "How Bóveda generates USDC yield in DeFi",
    desc: "USDC, GENIUS Act y DeFi: de dónde salen las comisiones en Bóveda Market, cómo funciona la autocustodia y qué riesgos tiene aportar liquidez.",
    descEn: "USDC, the GENIUS Act and DeFi: where Bóveda Market trading fees come from, how self-custody works and the risks of providing liquidity.",
  },
  {
    cover: COVERS.lendingliquidity,
    to: "/blog/prestar-cripto-vs-liquidez", toEn: "/en/blog/crypto-lending-vs-liquidity", date: "2026-12-24", minutes: 3, author: "sofia",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Lending de criptomonedas vs. pools de liquidez",
    titleEn: "Crypto Lending vs. Liquidity Pools: Risks",
    desc: "Compara lending y pools de liquidez: ingresos, riesgos y retiros. Qué revisar desde Colombia, Venezuela, Paraguay, Ecuador o Argentina antes de depositar.",
    descEn: "Compare crypto lending and liquidity pools: income, risks and withdrawals. What to check before depositing from Latin America.",
  },
  {
    cover: COVERS.stakingliquidity,
    to: "/blog/staking-vs-liquidez", toEn: "/en/blog/staking-vs-liquidity", date: "2026-12-24", minutes: 3, author: "sofia",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Staking vs. liquidez: diferencias y riesgos",
    titleEn: "Staking vs. Liquidity Pools: Key Risks",
    desc: "Compara staking y pools de liquidez: de dónde salen los ingresos, qué riesgos asumes y por qué un porcentaje más alto no garantiza más ganancias.",
    descEn: "Compare staking and liquidity pools: where income comes from, which risks you take and why a higher rate does not guarantee more profit.",
  },
  {
    cover: COVERS.outofrange,
    to: "/blog/liquidez-fuera-de-rango", toEn: "/en/blog/out-of-range-liquidity", date: "2026-12-24", minutes: 3, author: "sofia",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Liquidez fuera de rango: ¿me liquidan?",
    titleEn: "Out-of-range LP: do you get liquidated?",
    desc: "Qué pasa cuando tu liquidez sale de rango: comisiones, posición en un solo token y riesgos. Cómo decidir entre esperar, rebalancear o retirar.",
    descEn: "What happens when liquidity goes out of range: trading fees, single-sided balances and risks. How to decide whether to wait, rebalance or withdraw.",
  },
  {
    cover: COVERS.holdliquidity,
    to: "/blog/holdear-o-proveer-liquidez", toEn: "/en/blog/hold-or-provide-liquidity", date: "2026-12-24", minutes: 3, author: "sofia",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Holdear Bitcoin o proveer liquidez: riesgos",
    titleEn: "Hold Bitcoin vs. provide liquidity: risks",
    desc: "¿Holdear Bitcoin o proveer liquidez? Compara comisiones, mercados laterales y pérdida impermanente. Qué pasa si el precio sube, baja o sale del rango.",
    descEn: "Hold Bitcoin or provide liquidity? Compare trading fees, sideways markets and impermanent loss. Learn what happens when prices rise, fall or move out of range.",
  },
  {
    cover: COVERS.safeexchange,
    to: "/blog/que-es-un-exchange-cripto-como-elegir-seguro", toEn: "/en/blog/what-is-a-crypto-exchange-how-to-choose-safe", date: "2026-12-22", minutes: 6, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "Qué es un exchange cripto y cómo elegirlo",
    titleEn: "What Is a Crypto Exchange? Fees & Safety",
    desc: "Aprende qué es un exchange de criptomonedas, cómo comparar comisiones y retiros, y cómo usar Coinbase para traer USDC a Bóveda.",
    descEn: "Learn what a crypto exchange is, how to compare fees and withdrawals, and how to use Coinbase to bring USDC to Bóveda.",
  },
  {
    cover: COVERS.manualvault,
    to: "/blog/meteora-directo-vs-boveda", toEn: "/en/blog/meteora-direct-vs-boveda", date: "2026-12-19", minutes: 7, author: "sofia",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Meteora DLMM directo vs. Bóveda Market",
    titleEn: "Meteora DLMM vs. Bóveda Market compared",
    desc: "Compara configurar Meteora DLMM a mano o usar Bóveda Market: acceso, rangos, reinversión y riesgos compartidos.",
    descEn: "Compare managing Meteora DLMM manually vs. using Bóveda Market: access, ranges, reinvestment, and shared risks.",
  },
  {
    cover: COVERS.homemining,
    to: "/blog/minar-bitcoin-en-casa-vs-boveda", toEn: "/en/blog/home-bitcoin-mining-vs-vault", date: "2026-12-19", minutes: 8, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "La trampa de minar Bitcoin en casa: transformadores, calor y paneles solares frente a una bóveda digital",
    titleEn: "The home Bitcoin mining trap: transformers, heat and solar panels versus a digital vault",
    desc: "El costo real de un ASIC, qué cambia al generar intereses con cbBTC y cómo reconocer estafas de pig butchering. Una bóveda no mina Bitcoin ni garantiza ganancias.",
    descEn: "The real cost of an ASIC, what changes when earning interest with cbBTC and how to recognize pig butchering scams. A vault does not mine Bitcoin or guarantee profits.",
  },
  {
    cover: COVERS.predictionleverage,
    to: "/blog/mercados-de-prediccion-vs-apalancamiento", toEn: "/en/blog/prediction-markets-vs-leveraged-trading", date: "2026-12-15", minutes: 6, author: "research",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Mercados de predicción vs. apalancamiento",
    titleEn: "Prediction Markets vs. Leveraged Trading",
    desc: "Compara mercados de predicción y trading con apalancamiento: pagos, liquidaciones y pérdida máxima. Entiende las rondas de Doble o Nada antes de participar.",
    descEn: "Compare prediction markets with leveraged trading: payouts, liquidations and maximum loss. Understand Bóveda Market’s Up or Down rounds before taking part.",
  },
  {
    cover: COVERS.institutionalreserve,
    to: "/blog/reservas-bitcoin-gobiernos-empresas-personal", toEn: "/en/blog/bitcoin-reserves-governments-companies-personal", date: "2026-12-14", minutes: 8, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Si los gobiernos y las empresas crean reservas de Bitcoin, ¿qué puedes aprender para la tuya?",
    titleEn: "Governments and Companies Are Building Bitcoin Reserves: What Can You Learn for Your Own?",
    desc: "La reserva de Estados Unidos, las propuestas del Congreso y los casos de El Salvador, Bután y empresas privadas: qué está confirmado y cómo pensar una reserva personal sin promesas ni prisas.",
    descEn: "The U.S. reserve, congressional proposals and examples from El Salvador, Bhutan and private companies: what is confirmed and how to consider a personal reserve without promises or pressure.",
  },
  {
    cover: COVERS.llcprivacy,
    to: "/blog/llc-wyoming-vs-puerto-rico-privacidad", toEn: "/en/blog/wyoming-llc-vs-puerto-rico-privacy", date: "2026-12-14", minutes: 6, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "Tu dirección en Google por abrir un negocio: la privacidad de una LLC en Wyoming frente a Puerto Rico",
    titleEn: "Your Home Address on Google for Opening a Business: Wyoming LLC Privacy vs. Puerto Rico",
    desc: "Qué datos quedan públicos al registrar una LLC, cómo funciona el anonimato de Wyoming con agente registrado, cuánto cuesta y cuándo Puerto Rico sigue siendo obligatorio.",
    descEn: "What data becomes public when you register an LLC, how Wyoming anonymity works with a registered agent, what it costs and when Puerto Rico is still required.",
  },
  {
    cover: COVERS.blackout401k,
    to: "/blog/plan-401k-bloqueado-retiro-puerto-rico", toEn: "/en/blog/401k-blackout-retirement-savings", date: "2026-12-12", minutes: 6, author: "sofia",
    category: "Ahorro", categoryEn: "Savings",
    title: "¿Tu plan 401(k) es realmente tuyo? Lo que el bloqueo de Liberty Energy revela sobre tu dinero de retiro",
    titleEn: "Is Your 401(k) Really Yours? What Liberty Energy’s Blackout Reveals About Your Retirement Money",
    desc: "Un incidente en el gestor de registros dejó a empleados sin poder mover su 401(k) y sin fecha de regreso. Qué es un periodo de bloqueo, qué revisar en tu plan y cómo diversificar el acceso a tu dinero.",
    descEn: "A record-keeper incident left employees unable to move their 401(k), with no return date. What a blackout period is, what to check in your plan and how to diversify access to your money.",
  },
  {
    cover: COVERS.christmasgifts,
    to: "/blog/mejores-regalos-digitales-navidad", toEn: "/en/blog/best-digital-christmas-gifts", date: "2026-12-12", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "5 regalos de Navidad virtuales para enviar en minutos (y uno que puede generar intereses)",
    titleEn: "5 Virtual Christmas Gifts to Send in Minutes (and One That Can Earn Interest)",
    desc: "¿Sin regalo de Navidad? Cinco ideas virtuales de última hora: audiolibros, juegos, apps, experiencias y Regala una Bóveda desde $10.",
    descEn: "Missing a Christmas gift? Five last-minute virtual ideas: audiobooks, games, apps, experiences and Gift a Vault from $10.",
  },
  {
    cover: COVERS.fedrate,
    to: "/blog/subida-tasas-fed-deudas-vs-ahorros-dolares-digitales", toEn: "/en/blog/fed-rate-hike-debts-vs-savings-digital-dollars", date: "2026-12-10", minutes: 5, author: "sofia",
    category: "Ahorro", categoryEn: "Savings",
    title: "La Fed subió las tasas: por qué tu tarjeta puede cobrarte más antes de que tus ahorros paguen mejor",
    titleEn: "The Fed Raised Rates: Why Your Card May Cost More Before Your Savings Pay Better",
    desc: "Cómo una subida de tasas afecta deudas y ahorros: qué revisar en tu tarjeta, cómo comparar cuentas y cuándo evaluar bóvedas inteligentes sin confundir intereses con seguridad.",
    descEn: "How a rate hike affects debt and savings: what to check on your card, how to compare accounts and when to consider smart vaults without confusing interest with safety.",
  },
  {
    cover: COVERS.moneymarket,
    to: "/blog/que-es-money-market-account-vs-bovedas-digitales", toEn: "/en/blog/what-is-a-money-market-account-vs-digital-vaults", date: "2026-12-10", minutes: 5, author: "sofia",
    category: "Ahorro", categoryEn: "Savings",
    title: "Qué es Money Market vs. bóvedas digitales",
    titleEn: "What Is a Money Market Account vs. Vaults",
    desc: "Qué es una Money Market Account y cómo se diferencia de un fondo money market y una bóveda digital. Compara intereses, acceso, mínimos y riesgos.",
    descEn: "What is a Money Market Account? Compare bank accounts, money market funds and digital vaults by earnings, access, minimums, protection and risks.",
  },
  {
    cover: COVERS.dailyliquidity,
    to: "/blog/liquidez-diaria-vs-plazos-fijos", toEn: "/en/blog/daily-liquidity-vs-fixed-term-deposits", date: "2026-12-09", minutes: 6, author: "sofia",
    category: "Ahorro", categoryEn: "Savings",
    title: "Liquidez diaria vs. plazo fijo: qué comparar",
    titleEn: "Daily Liquidity vs. Fixed-Term Deposits",
    desc: "Compara liquidez diaria y plazo fijo por acceso, rendimiento y riesgos. Entiende D+0, D+1 y la diferencia entre cerrar una bóveda y retirar al banco.",
    descEn: "Compare daily liquidity and fixed-term deposits by access, returns and risks. Understand D+0, D+1 and the steps between closing a vault and a bank withdrawal.",
  },
  {
    cover: COVERS.cryptodollar,
    to: "/blog/dolar-cripto-argentina-que-es-cotizacion-intereses", toEn: "/en/blog/crypto-dollar-argentina-what-it-is-rate-interest", date: "2026-12-09", minutes: 5, author: "sofia",
    category: "Ahorro", categoryEn: "Savings",
    title: "Dólar cripto en Argentina: cotización y USDC",
    titleEn: "Crypto Dollar in Argentina: Rates and USDC",
    desc: "Qué es el dólar cripto en Argentina, por qué cambia su cotización en pesos y cómo comparar el precio final de USDC, la autocustodia y los riesgos.",
    descEn: "Understand Argentina’s crypto dollar, why its peso rate changes and how to compare the final USDC price, self-custody and risks.",
  },
  {
    cover: COVERS.bitcoinprice,
    to: "/blog/precio-bitcoin-volatilidad-comisiones-boveda", toEn: "/en/blog/bitcoin-price-volatility-vault-fees", date: "2026-12-09", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Mirando el precio de Bitcoin cada 5 minutos? Por qué a las bóvedas les conviene que suba y baje",
    titleEn: "Checking the Bitcoin Price Every 5 Minutes? Why Vaults Can Benefit When It Moves Up and Down",
    desc: "Buscas Bitcoin price: descubre cómo los intercambios generan intereses en la Bóveda Bitcoin, por qué importa el volumen y cuándo la volatilidad puede causar pérdidas.",
    descEn: "Searching for Bitcoin price? Learn how trades generate earnings in the Bitcoin Vault, why volume matters and when volatility can cause losses.",
  },
  {
    cover: COVERS.cashdollars,
    to: "/blog/de-cash-app-a-dolares-digitales-intereses", toEn: "/en/blog/cash-app-to-digital-dollars-earn-interest", date: "2026-12-09", minutes: 5, author: "sofia",
    category: "Ahorro", categoryEn: "Savings",
    title: "Cómo pasar tu dinero de Cash App a dólares digitales y ganar intereses diarios",
    titleEn: "How to Move Your Cash App Money Into Digital Dollars and Earn Daily",
    desc: "Sí, pero no hay un botón directo: la ruta en 3 pasos desde Cash App a una bóveda en dólares, qué cuesta, qué riesgos tiene y cómo regresar el dinero.",
    descEn: "Yes, but there is no direct button: the 3-step route from Cash App to a dollar vault, what it costs, the risks and how to bring the money back.",
  },
  {
    cover: COVERS.coopdollars,
    to: "/blog/cuenta-ahorro-dolares-vs-cooperativas-puerto-rico", toEn: "/en/blog/dollar-savings-account-vs-credit-unions-puerto-rico", date: "2026-12-09", minutes: 5, author: "sofia",
    category: "Ahorro", categoryEn: "Savings",
    title: "Cuenta de ahorro en dólares vs. cooperativas en Puerto Rico: cómo generar intereses desde $20 sin papeleo",
    titleEn: "Dollar Savings Account vs. Credit Unions in Puerto Rico: How to Earn From $20 With No Paperwork",
    desc: "Compara la cooperativa con los dólares digitales: seguro oficial y sucursal contra ganancias variables, sin balance mínimo y desde el celular. Cuándo usar cada una, o las dos.",
    descEn: "Compare credit unions with digital dollars: official insurance and a branch versus variable earnings, no minimum balance and your phone. When to use each, or both.",
  },
  {
    cover: COVERS.cable,
    to: "/blog/cable-submarino-caribe-energia-economia-digital", toEn: "/en/blog/submarine-cable-caribbean-energy-digital-economy", date: "2026-12-08", minutes: 5, author: "sofia",
    category: "Tecnología e infraestructura", categoryEn: "Technology & infrastructure",
    title: "La batalla por el cable submarino en el Caribe: cómo la energía y la interconexión deciden quién participa en la nueva economía digital",
    titleEn: "The Submarine Cable Battle in the Caribbean: How Energy and Interconnection Decide Who Joins the New Digital Economy",
    desc: "El debate del cable eléctrico entre República Dominicana y Puerto Rico esconde una pregunta mayor: sin energía estable y conectada no hay inteligencia artificial, centros de datos ni finanzas digitales.",
    descEn: "The debate over a power cable between the Dominican Republic and Puerto Rico hides a bigger question: without stable, connected energy there is no AI, no data centers and no digital finance.",
  },
  {
    cover: COVERS.confiscation,
    to: "/blog/pueden-confiscar-tu-bitcoin-prendas-computadoras-cuanticas", toEn: "/en/blog/can-bitcoin-be-confiscated-seized-jewelry-quantum-computers", date: "2026-12-08", minutes: 5, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "¿Te pueden confiscar tu Bitcoin? De las prendas incautadas en la isla al mito de las computadoras cuánticas",
    titleEn: "Can Your Bitcoin Be Confiscated? From Seized Jewelry on the Island to the Quantum Computing Myth",
    desc: "Las prendas y los carros se remolcan; una cuenta de banco se congela. Por qué el Bitcoin bajo tus propias llaves es mucho más difícil de confiscar o robar, y qué hay de cierto sobre las computadoras cuánticas.",
    descEn: "Jewelry and cars get towed; bank accounts get frozen. Why Bitcoin under your own keys is far harder to seize or steal, and what is true about quantum computers.",
  },
  {
    cover: COVERS.btcmechanism,
    to: "/blog/como-funciona-boveda-bitcoin", toEn: "/en/blog/how-bitcoin-vault-works", date: "2026-12-07", minutes: 8, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Cómo funciona la Bóveda Bitcoin con cbBTC",
    titleEn: "How the cbBTC Bitcoin Vault works & risks",
    desc: "Cómo funciona la Bóveda Bitcoin con cbBTC y dólares digitales: origen de las comisiones, mantenimiento automático, riesgos y salida paso a paso.",
    descEn: "How the Bitcoin Vault works with cbBTC and digital dollars: where trading fees come from, automated maintenance, risks and how withdrawals work.",
  },
  {
    cover: COVERS.btcpillar,
    to: "/blog/bitcoin-sin-saber-de-cripto-reserva-desde-20", toEn: "/en/blog/bitcoin-without-crypto-know-how-reserve-from-20", date: "2026-12-07", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Quieres tener Bitcoin pero no entiendes de cripto? Cómo crear tu reserva desde $20 sin enredos técnicos",
    titleEn: "Want Bitcoin but Don't Understand Crypto? How to Start Your Reserve from $20 Without the Tech Hassle",
    desc: "No necesitas un Bitcoin entero ni saber de gráficas o llaves. Empieza tu reserva con $20: Bóveda la crea y la mantiene por ti, y Sofía te acompaña.",
    descEn: "You don't need a whole Bitcoin or to know charts or keys. Start your reserve with $20: Bóveda creates and maintains it for you, and Sofía walks with you.",
  },
  {
    cover: COVERS.fund40,
    to: "/blog/fondo-de-emergencia-a-los-40-empezar-de-cero", toEn: "/en/blog/emergency-fund-at-40-starting-from-zero", date: "2026-12-07", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Cómo crear un fondo de emergencia a los 40 si empiezas de cero (y por qué nunca es tarde)",
    titleEn: "How to Build an Emergency Fund at 40 Starting from Zero (and Why It's Never Too Late)",
    desc: "A los 40 se siente la presión de tener la vida resuelta, pero la vergüenza no paga emergencias. Aprende a armar tu primer colchón desde $20 con una Bóveda inteligente y Sofía.",
    descEn: "At 40 there's pressure to have life figured out, but shame doesn't pay for emergencies. Learn to build your first cushion from $20 with a smart vault and Sofía.",
  },
  {
    cover: COVERS.sendfamily,
    to: "/blog/forma-mas-barata-enviar-dinero-familia-dolares-digitales", toEn: "/en/blog/cheapest-way-to-send-money-family-digital-dollars", date: "2026-12-07", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Enviar dinero barato con dólares digitales",
    titleEn: "Cheapest Way to Send Money With USDC",
    desc: "Aprende a enviar dólares digitales a tu familia y compara el costo total: fondeo, transferencia y conversión a moneda local. Revisa la salida con Coinbase.",
    descEn: "Explore sending USDC to family and compare total costs: funding, transfers and conversion to local currency. Review the withdrawal route through Coinbase.",
  },
  {
    cover: COVERS.stockspr,
    to: "/blog/invertir-en-la-bolsa-de-valores-desde-puerto-rico", toEn: "/en/blog/invest-in-stock-market-from-puerto-rico", date: "2026-12-07", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Cómo invertir en la bolsa de valores desde Puerto Rico: guía para principiantes (y por qué no siempre es la mejor opción para empezar)",
    titleEn: "How to Invest in the Stock Market from Puerto Rico: Beginner's Guide (and Smarter Alternatives)",
    desc: "Sí se puede invertir en la bolsa desde Puerto Rico. Cómo empezar en 3 pasos, cuánto cuestan las comisiones fijas si empiezas con poco y qué alternativas tienes desde $20.",
    descEn: "Yes, you can invest in stocks from Puerto Rico. How to start in 3 steps, what fixed fees cost when you start small and which alternatives you have from $20.",
  },
  {
    cover: COVERS.cashpenny,
    to: "/blog/adios-dinero-en-efectivo-ley-centavo-puerto-rico", toEn: "/en/blog/goodbye-cash-puerto-rico-penny-law", date: "2026-12-07", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Adiós al dinero en efectivo? La nueva ley del centavo en Puerto Rico y por qué el cambio digital te conviene más",
    titleEn: "Goodbye to Cash? Puerto Rico's New Penny Law and Why Going Digital Pays Off",
    desc: "Desde la Ley 242-2026, los pagos en efectivo se redondean a 5 centavos y los digitales no. Qué cambia en la caja y cómo poner a trabajar tus centavos.",
    descEn: "Under Act 242-2026, cash payments round to the nearest 5 cents while digital payments don't. What changes at the register and how to put your cents to work.",
  },
  {
    cover: COVERS.booth,
    to: "/blog/por-que-el-apr-es-tan-alto", toEn: "/en/blog/why-is-the-apr-so-high", date: "2026-12-05", minutes: 3, author: "sofia",
    category: "Bitcoin", categoryEn: "Bitcoin",
    title: "Qué es APR vs. APY y por qué varía en bóvedas",
    titleEn: "APR vs. APY: why vault yields look so high",
    desc: "Entiende qué es el APR, en qué se diferencia del APY y por qué las comisiones proyectadas cambian cada día en un pool de liquidez.",
    descEn: "Understand APR vs. APY and why projected fees in a liquidity pool change every day instead of acting like a fixed bank rate.",
  },
  {
    cover: COVERS.defisafety,
    to: "/blog/seguridad-defi-perdida-impermanente-llaves", toEn: "/en/blog/defi-safety-impermanent-loss-wallet-keys", date: "2026-12-05", minutes: 9, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "Seguridad DeFi: pérdida impermanente y llaves",
    titleEn: "DeFi safety: impermanent loss & wallet keys",
    desc: "Qué es la pérdida impermanente, cómo proteger tus llaves y qué plan de recuperación preparar antes de aportar liquidez en DeFi.",
    descEn: "What impermanent loss is, how to protect your wallet keys and how to prepare a recovery plan before providing liquidity in DeFi.",
  },
  {
    cover: COVERS.usdcop,
    to: "/blog/dolar-a-peso-colombiano", toEn: "/en/blog/us-dollar-to-colombian-peso", date: "2026-12-04", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Dólar a peso colombiano: TRM y tasa real",
    titleEn: "USD to Colombian Peso: TRM vs. Real Rate",
    desc: "Entiende la diferencia entre la TRM y la tasa que recibes al cambiar dólares a pesos colombianos, y cómo comparar el costo de un envío.",
    descEn: "Understand the gap between the TRM and the rate you get when changing dollars to Colombian pesos, and how to compare the cost of a transfer.",
  },
  {
    cover: COVERS.btcusd,
    to: "/blog/cambio-de-bitcoin-a-dolar", toEn: "/en/blog/bitcoin-to-us-dollar-exchange", date: "2026-12-04", minutes: 5, author: "sofia",
    category: "Bitcoin", categoryEn: "Bitcoin",
    title: "Convertir Bitcoin a dólares: costos y pasos",
    titleEn: "Convert Bitcoin to Cash or USDC: Fees",
    desc: "Calcula cuánto recibes al convertir Bitcoin a dólares, compara comisiones y distingue entre conservar USDC y retirar dinero al banco.",
    descEn: "Work out what you receive when converting Bitcoin to dollars, compare fees, and tell keeping USDC apart from cashing out to your bank.",
  },
  {
    cover: COVERS.goldreserve,
    to: "/blog/de-reserva-de-oro-a-reserva-de-bitcoin", toEn: "/en/blog/from-gold-reserve-to-bitcoin-reserve", date: "2026-12-04", minutes: 6, author: "sofia",
    category: "Bitcoin", categoryEn: "Bitcoin",
    title: "Oro digital vs. Bitcoin: reserva de valor",
    titleEn: "Tokenized Gold vs. Bitcoin Reserve Guide",
    desc: "Oro digital, oro físico y Bitcoin lado a lado: qué es el oro tokenizado, sus riesgos de emisor y cómo empezar una reserva de Bitcoin desde $20.",
    descEn: "Compare physical gold, tokenized gold and Bitcoin: how gold tokens work, issuer risks and how to build a personal Bitcoin reserve from $20.",
  },
  {
    cover: COVERS.personalreserve,
    to: "/blog/reserva-estrategica-bitcoin-desde-20-dolares", toEn: "/en/blog/strategic-bitcoin-reserve-start-from-20", date: "2026-12-04", minutes: 6, author: "sofia",
    category: "Bitcoin", categoryEn: "Bitcoin",
    title: "Reserva Estratégica de Bitcoin desde $20",
    titleEn: "Strategic Bitcoin Reserve: Start From $20",
    desc: "Qué es la reserva de Bitcoin de EE. UU. y cómo se diferencia de tu reserva personal desde $20. Compara holdear BTC y aportar liquidez con cbBTC.",
    descEn: "Understand the U.S. Strategic Bitcoin Reserve and how it differs from a personal reserve from $20. Compare holding BTC with providing cbBTC liquidity.",
  },
  {
    cover: COVERS.cashappwithdraw,
    to: "/blog/retirar-bitcoin-a-cash-app", toEn: "/en/blog/withdraw-bitcoin-to-cash-app", date: "2026-12-04", minutes: 4, author: "sofia",
    category: "Retiros", categoryEn: "Withdrawals",
    title: "Cómo retirar Bitcoin directo a tu Cash App en minutos, sin comisiones sorpresa",
    titleEn: "How to Withdraw Bitcoin Directly to Your Cash App in Minutes, Without Surprise Fees",
    desc: "Envía tus dólares digitales a Cash App como Bitcoin en 3 pasos y revisa cada cargo antes de aprobar.",
    descEn: "Send your digital dollars to Cash App as Bitcoin in 3 steps and review every charge before approving.",
  },
  {
    cover: COVERS.highyield,
    to: "/blog/cuentas-alto-rendimiento-puerto-rico", toEn: "/en/blog/high-yield-savings-puerto-rico", date: "2026-12-04", minutes: 5, author: "sofia",
    category: "Ahorro", categoryEn: "Savings",
    title: "Cuentas de alto rendimiento en Puerto Rico: por qué tus dólares pierden valor en el banco",
    titleEn: "High-Yield Savings in Puerto Rico: Why Your Dollars Lose Value in the Bank",
    desc: "Compara el ahorro tradicional con una bóveda de dólares digitales: ganancias variables, sin balance mínimo ni plazos, y sus riesgos.",
    descEn: "Compare traditional savings with a digital-dollar vault: variable earnings, no minimum balance or lock-up, and its risks.",
  },
  {
    cover: COVERS.btcinterest,
    to: "/blog/generar-intereses-con-bitcoin", toEn: "/en/blog/earn-interest-on-bitcoin", date: "2026-12-04", minutes: 5, author: "sofia",
    category: "Bitcoin", categoryEn: "Bitcoin",
    title: "Cómo generar rendimiento con Bitcoin y cbBTC",
    titleEn: "Bitcoin Yield: How cbBTC Liquidity Works",
    desc: "Descubre cómo una posición con cbBTC recibe comisiones por intercambios, qué cambia frente a holdear Bitcoin y cómo entrar y salir.",
    descEn: "See how a cbBTC position earns trading fees, what changes compared with holding Bitcoin, and how to get in and out.",
  },
  {
    cover: COVERS.cbbtcquantum,
    to: "/blog/bitcoin-vs-cbbtc-seguridad-cuantica", toEn: "/en/blog/bitcoin-vs-cbbtc-quantum-security", date: "2026-12-03", minutes: 5, author: "research",
    category: "Seguridad", categoryEn: "Security",
    title: "Bitcoin vs. cbBTC: custodia y riesgo cuántico",
    titleEn: "Bitcoin vs. cbBTC: Custody and Quantum Risk",
    desc: "Compara Bitcoin y cbBTC por custodia, respaldo y riesgo cuántico. Entiende qué protege tu llave y qué depende de Coinbase y de la red del token.",
    descEn: "Compare Bitcoin and cbBTC by custody, backing and quantum risk. See what your key controls and what depends on Coinbase and the token network.",
  },
  {
    cover: COVERS.quantum,
    to: "/blog/bitcoin-seguro-computadoras-cuanticas", toEn: "/en/blog/bitcoin-quantum-computer-safety", date: "2026-12-03", minutes: 4, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "¿Es seguro el Bitcoin en Bóveda Market frente a las computadoras cuánticas?",
    titleEn: "Is Bitcoin in Bóveda Market Safe from Quantum Computers?",
    desc: "No existe una garantía de inmunidad cuántica: qué significa el riesgo para Bitcoin, cbBTC y tu cuenta, y cómo prepararte sin caer en el pánico.",
    descEn: "There is no guarantee of quantum immunity: what the risk means for Bitcoin, cbBTC and your account, and how to prepare without panic.",
  },
  {
    cover: COVERS.radio,
    to: "/blog/historia-1400-bitcoin-influencer-radio", toEn: "/en/blog/story-1400-bitcoin-radio-influencer", date: "2026-12-03", minutes: 4, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Tenía 1,400 Bitcoin y los vendió por miedo: la confesión de un influencer en la radio mañanera",
    titleEn: "He Had 1,400 Bitcoin and Sold Out of Fear: A Radio Influencer's Morning Confession",
    desc: "Un relato ilustrativo desde Puerto Rico sobre noticias, rumores y decisiones de dinero: verifica la fuente, protege lo necesario y decide con un plan.",
    descEn: "An illustrative story set in Puerto Rico about headlines, rumors and money decisions: verify the source, protect essentials and make a plan.",
  },
  {
    cover: COVERS.casinocashapp,
    to: "/blog/bitcoin-casino-cash-app", toEn: "/en/blog/casino-bitcoin-cash-app", date: "2026-12-02", minutes: 4, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Puedes cobrar Bitcoin de un casino en Cash App? Cómo separar tu premio",
    titleEn: "Can You Cash Out Casino Bitcoin to Cash App? How to Set Aside Your Winnings",
    desc: "No asumas que Cash App acepta premios de casino: revisa sus reglas, separa gastos e impuestos y compara una inversión opcional en liquidez con sus riesgos.",
    descEn: "Do not assume Cash App accepts casino winnings: check its rules, set aside bills and taxes, and compare optional liquidity investing and its risks.",
  },
  {
    cover: COVERS.casino,
    to: "/blog/que-hacer-despues-de-ganar-en-un-casino", toEn: "/en/blog/what-to-do-after-winning-at-a-casino", date: "2026-12-02", minutes: 4, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Qué hacer luego de ganarse un premio grande en un casino online?",
    titleEn: "What to Do After Winning Big at an Online Casino",
    desc: "Comprar Bitcoin y holdear no genera nada por sí solo. Cómo retirar, proteger y poner a trabajar tu premio en 3 pasos, sabiendo cómo salir.",
    descEn: "Buying and holding Bitcoin earns nothing on its own. How to withdraw, protect and put your win to work in 3 steps, knowing your way out.",
  },
  {
    cover: COVERS.cashapp,
    to: "/blog/comision-transferir-cash-app-al-banco", toEn: "/en/blog/cash-app-transfer-fee-to-bank", date: "2026-12-02", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Cuánto cobra Cash App por transferir a tu banco? Cómo evitar la comisión",
    titleEn: "How Much Does Cash App Charge to Transfer to Your Bank? How to Avoid the Fee",
    desc: "Transferencia estándar gratis o instantánea con comisión: cuánto se va en un envío típico y hábitos para no pagar de más.",
    descEn: "Free standard transfer or instant with a fee: how much a typical transfer costs and habits to avoid overpaying.",
  },
  {
    cover: COVERS.minbalance,
    to: "/blog/cargo-balance-minimo-banco-puerto-rico", toEn: "/en/blog/minimum-balance-fee-bank-puerto-rico", date: "2026-12-02", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Cargo por balance mínimo en Puerto Rico: por qué te cobran y cómo evitarlo",
    titleEn: "Minimum Balance Fees in Puerto Rico: Why You Are Charged and How to Avoid Them",
    desc: "Si tu banco te cobra por tener poco dinero: qué condición incumpliste, qué preguntar y cuándo cambiarte sin perder ATH Móvil.",
    descEn: "If your bank charges you for having little money: which condition you missed, what to ask and when to switch without losing ATH Móvil.",
  },
  {
    cover: COVERS.athsavings,
    to: "/blog/ahorrar-sin-perder-ath-movil-puerto-rico", toEn: "/en/blog/save-without-losing-ath-movil-puerto-rico", date: "2026-12-02", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Cómo ahorrar sin perder ATH Móvil en Puerto Rico",
    titleEn: "How to Save Without Losing ATH Móvil in Puerto Rico",
    desc: "Conserva la comodidad de ATH Móvil y compara dónde guardar tus ahorros: separación de gastos, intereses netos, transferencias y protección de depósitos.",
    descEn: "Keep the convenience of ATH Móvil while comparing where to save: separate spending, compare net interest, test transfers and check deposit protection.",
  },
  {
    cover: COVERS.creditchatgpt,
    to: "/blog/como-reparar-credito-usando-chatgpt-puerto-rico", toEn: "/en/blog/repair-credit-using-chatgpt-puerto-rico", date: "2026-12-01", minutes: 6, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "Cómo reparar tu crédito usando ChatGPT: qué sí hace la IA y qué errores evitar en Puerto Rico",
    titleEn: "How to Repair Your Credit Using ChatGPT: What AI Can Do and Mistakes to Avoid in Puerto Rico",
    desc: "ChatGPT te ayuda a entender tu informe y redactar cartas de disputa, pero no borra deudas: cómo usarlo sin compartir tus datos y qué verificar antes de enviar.",
    descEn: "ChatGPT helps you understand your report and draft dispute letters, but it erases nothing: how to use it without sharing your data and what to check before sending.",
  },
  {
    cover: COVERS.creditrepair,
    to: "/blog/reparar-credito-gratis-puerto-rico", toEn: "/en/blog/repair-credit-free-puerto-rico", date: "2026-12-01", minutes: 6, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "¿Puedes reparar tu crédito gratis en Puerto Rico o necesitas pagarle a una compañía?",
    titleEn: "Can You Repair Your Credit for Free in Puerto Rico, or Do You Need to Pay a Company?",
    desc: "Lo que una compañía de reparación de crédito hace legalmente, tú lo puedes hacer gratis: cómo pedir tus informes, disputar errores y detectar promesas que no se pueden cumplir.",
    descEn: "Whatever a credit repair company can legally do, you can do for free: how to get your reports, dispute errors and spot promises nobody can keep.",
  },
  {
    cover: COVERS.debtbuyer,
    to: "/blog/te-cobra-otra-compania-puerto-rico", toEn: "/en/blog/another-company-collecting-debt-puerto-rico", date: "2026-12-01", minutes: 6, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "Te cobra otra compañía en Puerto Rico: ¿pueden vender tu deuda y cómo verificas el cobro?",
    titleEn: "A Different Company Is Collecting in Puerto Rico: Can Your Debt Be Sold, and How Do You Verify It?",
    desc: "Sí, una deuda puede venderse o cederse. Eso no prueba que el cobro sea correcto: qué exige la ley federal, cómo se verifica una agencia en Puerto Rico y qué pedir antes de pagar.",
    descEn: "Yes, a debt can be sold or assigned. That does not prove the collection is valid: what federal law requires, how to check an agency in Puerto Rico and what to ask before paying.",
  },
  {
    cover: COVERS.stocksetf,
    to: "/blog/acciones-etf-o-cuenta-de-ahorro", toEn: "/en/blog/stocks-etfs-or-a-savings-account", date: "2026-11-30", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Acciones, ETF o cuenta de ahorro? Dónde poner el dinero que separas del cheque",
    titleEn: "Stocks, ETFs, or a Savings Account? Where to Put the Money You Set Aside from Your Paycheck",
    desc: "Qué compras realmente con una acción, qué trae un ETF y qué hace una cuenta de ahorro: diferencias de diversificación, protección e intereses, explicadas desde Puerto Rico.",
    descEn: "What a stock really buys you, what an ETF brings and what a savings account does: differences in diversification, protection and interest, explained from Puerto Rico.",
  },
  {
    cover: COVERS.depositinsurance,
    to: "/blog/app-seguro-depositos-puerto-rico", toEn: "/en/blog/app-deposit-insurance-puerto-rico", date: "2026-11-30", minutes: 6, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "¿Dinero fácil y seguro en una app? Cómo verificar si tu saldo tiene seguro de depósitos en Puerto Rico",
    titleEn: "Easy, Safe Money in an App? How to Check Whether Your Balance Has Deposit Insurance in Puerto Rico",
    desc: "Qué cubren FDIC y COSSEC, cómo comprobar la entidad y el producto, y por qué los dólares digitales no son depósitos asegurados.",
    descEn: "What FDIC and COSSEC cover, how to check the institution and product, and why digital dollars are not insured deposits.",
  },
  {
    cover: COVERS.startcost,
    to: "/blog/cuanto-cuesta-empezar-app-para-ganar-dinero", toEn: "/en/blog/cost-to-start-money-making-app", date: "2026-11-30", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Vas a probar una app para ganar dinero: cuánto cuesta empezar y qué revisar antes de depositar",
    titleEn: "Trying a Money-Making App: What It Costs to Start and What to Check Before Depositing",
    desc: "Cómo separar lo que depositas de lo que pagas en comisiones, cuánto tarda en volver tu dinero y qué riesgos no desaparecen con una app sencilla.",
    descEn: "How to separate what you deposit from what you pay in fees, how long your money takes to come back and which risks a simple app doesn't remove.",
  },
  {
    cover: COVERS.taskssavings,
    to: "/blog/app-dinero-facil-tareas-o-ahorros", toEn: "/en/blog/easy-money-app-tasks-or-savings", date: "2026-11-30", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Apps de «dinero fácil»: ¿cuáles pagan de verdad por tareas y cuáles son una trampa para tus ahorros?",
    titleEn: "“Easy Money” Apps: Which Ones Actually Pay for Tasks and Which Are Traps for Your Savings?",
    desc: "La verdad sobre las aplicaciones que prometen ingresos rápidos: cómo detectar las que te piden depositar, qué pagan las tareas reales y qué alternativas son más seguras.",
    descEn: "The truth behind apps promising quick income: how to spot the ones that ask you to deposit, what real tasks pay and which alternatives are safer.",
  },
  {
    cover: COVERS.pandocs,
    to: "/blog/documentos-para-solicitar-pan-puerto-rico", toEn: "/en/blog/documents-to-apply-for-pan-puerto-rico", date: "2026-11-30", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Vas a solicitar asistencia nutricional en Puerto Rico: qué documentos preparar antes de empezar",
    titleEn: "Applying for Nutrition Assistance in Puerto Rico: Which Documents to Prepare Before You Start",
    desc: "Cómo organizar por temas los documentos que pide la hoja oficial del PAN, qué hacer si te falta uno y qué preguntar sobre tus ahorros.",
    descEn: "How to organize by topic the documents the official PAN sheet asks for, what to do if one is missing and what to ask about your savings.",
  },
  {
    cover: COVERS.chatbudget,
    to: "/blog/chatgpt-separar-dinero-del-cheque-sin-compartir-datos", toEn: "/en/blog/chatgpt-set-aside-paycheck-without-sharing-account", date: "2026-11-30", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Cómo usar ChatGPT para separar algo de tu cheque sin compartir datos de tu cuenta",
    titleEn: "How to Use ChatGPT to Set Aside Part of Your Paycheck Without Sharing Account Details",
    desc: "Un ejercicio con cifras inventadas para armar tu presupuesto con ChatGPT, revisar la aritmética y cuidar tu privacidad, según la ayuda oficial de OpenAI.",
    descEn: "An exercise with made-up numbers to build your budget with ChatGPT, check the math and protect your privacy, per OpenAI's official help pages.",
  },
  {
    cover: COVERS.panonline,
    to: "/blog/solicitar-pan-en-linea-o-en-oficina", toEn: "/en/blog/apply-for-pan-online-or-in-person", date: "2026-11-30", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Vas a solicitar el PAN en Puerto Rico: ¿qué puedes hacer en línea y qué requiere ir a una oficina?",
    titleEn: "Applying for PAN in Puerto Rico: What Can You Do Online, and What Requires an Office Visit?",
    desc: "Qué permite hacer ADSEF Digital para el PAN, cuándo toca ir a la oficina local y cómo cuidar tus datos, según la hoja oficial de requisitos.",
    descEn: "What ADSEF Digital lets you do for PAN, when you need the local office and how to protect your data, per the official requirements sheet.",
  },
  {
    cover: COVERS.pan,
    to: "/blog/que-es-el-pan-y-snap-puerto-rico", toEn: "/en/blog/what-is-pan-vs-snap-puerto-rico", date: "2026-11-30", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Buscas asistencia nutricional en Puerto Rico: qué es el PAN y por qué no es lo mismo que SNAP",
    titleEn: "Looking for Nutrition Assistance in Puerto Rico: What PAN Is and Why It Is Not the Same as SNAP",
    desc: "Qué es el PAN, en qué se diferencia de SNAP, cómo se solicita en ADSEF Digital y qué documentos pide, según fuentes oficiales.",
    descEn: "What PAN is, how it differs from SNAP, how to apply through ADSEF Digital and which documents it asks for, per official sources.",
  },
  {
    cover: COVERS.loanscam,
    to: "/blog/senales-estafa-prestamo-puerto-rico", toEn: "/en/blog/loan-scam-warning-signs-puerto-rico", date: "2026-11-30", minutes: 6, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "Te piden dinero antes de darte el préstamo: cómo detectar señales de estafa en Puerto Rico",
    titleEn: "Asked to Pay Before Getting a Loan? How to Spot Scam Warning Signs in Puerto Rico",
    desc: "Por qué pagar para «liberar» un préstamo es una señal clásica de estafa, cómo verificar la licencia en OCIF y qué hacer si ya enviaste dinero.",
    descEn: "Why paying to \"release\" a loan is a classic scam sign, how to check a license with OCIF and what to do if you already sent money.",
  },
  {
    cover: COVERS.quickloan,
    to: "/blog/que-piden-para-un-prestamo-rapido-puerto-rico", toEn: "/en/blog/quick-loan-requirements-puerto-rico", date: "2026-11-30", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Necesitas cubrir un gasto en Puerto Rico: qué te piden para solicitar un préstamo rápido",
    titleEn: "Need to Cover an Expense in Puerto Rico? What You Need to Apply for a Quick Loan",
    desc: "Los documentos que suelen pedir, cómo ver ofertas sin afectar tu crédito y por qué aprobado no significa dinero disponible.",
    descEn: "The documents lenders usually ask for, how to see offers without hurting your credit and why approved doesn't mean money available.",
  },
  {
    cover: COVERS.appgone,
    to: "/blog/que-pasa-con-mi-dinero-si-boveda-desaparece", toEn: "/en/blog/what-happens-to-my-money-if-boveda-disappears", date: "2026-11-30", minutes: 5, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "Si Bóveda desaparece: cómo acceder a tus fondos",
    titleEn: "If Bóveda Closes: How to Access Your Funds",
    desc: "Descubre dónde quedan tus activos si Bóveda deja de funcionar, cómo guardar tu llave privada y cómo acceder a una posición sin usar la app.",
    descEn: "Learn where your assets remain if Bóveda stops working, how to save your private key and how to access a liquidity position without the app.",
  },
  {
    cover: COVERS.btcorusd,
    to: "/blog/ahorrar-en-bitcoin-o-dolares-digitales", toEn: "/en/blog/save-in-bitcoin-or-digital-dollars", date: "2026-11-30", minutes: 4, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Bitcoin vs. dólares digitales: cuál ahorrar",
    titleEn: "Bitcoin vs. Stablecoins: Which to Save In?",
    desc: "Compara Bitcoin y dólares digitales (USDC) por estabilidad, riesgos y metas, y cómo funciona repartir tu ahorro mitad y mitad.",
    descEn: "Compare Bitcoin and stablecoins such as USDC by stability, risks and goals, and see how a half-and-half savings split works.",
  },
  {
    cover: COVERS.btcmin,
    to: "/blog/cuanto-minimo-empezar-bitcoin", toEn: "/en/blog/minimum-to-start-bitcoin", date: "2026-11-30", minutes: 4, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Mínimo para invertir en Bitcoin: desde cuánto",
    titleEn: "How Much Bitcoin Should I Buy to Start?",
    desc: "No necesitas un bitcoin entero. Conoce el mínimo para empezar, las comisiones que debes revisar y qué pasa si el precio baja.",
    descEn: "You don't need a whole bitcoin. Learn the minimum to start, the fees to check and what happens if the price drops.",
  },
  {
    cover: COVERS.inflation,
    to: "/blog/cuanto-pierden-tus-ahorros-por-inflacion", toEn: "/en/blog/how-much-savings-lose-to-inflation", date: "2026-11-30", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Cuánto poder de compra pierden tus ahorros al año por la inflación? Ejemplos en pesos colombianos y dominicanos",
    titleEn: "How Much Buying Power Do Your Savings Lose Each Year to Inflation? Examples in Colombian and Dominican Pesos",
    desc: "Con la inflación oficial de Colombia y República Dominicana, calculamos cuánto pierde un ahorro sin intereses y cómo darle a cada peso su trabajo.",
    descEn: "Using official inflation in Colombia and the Dominican Republic, we calculate what interest-free savings lose and how to give each peso a job.",
  },
  {
    cover: COVERS.usdphone,
    to: "/blog/dolares-en-el-celular-sin-cuenta-en-estados-unidos", toEn: "/en/blog/dollars-on-your-phone-without-us-bank-account", date: "2026-11-30", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Dólares digitales sin cuenta bancaria en EE. UU.",
    titleEn: "Digital Dollars Without a US Bank Account",
    desc: "Conoce cómo tener dólares digitales como USDC sin cuenta bancaria en EE. UU., qué necesitas para empezar y cómo convertirlos de vuelta a tu moneda.",
    descEn: "Learn how to hold digital dollars such as USDC without a US bank account, what you need to start and how to convert back to your currency.",
  },
  {
    cover: COVERS.ath,
    to: "/blog/ath-movil-o-dolares-digitales", toEn: "/en/blog/ath-movil-or-digital-dollars", date: "2026-11-30", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "ATH Móvil vs. dólares digitales: qué hacer cuando llegas al límite de $500 y cuál te conviene",
    titleEn: "ATH Móvil vs. Digital Dollars: What to Do When You Hit the $500 Limit and Which One Fits You",
    desc: "Comparativa directa desde Puerto Rico: qué hacer cuando llegas al límite diario de $500 de ATH Móvil, cómo enviar dinero a familiares fuera de la isla y dónde gana cada opción.",
    descEn: "A direct comparison from Puerto Rico: what to do when you hit ATH Móvil's $500 daily limit, how to send money to family off the island and where each option wins.",
  },
  {
    cover: COVERS.rates,
    to: "/blog/mejores-intereses-ahorro-puerto-rico", toEn: "/en/blog/best-savings-interest-puerto-rico", date: "2026-11-30", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Qué banco o cooperativa paga mejores intereses por tus ahorros en Puerto Rico?",
    titleEn: "Which Bank or Cooperative Pays Better Interest on Your Savings in Puerto Rico?",
    desc: "Tasa promedio oficial, seguro de la FDIC y de COSSEC, cargos y certificados: cómo comparar dónde ahorrar en Puerto Rico sin dejarte llevar por un anuncio.",
    descEn: "Official average rate, FDIC and COSSEC insurance, fees and CDs: how to compare where to save in Puerto Rico without falling for an ad.",
  },
  {
    cover: COVERS.remit,
    to: "/blog/enviar-dinero-puerto-rico-republica-dominicana-colombia", toEn: "/en/blog/send-money-puerto-rico-dominican-republic-colombia", date: "2026-11-30", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Enviar dinero de Puerto Rico a República Dominicana o Colombia: comisiones reales y cómo no perder en el cambio",
    titleEn: "Sending Money from Puerto Rico to the Dominican Republic or Colombia: Real Fees and How Not to Lose on the Exchange Rate",
    desc: "Cargo por envío y margen en la tasa de cambio: cuánto se queda en el camino, qué derechos te da la ley y cómo comparar antes de mandar dinero a tu familia.",
    descEn: "Transfer fees and exchange-rate margins: how much gets lost, what rights the law gives you and how to compare before sending money to family.",
  },
  {
    cover: COVERS.available,
    to: "/blog/que-es-liquidez-dolares-cuenta-app", toEn: "/en/blog/what-is-liquidity-bank-account-app", date: "2026-11-30", minutes: 7, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Tienes dólares en la cuenta y en una app: qué es la liquidez y cuándo puedes usarlos",
    titleEn: "You Have Dollars in Your Bank Account and an App: What Liquidity Means and When You Can Use Them",
    desc: "Saldo visible, fondos disponibles y dinero recibido no son lo mismo. Cómo revisar depósitos, retiros y riesgos con fuentes oficiales de Estados Unidos.",
    descEn: "Visible balances, available funds and received money are not the same. Check deposits, withdrawals and risks using official U.S. sources.",
  },
  {
    cover: COVERS.dominicangoals,
    to: "/blog/ahorrar-pesos-o-dolares-republica-dominicana", toEn: "/en/blog/save-pesos-or-dollars-dominican-republic", date: "2026-11-30", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Gastas en pesos dominicanos y quieres ahorrar: ¿pesos o dólares para cada meta?",
    titleEn: "You Spend in Dominican Pesos and Want to Save: Pesos or Dollars for Each Goal?",
    desc: "Pesos para los gastos cercanos, dólares para metas que los requieren: cómo comparar cambio, disponibilidad y riesgos con fuentes oficiales dominicanas.",
    descEn: "Pesos for near-term expenses, dollars for goals that require them: compare exchange costs, access and risks using official Dominican sources.",
  },
  {
    cover: COVERS.dominicantravel,
    to: "/blog/ahorrar-viaje-republica-dominicana-dolares-euros", toEn: "/en/blog/travel-savings-dominican-republic-dollars-euros", date: "2026-11-30", minutes: 7, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Ahorras para un viaje desde República Dominicana: ¿dólares o euros?",
    titleEn: "Saving for a Trip from the Dominican Republic: Dollars or Euros?",
    desc: "Cómo separar el presupuesto por moneda, comparar el cambio y revisar bancos, pagos y dólares digitales antes de viajar, con fuentes oficiales dominicanas.",
    descEn: "How to split your budget by currency, compare exchange costs and check banks, payments and digital dollars before traveling, using official Dominican sources.",
  },
  {
    cover: COVERS.colombia,
    to: "/blog/ahorrar-en-dolares-desde-colombia", toEn: "/en/blog/saving-dollars-from-colombia", date: "2026-11-30", minutes: 7, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Cobras en pesos y quieres separar dólares: cómo empezar a ahorrar desde Colombia",
    titleEn: "You Earn Pesos and Want to Set Dollars Aside: How to Start Saving from Colombia",
    desc: "De los pesos del sueldo a los dólares digitales: qué revisar en cada tramo, qué dice la Superintendencia Financiera, cómo funcionan Fogafín y Fogacoop, y por qué una bóveda no es un depósito.",
    descEn: "From paycheck pesos to digital dollars: what to check on every leg, what the Superintendencia Financiera says, how Fogafín and Fogacoop work, and why a vault is not a deposit.",
  },
  {
    cover: COVERS.homebuy,
    to: "/blog/comprar-casa-puerto-rico", toEn: "/en/blog/home-buying-assistance-puerto-rico", date: "2026-11-29", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Quieres comprar casa en Puerto Rico: qué ayudas buscar y cómo cuidar el ahorro del pronto",
    titleEn: "Buying a Home in Puerto Rico: Which Assistance to Look For and How to Protect Your Down Payment",
    desc: "Pronto Pa' Tu Casa, Asistencia Directa al Comprador, Vivienda Joven y la asesoría del HUD: qué da cada programa, qué preguntar y cómo cuidar el dinero del cierre.",
    descEn: "Pronto Pa' Tu Casa, Homebuyer Direct Assistance, Vivienda Joven and HUD counseling: what each program provides, what to ask and how to protect closing money.",
  },
  {
    cover: COVERS.smallbiz,
    to: "/blog/ayudas-pequenos-negocios", toEn: "/en/blog/small-business-assistance-puerto-rico", date: "2026-11-29", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Tu negocio necesita un empujón: cómo buscar ayudas para pequeños negocios en Puerto Rico",
    titleEn: "Your Business Needs a Boost: How to Find Small Business Assistance in Puerto Rico",
    desc: "Incentivos del DDEC, asesoría gratuita del SBTDC y la SBA: qué es cada ayuda, qué preguntar antes de firmar y cómo separar el dinero.",
    descEn: "DDEC incentives, free SBTDC consulting and the SBA: what each kind of help is, what to ask before signing and how to separate the money.",
  },
  {
    cover: COVERS.benefits,
    to: "/blog/ahorrar-y-recibir-ayudas", toEn: "/en/blog/saving-while-receiving-benefits", date: "2026-11-29", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Ahorrar te quita las ayudas del gobierno? Lo que puedes tener en la cuenta sin perder beneficios",
    titleEn: "Does Saving Money Cost You Government Benefits? What You Can Keep Without Losing Them",
    desc: "Guía clara para Puerto Rico: qué programas como PAN, Medicaid o SSI cuentan tus ahorros, cuáles no ponen tope y cómo proteger tu dinero sin sorpresas.",
    descEn: "A clear guide: which programs like SNAP, Medicaid or SSI count your savings, which ones set no limit and how to protect your money without surprises.",
  },
  {
    cover: COVERS.debt,
    to: "/blog/ahorrar-o-pagar-deudas", toEn: "/en/blog/save-or-pay-off-debt", date: "2026-11-29", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Te sobran $100 y tienes saldo en la tarjeta: ¿ahorrar o pagar deudas?",
    titleEn: "You Have $100 Left and a Credit Card Balance: Save or Pay Off Debt?",
    desc: "La tarjeta es una gotera y el fondo de emergencia, un cubo. Cómo ordenar tus $100 entre ahorrar y pagar deudas sin volver a endeudarte.",
    descEn: "Your card is a leak and your emergency fund is a bucket. How to split your $100 between saving and paying off debt without falling back into it.",
  },
  {
    cover: COVERS.coop,
    to: "/blog/ahorrar-en-cooperativa", toEn: "/en/blog/how-saving-at-a-credit-union-works", date: "2026-11-29", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Cobraste y quieres separar algo: cómo funciona ahorrar en una cooperativa",
    titleEn: "You Got Paid and Want to Set Some Aside: How Saving at a Credit Union Works",
    desc: "Qué es una cooperativa, qué preguntar antes de abrir la cuenta y en qué se diferencia de guardar dólares digitales en tu propia billetera.",
    descEn: "What a credit union is, what to ask before opening an account and how it differs from keeping digital dollars in your own wallet.",
  },
  {
    cover: COVERS.trumpcheck,
    to: "/blog/trump-ofrece-5000-dolares", toEn: "/en/blog/is-trump-offering-5000-dollars", date: "2026-11-29", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Trump ofrece $5,000? Qué verificar antes de contar con ese dinero",
    titleEn: "Is Trump Offering $5,000? What to Check Before Counting on That Money",
    desc: "Una propuesta no es un depósito. Cómo saber si un pago del gobierno es real, qué revisar antes de hacer planes y cómo evitar estafas que piden dinero para «activarlo».",
    descEn: "A proposal isn't a deposit. How to tell whether a government payment is real, what to check before making plans and how to avoid scams that ask for money to “activate” it.",
  },
  {
    cover: COVERS.saveinvest,
    to: "/blog/ahorrar-vs-invertir", toEn: "/en/blog/saving-vs-investing", date: "2026-11-29", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Para una emergencia o para el futuro? Ahorrar vs. invertir sin enredos",
    titleEn: "For an Emergency or the Future? Saving vs. Investing Made Simple",
    desc: "Ahorrar es llenar la despensa; invertir es sembrar. Cómo darle una tarea a cada parte de tu dinero antes de pensar en cuánto puede crecer.",
    descEn: "Saving is stocking the pantry; investing is planting. How to give each part of your money a job before thinking about how much it can grow.",
  },
  {
    cover: COVERS.fixedterm,
    to: "/blog/dolares-o-plazo-fijo", toEn: "/en/blog/dollars-or-fixed-term-deposit", date: "2026-11-29", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Dólares o plazo fijo? Cómo decidir dónde guardar lo que te sobró del mes",
    titleEn: "Dollars or a Fixed-Term Deposit? How to Decide Where to Keep This Month's Leftover Money",
    desc: "Antes de comparar tasas, pregúntate cuándo vas a necesitar el dinero. Una guía sencilla para elegir entre dólares, plazo fijo y otras opciones.",
    descEn: "Before comparing rates, ask when you'll need the money. A simple guide to choosing between dollars, fixed-term deposits and other options.",
  },
  {
    cover: COVERS.smartkey,
    to: "/blog/autocustodia-llave-inteligente", toEn: "/en/blog/what-is-self-custody-crypto", date: "2026-11-29", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Qué es la autocustodia en cripto y riesgos",
    titleEn: "What is a self-custody crypto wallet?",
    desc: "Descubre qué significa la autocustodia cripto, quién controla tus fondos y cómo proteger tu llave sin frases complejas.",
    descEn: "Learn what a self-custody crypto wallet is, who controls your funds, and how to stay safe without complex seed phrases.",
  },
  {
    cover: COVERS.booth,
    to: "/blog/piscina-de-liquidez-explicada", toEn: "/en/blog/crypto-liquidity-pool-explained", date: "2026-11-29", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Qué es un pool de liquidez y cómo funciona",
    titleEn: "What is a crypto liquidity pool? Risks",
    desc: "Qué es un pool de liquidez, de dónde salen sus comisiones y qué riesgos tiene antes de depositar tus activos.",
    descEn: "Learn what a crypto liquidity pool is, where trading fees come from, and the real risks before you deposit.",
  },
  {
    cover: COVERS.thanksgiving,
    to: "/blog/mito-hacerse-millonario-cripto-leyes", toEn: "/en/blog/myth-getting-rich-overnight-crypto-laws", date: "2026-11-29", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "El mito de hacerse millonario de un día para otro: por qué ni las leyes pro-cripto cambian las reglas del dinero real",
    titleEn: "The myth of getting rich overnight: why even pro-crypto laws don't change the rules of real money",
    desc: "Una cena de Acción de Gracias, un nuevo empleo y una lección sobre criptomonedas: dinero digital, intereses y cómo ahorrar sin perseguir milagros ante el desempleo.",
    descEn: "A Thanksgiving dinner, a new job and a lesson about crypto: digital money, interest and how to save without chasing miracles when facing unemployment.",
  },
  {
    cover: COVERS.micro,
    to: "/blog/de-microprestamos-a-microahorro", toEn: "/en/blog/from-microloans-to-micro-savings", date: "2026-11-28", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "De micropréstamos a microahorro: deja de pagar intereses y empieza a cobrarlos",
    titleEn: "From microloans to micro-savings: stop paying interest and start earning it",
    desc: "Un cargo de $15 por $100 parece poco, pero equivale a casi 400% al año. Cómo usar la misma lógica del dinero chico a tu favor con la Bóveda Bitcoin, desde $20 y aportes de $0.50.",
    descEn: "A $15 fee per $100 looks small, but it's almost 400% a year. How to turn the same small-money logic in your favor with the Bitcoin Vault, from $20 and $0.50 deposits.",
  },
  {
    cover: COVERS.loan,
    to: "/blog/prestamo-rapido-no-lo-quemes-bitcoin", toEn: "/en/blog/quick-loan-dont-burn-it-bitcoin", date: "2026-11-28", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Préstamo rápido (Kiwi)? No lo quemes: separa en Bitcoin",
    titleEn: "Quick loan (Kiwi)? Don't burn it: set some aside in Bitcoin",
    desc: "Te aprobaron en minutos y ves historias de gente viviendo de intereses. Por qué apostarlo todo a monedas nuevas es peligroso, y la regla de apartar siempre tu reserva en Bitcoin con la Bóveda.",
    descEn: "You got approved in minutes and see stories of people living off interest. Why betting it all on new coins is dangerous, and the rule of always setting aside your Bitcoin reserve with the Vault.",
  },
  {
    cover: COVERS.jobs,
    to: "/blog/desempleo-ahorro-bitcoin-piloto-automatico", toEn: "/en/blog/job-uncertainty-saving-bitcoin-autopilot", date: "2026-11-28", minutes: 7, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Incertidumbre laboral y dinero quieto: cómo ahorrar en Bitcoin con piloto automático",
    titleEn: "Job uncertainty and idle cash: how to save in Bitcoin on autopilot",
    desc: "El desempleo amplio sube, el banco paga 0.39% y las nuevas reglas de EE. UU. acercan Bitcoin a los grandes. Cómo empezar con poco, sin trámites bancarios, y dejar que el Piloto Automático cuide tu bóveda.",
    descEn: "Broad unemployment is rising, banks pay 0.39% and new US rules bring Bitcoin closer to big institutions. How to start small, with no bank paperwork, and let Autopilot look after your vault.",
  },
  {
    cover: COVERS.porch,
    to: "/blog/camaras-privacidad-google-privy", toEn: "/en/blog/cameras-privacy-google-privy", date: "2026-11-28", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Cámaras en la puerta y dinero en vitrina: cómo Google y Privy cuidan tu privacidad",
    titleEn: "Cameras on your porch, cash in a storefront: how Google and Privy protect your privacy",
    desc: "Vigilamos la entrada de casa con video, pero el robo de identidad llega por internet. Cómo entrar sin contraseñas nuevas con Google y guardar tu billetera con Privy, sin que nadie más la abra.",
    descEn: "We watch our front door on video, but identity theft arrives online. How to sign in without new passwords using Google and keep your wallet with Privy, so nobody else can open it.",
  },
  {
    cover: COVERS.scam,
    to: "/blog/que-significa-scam-likely-estafas-defi", toEn: "/en/blog/what-is-scam-likely-calls-defi-security", date: "2026-11-28", minutes: 6, author: "sofia",
    category: "Seguridad", categoryEn: "Security",
    title: "¿Qué significa «Scam Likely»? De las llamadas al escudo DeFi",
    titleEn: "What Is “Scam Likely”? From Phone Scams to DeFi Security",
    desc: "Qué significa scam likely, cómo operan el vishing y el phishing bancario, y por qué la seguridad criptográfica de DeFi no se deja convencer por la ingeniería social.",
    descEn: "What scam likely means, how vishing and phishing work, and why cryptographic DeFi security can't be talked into anything by social engineering.",
  },
  {
    cover: COVERS.gta6,
    to: "/blog/que-es-gta6-coin", toEn: "/en/blog/what-is-gta6-coin", date: "2026-11-28", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "¿Qué es GTA6 Coin? Lo que nadie te explica antes de comprar",
    titleEn: "What is GTA6 Coin? What nobody explains before you buy",
    desc: "Una moneda comunitaria, sin empresa detrás y fuera de los grandes exchanges, con miles de dueños y subidas y bajadas fuertes. Qué es, sus riesgos y cómo cobrar comisiones con ella en vez de apostar al precio.",
    descEn: "A community coin with no company behind it and outside the big exchanges, with thousands of holders and sharp ups and downs. What it is, its risks and how to earn fees with it instead of betting on the price.",
  },
  {
    cover: COVERS.home,
    to: "/blog/sitios-secretos-dinero-dolares-digitales", toEn: "/en/blog/secret-sites-make-money-digital-dollars", date: "2026-11-28", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Sitios secretos para ganar dinero desde casa con dólares digitales",
    titleEn: "Secret sites to make money from home with digital dollars",
    desc: "Coinbase, Robinhood, Jupiter, Pump.fun y las bóvedas de liquidez: qué hace cada una, cuánto riesgo tienen y por qué buscar suerte no es lo mismo que cobrar como la casa.",
    descEn: "Coinbase, Robinhood, Jupiter, Pump.fun and liquidity vaults: what each one does, how risky they are and why chasing luck is not the same as earning like the house.",
  },
  {
    cover: COVERS.atm,
    to: "/blog/bitcoin-atms-forma-cara-riesgosa", toEn: "/en/blog/bitcoin-atms-expensive-risky", date: "2026-11-28", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Cajeros de Bitcoin: comisiones y estafas",
    titleEn: "Bitcoin ATM Fees and Scams: What to Check",
    desc: "Revisa las comisiones y el sobreprecio de los cajeros de Bitcoin con un ejemplo de $1,000. Aprende a detectar estafas antes de depositar efectivo.",
    descEn: "Check Bitcoin ATM fees and price markups with a $1,000 example. Learn how to spot scam calls and verify the amount before depositing cash.",
  },
  {
    cover: COVERS.swings,
    to: "/blog/deepfakes-nvidia-swings-masivos", toEn: "/en/blog/deepfakes-nvidia-massive-swings", date: "2026-11-27", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Deepfakes, Nvidia y swings masivos: cómo ganar con la volatilidad sin volverte loco",
    titleEn: "Deepfakes, Nvidia and massive swings: how to profit from volatility without losing your mind",
    desc: "Yahoo Finanzas cuenta cómo el regreso de Jensen Huang a Nvidia desató videos falsos con IA, y Google se llena de nervios. Por qué las noticias sacuden los precios y cómo vivir esos sacudones con calma.",
    descEn: "Yahoo Finance reports how Jensen Huang's return to Nvidia unleashed AI deepfakes, and Google fills with nerves. Why news shakes prices and how to live through those swings calmly.",
  },
  {
    cover: COVERS.keys,
    to: "/blog/hackeo-binance-llaves", toEn: "/en/blog/binance-hack-keys", date: "2026-11-27", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "El hackeo de $1,000M a Binance: por qué darle tus llaves a otro siempre es una trampa",
    titleEn: "The $1B Binance hack: why handing your keys to someone else is always a trap",
    desc: "EE. UU. busca recuperar más de mil millones de dólares robados a Binance y Google se llena de «¿mi dinero está seguro?». Cómo una billetera propia cuida tu seguridad y tu privacidad.",
    descEn: "The US seeks to recover over a billion dollars stolen from Binance and Google fills with “is my money safe?”. How your own wallet protects your security and privacy.",
  },
  {
    cover: COVERS.privacy,
    to: "/blog/privacidad-bitcoin-35-centavos", toEn: "/en/blog/bitcoin-privacy-35-cents", date: "2026-11-27", minutes: 5, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Tu dirección de casa por 35 centavos: la falla que expone el holdear a la antigua",
    titleEn: "Your home address for 35 cents: the flaw that exposes old-school holding",
    desc: "Yahoo Finanzas cuenta cómo un pago de centavos podría revelar la conexión de una billetera de Bitcoin, y Google se llena de dudas. Por qué guardar Bitcoin no debería exigirte ser técnico.",
    descEn: "Yahoo Finance reports how a payment of cents could reveal a Bitcoin wallet's connection, and Google fills with doubts. Why storing Bitcoin shouldn't require being a technician.",
  },
  {
    cover: COVERS.fear,
    to: "/blog/miedo-caida-bitcoin-holdear", toEn: "/en/blog/bitcoin-fear-and-holding", date: "2026-11-27", minutes: 6, author: "sofia",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Bitcoin cae, Google se llena de miedo: por qué holdear a la antigua es el verdadero problema",
    titleEn: "Bitcoin drops, Google fills with fear: why old-school holding is the real problem",
    desc: "Yahoo Finanzas habla del peor mes desde 2022 y Google se llena de «¿Bitcoin se va a cero?». Qué puede pasar si sube o baja, y por qué esperar con el dinero quieto desgasta tanto.",
    descEn: "Yahoo Finance calls it the worst month since 2022 and Google fills with “Is Bitcoin going to zero?”. What can happen if it rises or falls, and why waiting with idle money wears you down.",
  },
  {
    cover: COVERS.exchange,
    to: "/blog/meteora-historia-y-como-funciona", toEn: "/en/blog/meteora-history-and-how-it-works", date: "2026-11-26", minutes: 8, author: "research",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Meteora en Solana: cómo funciona su liquidez",
    titleEn: "Meteora Solana Liquidity Pools Explained",
    desc: "Qué es Meteora en Solana, cómo funciona DLMM y cómo los proveedores cobran comisiones. Conoce su historia, sus pools y su relación con Bóveda Market.",
    descEn: "Learn how Meteora on Solana works, how DLMM pools generate trading fees and where Bóveda Market fits. Explore its history, liquidity and risks.",
  },
  {
    cover: COVERS.pool,
    to: "/blog/liquidez-concentrada", toEn: "/en/blog/concentrated-liquidity", date: "2026-11-26", minutes: 7, author: "research",
    category: "Investigación y protocolos", categoryEn: "Research & protocols",
    title: "Qué es la liquidez concentrada en DeFi",
    titleEn: "What is concentrated liquidity in DeFi?",
    desc: "Cómo funciona la liquidez concentrada frente a los AMM tradicionales: eficiencia de capital, rangos y pérdida impermanente.",
    descEn: "How concentrated liquidity compares to traditional AMMs: capital efficiency, price ranges, and impermanent loss.",
  },
  {
    cover: COVERS.phone,
    to: "/blog/dolares-digitales-en-el-celular", toEn: "/en/blog/digital-dollars-on-your-phone", date: "2026-11-26", minutes: 4, author: "editorial",
    category: "Adopción y ahorro", categoryEn: "Adoption & savings",
    title: "Por qué cada vez más personas guardan dólares en el celular",
    titleEn: "Why more and more people keep dollars on their phone",
    desc: "Los dólares digitales ya superan a Bitcoin como la compra favorita en Latinoamérica. Te explicamos por qué, sin tecnicismos, y cómo ponerlos a trabajar.",
    descEn: "Digital dollars now outsell Bitcoin as Latin America's favorite purchase. We explain why, without jargon, and how to put them to work.",
  },
] as const;

type Post = (typeof POSTS)[number];
export type PostPath = Post["to"];
const byPath = (p: PostPath) => POSTS.find((x) => x.to === p) as Post;
export const blogIndexHref = (lang: Lang) => (lang === "en" ? "/en/blog" : "/blog") as "/en/blog" | "/blog";

export function blogIndexHead(lang: Lang) {
  const en = lang === "en";
  const title = en ? "Blog: crypto, digital dollars and adoption, explained simply | Bóveda Market" : "Blog: cripto, dólares digitales y adopción, explicados fácil | Bóveda Market";
  const d = en ? "Friendly, jargon-free articles about crypto trends, digital dollars and how people are using them to protect their savings." : "Artículos cercanos y sin tecnicismos sobre tendencias cripto, dólares digitales y cómo la gente los usa para cuidar sus ahorros.";
  return {
    meta: [
      { title }, { name: "description", content: d },
      { property: "og:title", content: title }, { property: "og:description", content: d },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
      { property: "og:url", content: `${SITE_URL}${en ? "/en/blog" : "/blog"}` },
      { property: "og:locale", content: en ? "en_US" : "es_ES" },
    ],
    links: langLinks(lang, "/blog", "/en/blog"),
  };
}

export function postHead(lang: Lang, path: PostPath, options?: { dateModified: string }) {
  const p = byPath(path); const en = lang === "en";
  const title = en ? p.titleEn : p.title; const d = en ? p.descEn : p.desc;
  const url = `${SITE_URL}${en ? p.toEn : p.to}`;
  const cover = p.cover;
  const coverMeta = cover ? [
    { property: "og:image", content: `${SITE_URL}${cover.url}` },
    { property: "og:image:width", content: String(cover.width ?? 1672) },
    { property: "og:image:height", content: String(cover.height ?? 941) },
    { property: "og:image:alt", content: en ? cover.altEn : cover.altEs },
    { name: "twitter:image", content: `${SITE_URL}${cover.url}` },
  ] : [];
  return {
    meta: [
      { title: `${title} | Bóveda Market` }, { name: "description", content: d },
      { property: "og:title", content: title }, { property: "og:description", content: d },
      { property: "og:type", content: "article" }, { property: "og:url", content: url },
      { property: "og:locale", content: en ? "en_US" : "es_ES" },
      { property: "article:published_time", content: p.date }, { name: "twitter:card", content: cover ? "summary_large_image" : "summary" },
      ...(options ? [{ property: "article:modified_time", content: options.dateModified }] : []),
      ...coverMeta,
    ],
    links: langLinks(lang, p.to, p.toEn),
    scripts: [{ type: "application/ld+json", children: JSON.stringify([
      { "@context": "https://schema.org", "@type": "BlogPosting", headline: title, description: d, inLanguage: lang, datePublished: p.date, ...(options ? { dateModified: options.dateModified, ...(cover ? { image: `${SITE_URL}${cover.url}` } : {}) } : {}), mainEntityOfPage: url, author: { "@type": "Organization", name: en ? AUTHORS[p.author].nameEn : AUTHORS[p.author].name }, publisher: { "@type": "Organization", name: "Bóveda Strategic Solutions", logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png` } } },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: en ? "Home" : "Inicio", item: `${SITE_URL}${en ? "/en" : "/"}` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}${en ? "/en/blog" : "/blog"}` },
        { "@type": "ListItem", position: 3, name: title, item: url },
      ] },
    ]) }],
  };
}

const fmt = (d: string, lang: Lang) => new Date(`${d}T12:00:00Z`).toLocaleDateString(lang === "en" ? "en-US" : "es-ES", { day: "numeric", month: "long", year: "numeric" });

export function BlogIndex() {
  const { lang } = useI18n(); const en = lang === "en";
  const [cat, setCat] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const cats = [...new Set(POSTS.map((p) => (en ? p.categoryEn : p.category)))];
  const categoryList = POSTS.filter((p) => !cat || (en ? p.categoryEn : p.category) === cat);
  const list = searchContent(categoryList, query, lang);
  const guideMatches = query.trim() ? searchContent(GUIDES, query, lang).slice(0, 3) : [];
  const leadCover = POSTS[0]?.cover;
  const pill = (on: boolean) => `shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${on ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground hover:border-primary"}`;
  return <main className="min-h-screen text-foreground">
    <section className="mx-auto max-w-5xl px-5 pb-8 pt-6">
      <SiteNavigation lang={lang} section="blog" search={{ kind: "blog", value: query, onChange: setQuery, onClear: () => setQuery(""), resultCount: list.length, resultsId: "blog-results" }} />
      <div className="mt-5 grid items-center gap-6 md:grid-cols-2">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-sofia-text"><Headset aria-hidden className="size-4" />{en ? "Sofía's column" : "La columna de Sofía"}</p>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight md:text-5xl">{en ? <>Make money decisions with <span className="text-sofia-text">more clarity</span></> : <>Toma decisiones con tu dinero con <span className="text-sofia-text">más claridad</span></>}</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground md:text-base">{en ? "Practical articles on savings, digital dollars, security and smart vaults, explained like a conversation between friends." : "Artículos prácticos sobre ahorro, dólares digitales, seguridad y bóvedas inteligentes, explicados como una conversación entre amigos."}</p>
        </div>
        {leadCover && <img src={leadCover.url} alt={en ? leadCover.altEn : leadCover.altEs} width={1672} height={941} decoding="async" className="aspect-[4/3] w-full rounded-3xl object-cover" />}
      </div>
    </section>
    <section className="bg-muted/50 py-6">
      <div className="mx-auto max-w-5xl px-5">
        <div role="group" aria-label={en ? "Categories" : "Categorías"} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          <button type="button" aria-pressed={!cat} onClick={() => setCat(null)} className={pill(!cat)}>{en ? "All" : "Todos"}</button>
          {cats.map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={pill(cat === c)}>{c}</button>)}
        </div>
        <ul id="blog-results" className={list.length ? "mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "hidden"}>{list.map((p) => { const c = p.cover; return <li key={p.to}>
          <Link to={en ? p.toEn : p.to} className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-2 transition hover:border-primary">
            {c ? <img src={c.url} alt={en ? c.altEn : c.altEs} width={1672} height={941} loading="lazy" decoding="async" className="aspect-[16/10] w-full rounded-2xl object-cover" /> : <div aria-hidden className="grid aspect-[16/10] w-full place-items-center rounded-2xl bg-sofia-surface"><Headset className="size-8 text-sofia-text" /></div>}
            <div className="flex flex-1 flex-col px-2 pb-2 pt-3">
              <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span>{p.minutes} {en ? "min read" : "min de lectura"}</span><span className="rounded-full bg-sofia-surface px-2 py-0.5 font-semibold text-sofia-text">{en ? p.categoryEn : p.category}</span></p>
              <h2 className="mt-2 font-display text-base font-bold leading-snug">{en ? p.titleEn : p.title}</h2>
              <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{en ? p.descEn : p.desc}</p>
              <p className="mt-auto pt-3 text-sm font-semibold text-sofia-text">{en ? "Read article →" : "Leer artículo →"}</p>
            </div>
          </Link></li>; })}</ul>
        {guideMatches.length > 0 && <aside aria-label={en ? "Related practical guides" : "Guías prácticas relacionadas"} className="mt-6 rounded-2xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold">{en ? "Looking for a practical guide?" : "¿Buscabas una guía práctica?"}</h2>
            <Link to={en ? "/en/guides" : "/guias"} className="inline-flex min-h-8 items-center text-xs font-semibold text-primary underline underline-offset-4">{en ? "See guides" : "Ver guías"}</Link>
          </div>
          <ul className="mt-2 divide-y divide-border">{guideMatches.map((guide) => <li key={guide.to}><Link to={en ? guide.toEn : guide.to} className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm font-medium leading-snug hover:text-primary">
            <span>{en ? guide.titleEn : guide.title}</span><ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          </Link></li>)}</ul>
        </aside>}
      </div>
    </section>
  </main>;
}

/** Text for the audio reader: live widgets and promos marked data-audio-skip are not article prose. */
function readableText(root: HTMLElement | null): string {
  if (!root) return "";
  if (!root.querySelector("[data-audio-skip]")) return root.innerText;
  return Array.from(root.children).filter((child) => !child.matches("[data-audio-skip]")).map((child) => (child as HTMLElement).innerText).join("\n");
}

export function PostLayout({ path, es, enBody }: { path: PostPath; es: ReactNode; enBody: ReactNode }) {
  const { lang } = useI18n(); const en = lang === "en"; const p = byPath(path);
  const article = useRef<HTMLElement>(null);
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-8 text-foreground">
    <SiteNavigation lang={lang} section="blog" onArticle />
    <nav aria-label={en ? "Breadcrumb" : "Migas de pan"} className="mt-6 flex items-center text-sm text-muted-foreground"><Link to={en ? "/en" : "/"} className="inline-flex min-h-11 items-center px-2 -ml-2 hover:text-primary">{en ? "Home" : "Inicio"}</Link><ChevronRight aria-hidden className="size-4 shrink-0" /><Link to={blogIndexHref(lang)} className="inline-flex min-h-11 items-center px-2 hover:text-primary">Blog</Link></nav>
    <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-primary">{en ? p.categoryEn : p.category}</p>
    <h1 className="mt-1 font-display text-3xl font-bold leading-tight">{en ? p.titleEn : p.title}</h1>
    <AuthorLine id={p.author} date={fmt(p.date, lang)} minutes={p.minutes} en={en} />
    <BlogAudio key={`${path}-${lang}`} en={en} getText={() => `${en ? p.titleEn : p.title}. ${readableText(article.current)} ${en ? "Educational content, not financial advice. Vaults can lose capital and there are no guaranteed earnings." : "Contenido educativo, no es asesoría financiera. Las bóvedas pueden perder capital y no hay ganancias garantizadas."}`} />
    <BlogHero cover={p.cover} en={en} />
    <article ref={article} className="mt-8 space-y-6 text-base leading-8 text-foreground/90 [&_h2]:mb-2 [&_h2]:mt-2 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_strong]:text-foreground [&_a:not(.bg-primary)]:text-primary [&_a:not(.bg-primary)]:underline">{en ? enBody : es}<EditorialLinks path={path} en={en} /></article>
    <RelatedPosts path={p.to} en={en} />
    <section className="mt-10 border-t border-border pt-6">
      <h2 className="font-display text-lg font-semibold">{en ? "Try it at your own pace" : "Pruébalo a tu ritmo"}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{en ? "Open your dollar wallet in a minute with Google and start small. Withdraw whenever you want." : "Abre tu billetera en dólares en un minuto con Google y empieza con poco. Retiras cuando quieras."}</p>
      <nav aria-label={en ? "Discover Bóveda Market" : "Conoce Bóveda Market"} className="mt-4 flex flex-wrap items-center gap-3">
        <Button asChild className="min-h-11"><Link to="/portfolio"><Headset aria-hidden />{en ? "Take a tour with Sofía" : "Tomar tour con Sofía"}</Link></Button>
        <Button asChild variant="outline" className="min-h-11"><Link to="/app">{en ? "Explore the app" : "Explorar la app"}<ChevronRight aria-hidden /></Link></Button>
        <Button asChild variant="link" className="min-h-11"><Link to={en ? "/en" : "/"}>{en ? "Back to home" : "Volver al inicio"}</Link></Button>
      </nav>
    </section>
    <p className="mt-8 text-xs text-muted-foreground">{en ? "Educational content, not financial advice. Vaults can lose capital and there are no guaranteed earnings." : "Contenido educativo, no es asesoría financiera. Las bóvedas pueden perder capital y no hay ganancias garantizadas."}</p>
  </main>;
}

/** Up to 3 other posts, same category first, so every article links onward (internal linking for SEO). */
export function relatedPosts(path: string, n = 3) {
  const self = POSTS.find((x) => x.to === path);
  const others = POSTS.filter((x) => x.to !== path);
  return [...others.filter((x) => x.category === self?.category), ...others.filter((x) => x.category !== self?.category)].slice(0, n);
}

function RelatedPosts({ path, en }: { path: string; en: boolean }) {
  const list = relatedPosts(path);
  if (!list.length) return null;
  return <nav aria-label={en ? "Keep reading" : "Sigue leyendo"} className="mt-10">
    <h2 className="font-display text-lg font-semibold">{en ? "Keep reading" : "Sigue leyendo"}</h2>
    <ul className="mt-2 divide-y divide-border">{list.map((x) => <li key={x.to}><Link to={en ? x.toEn : x.to} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
      <span className="min-w-0"><span className="block text-xs text-muted-foreground">{en ? x.categoryEn : x.category}</span><span className="block font-semibold leading-snug">{en ? x.titleEn : x.title}</span></span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
    </Link></li>)}</ul>
  </nav>;
}

function AuthorLine({ id, date, minutes, en }: { id: AuthorId; date: string; minutes: number; en: boolean }) {
  const a = AUTHORS[id];
  return <div className="mt-4 flex items-center gap-3">
    <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">{a.initials}</span>
    <div className="text-xs leading-5 text-muted-foreground"><p className="font-semibold text-foreground">{en ? a.nameEn : a.name} <span className="font-normal text-muted-foreground">· {en ? a.roleEn : a.role}</span></p><p>{date} · {en ? `${minutes} min read` : `${minutes} min de lectura`}</p></div>
  </div>;
}
