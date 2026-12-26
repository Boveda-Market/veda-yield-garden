import { registerWorkflows } from "@lovable.dev/workflows-sdk";
import { coinbaseIncidents } from "./coinbase-incidents";

export default registerWorkflows({
  workflows: [coinbaseIncidents],
  // Retain the published version for open runs; health's existing monitor owns recurring checks.
  triggers: [],
});