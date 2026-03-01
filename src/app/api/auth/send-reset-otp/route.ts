import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import prisma  from "../../../../lib/prisma";


const resend = new Resend(process.env.RESEND_API_KEY);

const OTP_EXPIRY_MS  = 15 * 60 * 1000; 
const OTP_IDENTIFIER = "password-reset-otp";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { email?: string };
    const email = body.email?.toLowerCase().trim();

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    // Look up user — but always return 200 so we don't leak whether email exists
    const user = await prisma.user.findUnique({
      where:  { email },
      select: { id: true, name: true },
    });

    if (!user) {
      return NextResponse.json({ ok: true });
    }

    // Generate 6-digit OTP
    const otp = String(Math.floor(100_000 + Math.random() * 900_000));

    // Delete any existing OTP for this email
    await prisma.verification.deleteMany({
      where: { identifier: `${OTP_IDENTIFIER}:${email}` },
    });

    // Store new OTP
    await prisma.verification.create({
      data: {
        identifier: `${OTP_IDENTIFIER}:${email}`,
        value:      otp,
        expiresAt:  new Date(Date.now() + OTP_EXPIRY_MS),
      },
    });

    // Send email
    await resend.emails.send({
      from:    process.env.RESEND_FROM_EMAIL ?? "noreply@wazirent.com",
      to:      email,
      subject: `${otp} — your WaziRent password reset code`,
      html: `
        <div style="background:#0F0F0F;color:#F0EDE6;font-family:sans-serif;padding:40px;max-width:480px;margin:0 auto;border-radius:8px;">
          <p style="font-family:Georgia,serif;font-size:20px;color:#C9A84C;margin:0 0 24px;">WaziRent</p>
          <h1 style="font-size:24px;font-weight:300;margin:0 0 8px;">Reset your password</h1>
          <p style="color:#8A8680;font-size:14px;margin:0 0 32px;">
            Hi ${user.name ?? "there"}, use the code below to reset your password. It expires in <strong style="color:#C9A84C;">15 minutes</strong>.
          </p>
          <div style="background:rgba(201,168,76,0.08);border:1px solid rgba(201,168,76,0.25);border-radius:6px;padding:28px;text-align:center;margin:0 0 24px;">
            <p style="font-family:Georgia,serif;font-size:48px;font-weight:600;color:#C9A84C;letter-spacing:0.35em;margin:0;">${otp}</p>
          </div>
          <p style="color:#5A5750;font-size:12px;margin:0;">
            Didn't request this? You can safely ignore this email.
          </p>
        </div>
      `,
    });

    return NextResponse.json({ ok: true });

  } catch (err) {
    console.error("[send-reset-otp]", err);
    return NextResponse.json({ error: "Failed to send code." }, { status: 500 });
  }
}

