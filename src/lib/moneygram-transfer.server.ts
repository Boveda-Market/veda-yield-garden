import { Connection, PublicKey, SystemProgram, TransactionMessage, VersionedTransaction } from "@solana/web3.js";
import { AccountLayout, TOKEN_PROGRAM_ID, getAccount, getMint, getAssociatedTokenAddressSync, createAssociatedTokenAccountIdempotentInstruction, createTransferCheckedInstruction } from "@solana/spl-token";
import { computeLimit, smallTxBudgetIxs } from "@/lib/compute-budget";
import { SOL_RESERVE_LAMPORTS, FEE_USDC_ACCOUNT } from "@/lib/wallet-actions";

/**
 * One wallet-signed dollar transfer to MoneyGram's deposit account, plus the Bóveda Market fee in the same message.
 * On mainnet `to` is already MoneyGram's token account, so it is used as the destination and never treated as an owner;
 * only the test network may hand out an owner address, where its associated account is derived instead.
 */
export async function prepareMoneygramTransfer(connection: Connection, input: { owner: string; to: string; mint: string; amount: bigint; fee: bigint; sandbox: boolean }) {
  const owner = new PublicKey(input.owner), to = new PublicKey(input.to), mintKey = new PublicKey(input.mint);
  if (input.amount <= 0n || input.fee < 0n || (input.sandbox && input.fee > 0n) || to.equals(owner)) throw new Error("amount mismatch");
  const mint = await getMint(connection, mintKey, "confirmed", TOKEN_PROGRAM_ID);
  if (mint.decimals !== 6 || !mint.isInitialized) throw new Error("mint mismatch");
  const source = getAssociatedTokenAddressSync(mintKey, owner, false, TOKEN_PROGRAM_ID);
  const [sourceAccount, toInfo, nativeBefore, lifetime] = await Promise.all([
    getAccount(connection, source, "confirmed", TOKEN_PROGRAM_ID), connection.getAccountInfo(to, "confirmed"),
    connection.getBalance(owner, "confirmed"), connection.getLatestBlockhash("confirmed"),
  ]);
  if (sourceAccount.isFrozen || !sourceAccount.owner.equals(owner) || !sourceAccount.mint.equals(mintKey) || sourceAccount.amount < input.amount + input.fee) throw new Error("source mismatch");
  const setup = [];
  let target: PublicKey, targetOwner: PublicKey, targetBefore: bigint;
  if (toInfo && toInfo.owner.equals(TOKEN_PROGRAM_ID) && toInfo.data.length === AccountLayout.span) {
    const account = AccountLayout.decode(toInfo.data);
    if (!account.mint.equals(mintKey) || account.state !== 1) throw new Error("destination mismatch");
    target = to; targetOwner = account.owner; targetBefore = account.amount;
  } else if (input.sandbox && (!toInfo || toInfo.owner.equals(SystemProgram.programId))) {
    target = getAssociatedTokenAddressSync(mintKey, to, false, TOKEN_PROGRAM_ID); targetOwner = to;
    const existing = await connection.getAccountInfo(target, "confirmed");
    targetBefore = existing ? AccountLayout.decode(existing.data).amount : 0n;
    setup.push(createAssociatedTokenAccountIdempotentInstruction(owner, target, to, mintKey, TOKEN_PROGRAM_ID));
  } else throw new Error("destination mismatch");
  if (target.equals(source) || target.toBase58() === FEE_USDC_ACCOUNT) throw new Error("destination mismatch");
  const feeAccount = input.fee > 0n ? await getAccount(connection, new PublicKey(FEE_USDC_ACCOUNT), "confirmed", TOKEN_PROGRAM_ID) : null;
  if (feeAccount && (feeAccount.isFrozen || !feeAccount.mint.equals(mintKey))) throw new Error("fee mismatch");
  const instructions = [...setup, createTransferCheckedInstruction(source, mintKey, target, owner, input.amount, 6, [], TOKEN_PROGRAM_ID)];
  if (input.fee > 0n) instructions.push(createTransferCheckedInstruction(source, mintKey, new PublicKey(FEE_USDC_ACCOUNT), owner, input.fee, 6, [], TOKEN_PROGRAM_ID));
  const makeTx = (units: number) => new VersionedTransaction(new TransactionMessage({ payerKey: owner, recentBlockhash: lifetime.blockhash, instructions: [...smallTxBudgetIxs(units), ...instructions] }).compileToV0Message());
  const sizing = await connection.simulateTransaction(makeTx(100_000), { sigVerify: false, replaceRecentBlockhash: true });
  if (sizing.value.err) throw new Error("simulation failed");
  const transaction = makeTx(computeLimit(sizing.value.unitsConsumed));
  const simulation = await connection.simulateTransaction(transaction, { sigVerify: false, replaceRecentBlockhash: true, accounts: { encoding: "base64", addresses: [source.toBase58(), target.toBase58(), owner.toBase58(), ...(input.fee > 0n ? [FEE_USDC_ACCOUNT] : [])] } });
  if (simulation.value.err) throw new Error("simulation failed");
  const [afterSource, afterTarget, afterOwner, afterFee] = simulation.value.accounts ?? [];
  const sourceData = afterSource?.data[0], targetData = afterTarget?.data[0];
  if (!afterSource || !afterTarget || !afterOwner || !sourceData || !targetData || afterSource.owner !== TOKEN_PROGRAM_ID.toBase58() || afterTarget.owner !== TOKEN_PROGRAM_ID.toBase58()) throw new Error("missing readback");
  const read = (data: string) => AccountLayout.decode(Buffer.from(data, "base64"));
  const a = read(sourceData), b = read(targetData);
  if (!a.mint.equals(mintKey) || !b.mint.equals(mintKey) || !a.owner.equals(owner) || !b.owner.equals(targetOwner) || a.amount !== sourceAccount.amount - input.amount - input.fee || b.amount !== targetBefore + input.amount) throw new Error("balance mismatch");
  if (feeAccount) {
    const feeData = afterFee?.data[0];
    if (!afterFee || afterFee.owner !== TOKEN_PROGRAM_ID.toBase58() || !feeData || read(feeData).amount !== feeAccount.amount + input.fee) throw new Error("fee delta mismatch");
  }
  if (afterOwner.lamports > nativeBefore || (!input.sandbox && BigInt(afterOwner.lamports) < SOL_RESERVE_LAMPORTS)) throw new Error("reserve insufficient");
  const bytes = transaction.serialize();
  if (bytes.length > 1232) throw new Error("transaction too large");
  return bytes;
}
