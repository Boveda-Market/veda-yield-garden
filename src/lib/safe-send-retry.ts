/** Retry only temporary failures. Callers must keep already-signed bytes unchanged. */
export function temporarySendFailure(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if (/reject|cancel|insufficient|simulation failed|expired|blockhash|32002/i.test(error.message)) return false;
  return /timeout|timed out|fetch|network|connection|429|502|503|504|temporarily|socket/i.test(error.message);
}

/** Bounds a wallet or network promise with a timeout and optional user cancellation signal. */
export function withTimeout<T>(operation: Promise<T>, ms: number, timeoutMessage: string, timeoutName: string, signal?: AbortSignal): Promise<T> {
  if (signal?.aborted) return Promise.reject(Object.assign(new Error("Cancelaste la firma."), { name: "AbortError" }));
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => { cleanup(); reject(Object.assign(new Error(timeoutMessage), { name: timeoutName })); }, ms);
    const onAbort = () => { cleanup(); reject(Object.assign(new Error("Cancelaste la firma."), { name: "AbortError" })); };
    const cleanup = () => { clearTimeout(timer); signal?.removeEventListener("abort", onAbort); };
    signal?.addEventListener("abort", onAbort, { once: true });
    operation.then((value) => { cleanup(); resolve(value); }, (error) => { cleanup(); reject(error); });
  });
}

export async function retryTemporary<T>(operation: () => Promise<T>, pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try { return await operation(); }
    catch (error) {
      if (attempt >= 2 || !temporarySendFailure(error)) throw error;
      await pause(1000 * (attempt + 1));
    }
  }
}