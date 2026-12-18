import { timingSafeEqual } from "node:crypto";

// Google keeps the random key. Only a one-way fingerprint is stored on the site.
export async function authorizedNotifier(
  key: string | null,
  fingerprint?: string,
) {
  if (
    !key ||
    !/^[a-f0-9]{64}$/.test(key) ||
    !fingerprint ||
    !/^[a-f0-9]{64}$/.test(fingerprint)
  )
    return false;
  const actual = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(key),
  );
  return timingSafeEqual(
    new Uint8Array(actual),
    Buffer.from(fingerprint, "hex"),
  );
}
