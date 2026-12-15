import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
} from "@/lib/session";

export const runtime = "nodejs";

function getSubmittedPin(body: unknown): string | null {
  if (typeof body !== "object" || body === null || !("pin" in body)) {
    return null;
  }

  const { pin } = body;
  return typeof pin === "string" && /^\d{1,64}$/.test(pin) ? pin : null;
}

function pinsMatch(submittedPin: string, configuredPin: string): boolean {
  const submittedDigest = createHash("sha256").update(submittedPin).digest();
  const configuredDigest = createHash("sha256").update(configuredPin).digest();
  return timingSafeEqual(submittedDigest, configuredDigest);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
    }
    throw error;
  }

  const submittedPin = getSubmittedPin(body);
  if (!submittedPin) {
    return NextResponse.json({ error: "Masukkan PIN yang valid." }, { status: 400 });
  }

  const configuredPin = process.env.PIN_LOGIN;
  if (!configuredPin || !/^\d{1,64}$/.test(configuredPin)) {
    return NextResponse.json(
      { error: "PIN_LOGIN belum dikonfigurasi dengan benar di server." },
      { status: 500 },
    );
  }

  if (!pinsMatch(submittedPin, configuredPin)) {
    return NextResponse.json({ error: "PIN tidak benar." }, { status: 401 });
  }

  const token = await createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });

  return response;
}
