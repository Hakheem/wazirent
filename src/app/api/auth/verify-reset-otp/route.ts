import { NextRequest, NextResponse } from "next/server";
import prisma  from "../../../../lib/prisma";
import crypto from "crypto";

const OTP_IDENTIFIER   = "password-reset-otp";
const TOKEN_IDENTIFIER = "password-reset-token";
const TOKEN_EXPIRY_MS  = 30 * 60 * 1000; // 30 minutes to complete the reset

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { email?: string; otp?: string };
    const email = body.email?.toLowerCase().trim();
    const otp   = body.otp?.trim();

    if (!email || !otp) {
      return NextResponse.json({ error: "Email and code are required." }, { status: 400 });
    }

    // Find OTP record
    const record = await prisma.verification.findFirst({
      where: { identifier: `${OTP_IDENTIFIER}:${email}` },
    });

    if (!record) {
      return NextResponse.json({ error: "Invalid or expired code." }, { status: 400 });
    }

    // Check expiry
    if (record.expiresAt < new Date()) {
      await prisma.verification.delete({ where: { id: record.id } });
      return NextResponse.json({ error: "Code has expired. Please request a new one." }, { status: 400 });
    }

    // Check value
    if (record.value !== otp) {
      return NextResponse.json({ error: "Incorrect code. Please try again." }, { status: 400 });
    }

    // OTP valid — delete it (single use)
    await prisma.verification.delete({ where: { id: record.id } });

    // Issue a short-lived reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Clear any previous token for this email
    await prisma.verification.deleteMany({
      where: { identifier: `${TOKEN_IDENTIFIER}:${email}` },
    });

    await prisma.verification.create({
      data: {
        identifier: `${TOKEN_IDENTIFIER}:${email}`,
        value:      resetToken,
        expiresAt:  new Date(Date.now() + TOKEN_EXPIRY_MS),
      },
    });

    return NextResponse.json({ ok: true, token: resetToken, email });

  } catch (err) {
    console.error("[verify-reset-otp]", err);
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}

