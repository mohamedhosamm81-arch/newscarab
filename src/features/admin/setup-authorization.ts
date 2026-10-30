/** Compare fixed-length digests, never return or log the owner's setup key. */
export async function authorizeSetupKey(input: unknown, configured: string | undefined) {
  if (!configured || configured.length < 32 || typeof input !== "string" || input.length > 256)
    return false;
  const encoder = new TextEncoder();
  const [expected, supplied] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(configured)),
    crypto.subtle.digest("SHA-256", encoder.encode(input)),
  ]);
  const a = new Uint8Array(expected);
  const b = new Uint8Array(supplied);
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return difference === 0;
}
