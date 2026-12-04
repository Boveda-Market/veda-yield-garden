import { defineMcp } from "@lovable.dev/mcp-js";
import listBlogPosts from "./tools/list-blog-posts";
import listVaults from "./tools/list-vaults";
import getVaultStats from "./tools/get-vault-stats";
import listVaultMarkets from "./tools/list-vault-markets";

// Public, read-only: only intentionally public content. Never add account, balance or Cloud data tools here.
export default defineMcp({
  name: "veda-yield-garden",
  title: "Veda Yield Garden",
  version: "0.2.0",
  instructions: "Public, read-only tools for Bóveda Market: browse educational blog articles, list savings vaults and read public market statistics. No account data is available.",
  tools: [listBlogPosts, listVaults, getVaultStats, listVaultMarkets],
});
