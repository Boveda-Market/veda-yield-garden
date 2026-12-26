import { defineSchedule, every, registerWorkflows } from "@lovable.dev/workflows-sdk";
import { coinbaseIncidents } from "./coinbase-incidents";

export default registerWorkflows({
  workflows: [coinbaseIncidents],
  triggers: [defineSchedule({ id: "coinbase-incidents", workflow: coinbaseIncidents, cadence: every({ minutes: 5 }), timeZone: "UTC", input: {}, overlapPolicy: "skip" })],
});