export const SESSION_COOKIE_NAME = "centflow_session";
export const SESSION_DURATION_SECONDS = 30 * 24 * 60 * 60;

type SessionPayload = {
  expiresAt: number;
};

function getSecretBytes(): Uint8Array<ArrayBuffer> {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error("SESSION_SECRET must contain at least 32 bytes.");
  }

  const encodedSecret = new TextEncoder().encode(secret);
  if (encodedSecret.byteLength < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 bytes.");
  }

  const secretBytes = new Uint8Array(encodedSecret.byteLength);
  secretBytes.set(encodedSecret);
  return secretBytes;
}

async function getHmacKey(usages: KeyUsage[]): Promise<CryptoKey> {
  return globalThis.crypto.subtle.importKey(
    "raw",
    getSecretBytes(),
    { name: "HMAC", hash: "SHA-256" },
    false,
    usages,
  );
}

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeBase64Url(value: string): Uint8Array<ArrayBuffer> | null {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) {
    return null;
  }

  try {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
  } catch (error) {
    if (error instanceof DOMException || error instanceof TypeError) {
      return null;
    }
    throw error;
  }
}

function isSessionPayload(value: unknown): value is SessionPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    "expiresAt" in value &&
    typeof value.expiresAt === "number" &&
    Number.isSafeInteger(value.expiresAt)
  );
}

export async function createSessionToken(): Promise<string> {
  const payload = encodeBase64Url(
    new TextEncoder().encode(
      JSON.stringify({
        expiresAt: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS,
      }),
    ),
  );
  const signature = await globalThis.crypto.subtle.sign(
    "HMAC",
    await getHmacKey(["sign"]),
    new TextEncoder().encode(payload),
  );

  return `${payload}.${encodeBase64Url(new Uint8Array(signature))}`;
}

export async function verifySessionToken(
  token: string | null | undefined,
): Promise<boolean> {
  if (!token || token.length > 512) {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return false;
  }

  const signature = decodeBase64Url(parts[1]);
  if (!signature) {
    return false;
  }

  const isSignatureValid = await globalThis.crypto.subtle.verify(
    "HMAC",
    await getHmacKey(["verify"]),
    signature,
    new TextEncoder().encode(parts[0]),
  );
  if (!isSignatureValid) {
    return false;
  }

  const payloadBytes = decodeBase64Url(parts[0]);
  if (!payloadBytes) {
    return false;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(new TextDecoder().decode(payloadBytes));
  } catch (error) {
    if (error instanceof SyntaxError) {
      return false;
    }
    throw error;
  }

  return (
    isSessionPayload(payload) &&
    payload.expiresAt > Math.floor(Date.now() / 1000)
  );
}
