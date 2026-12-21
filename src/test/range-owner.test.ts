import { describe, expect, it } from "vitest";
import { Keypair, PublicKey } from "@solana/web3.js";
import { positionsOwnedBy } from "@/lib/range-owner.server";

const DLMM = new PublicKey("LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo");
const account = (owner: PublicKey, program = DLMM) => {
  const data = new Uint8Array(120);
  data.set(owner.toBytes(), 40);
  return { owner: program, data };
};

describe("range alert times are limited to the caller's own positions", () => {
  const me = Keypair.generate().publicKey, other = Keypair.generate().publicKey;
  const id = () => Keypair.generate().publicKey.toBase58();
  const mine = id(), theirs = id(), fake = id(), missing = id();

  it("drops positions owned by another wallet, by another program, or not found", () => {
    const infos = [account(me), account(other), account(me, Keypair.generate().publicKey), null];
    expect(positionsOwnedBy(me.toBase58(), [mine, theirs, fake, missing], infos)).toEqual([mine]);
  });

  it("drops accounts too short to hold an owner", () => {
    expect(positionsOwnedBy(me.toBase58(), [mine], [{ owner: DLMM, data: new Uint8Array(40) }])).toEqual([]);
  });
});
