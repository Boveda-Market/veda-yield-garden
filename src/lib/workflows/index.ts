import { defineSchedule, every, registerWorkflows } from "@lovable.dev/workflows-sdk";
import { coinbaseIncidents } from "./coinbase-incidents";
import { paperAuto } from "./paper-auto";

// Each run watches for about four minutes, so the five-minute cadence keeps the test rounds covered almost continuously.
const paperAutoSchedule = defineSchedule({ id: "paper-auto-watch", workflow: paperAuto, cadence: every({ minutes: 5 }), timeZone: "UTC", input: {}, overlapPolicy: "skip" });

export default registerWorkflows({
  workflows: [coinbaseIncidents, paperAuto],
  // coinbase-incidents: retain the published version for open runs; health's existing monitor owns its recurring checks.
  triggers: [paperAutoSchedule],
});
