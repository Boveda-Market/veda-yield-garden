import { Body, Container, Head, Heading, Html, Preview, Text, Hr } from "@react-email/components";
import type { TemplateEntry } from "./registry";

interface Props { name?: string; email?: string; company?: string; message?: string; siteUrl?: string; goal?: string }
const GOALS: Record<string, string> = { clients: "Atraer más clientes", redesign: "Rediseñar mi página", "new-site": "Crear una página nueva", search: "Aparecer en Google", other: "Otro" };
function ConsultationRequest({ name = "", email = "", company = "", message = "", siteUrl = "", goal = "" }: Props) {
  return <Html lang="es"><Head /><Preview>Nueva solicitud de consultoría en Bóveda Market</Preview>
    <Body style={{ backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif", color: "#16241e" }}>
      <Container style={{ maxWidth: "600px", padding: "32px 24px" }}>
        <Text style={{ color: "#316b4d", fontSize: "12px" }}>BÓVEDA STRATEGIC SOLUTIONS</Text>
        <Heading as="h1">Solicitud de consultoría</Heading>
        <Text><strong>Nombre:</strong> {name}</Text><Text><strong>Email:</strong> {email}</Text>
        <Text><strong>Negocio:</strong> {company || "No indicado"}</Text>
        <Text><strong>Página web:</strong> {siteUrl || "No indicada"}</Text><Text><strong>Objetivo:</strong> {GOALS[goal] ?? "No indicado"}</Text><Hr />
        <Text style={{ whiteSpace: "pre-wrap", lineHeight: "24px" }}>{message}</Text>
        <Hr /><Text style={{ fontSize: "12px" }}>La persona autorizó el uso de estos datos para responder a su solicitud. Puedes responder a este correo para contactarla.</Text>
      </Container>
    </Body></Html>;
}
export const template = {
  component: ConsultationRequest,
  subject: "Nueva solicitud de consultoría · Bóveda Market",
  displayName: "Solicitud de consultoría",
  to: "solutions@bovedamarket.app",
  previewData: { name: "Ejemplo", email: "example@example.com", company: "Negocio de ejemplo", message: "Quiero evaluar pagos digitales para mi negocio.", siteUrl: "negocio-ejemplo.com", goal: "clients" },
} satisfies TemplateEntry;
