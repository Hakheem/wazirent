import { NextRequest, NextResponse } from "next/server";
import prisma  from "../../../../lib/prisma";
import { Scrypt } from "oslo/password"; 

const TOKEN_IDENTIFIER = "password-reset-token";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { email?: string; token?: string; newPassword?: string };
    const email       = body.email?.toLowerCase().trim();
    const token       = body.token?.trim();
    const newPassword = body.newPassword;

    if (!email || !token || !newPassword) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }

    if (newPassword.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    // Find reset token
    const record = await prisma.verification.findFirst({
      where: { identifier: `${TOKEN_IDENTIFIER}:${email}` },
    });

    if (!record) {
      return NextResponse.json({ error: "Invalid or expired reset link." }, { status: 400 });
    }

    if (record.expiresAt < new Date()) {
      await prisma.verification.delete({ where: { id: record.id } });
      return NextResponse.json({ error: "Reset link has expired. Please start again." }, { status: 400 });
    }

    if (record.value !== token) {
      return NextResponse.json({ error: "Invalid reset token." }, { status: 400 });
    }

    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    // ── Hash using Scrypt (oslo/password) — same algorithm better-auth uses ──
    // bcryptjs produces "$2b$..." hashes which better-auth cannot verify.
    // oslo Scrypt produces the PHC string format better-auth expects.
    const scrypt = new Scrypt();
    const hashed = await scrypt.hash(newPassword);

    // Update password on the credential account
    await prisma.account.updateMany({
      where: {
        userId:     user.id,
        providerId: "credential",
      },
      data: { password: hashed },
    });

    // Invalidate all sessions for security
    await prisma.session.deleteMany({ where: { userId: user.id } });

    // Delete the used token
    await prisma.verification.delete({ where: { id: record.id } });

    return NextResponse.json({ ok: true });

  } catch (err) {
    console.error("[reset-password-otp]", err);
    return NextResponse.json({ error: "Password reset failed." }, { status: 500 });
  }
}

