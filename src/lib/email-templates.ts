export const resetPasswordTemplate = (url: string) => `
  <div style="background:#0F0F0F;color:#F0EDE6;font-family:sans-serif;padding:40px;max-width:500px;margin:0 auto;border-radius:8px;">
    <h1 style="font-size:24px;font-weight:300;margin-bottom:8px;">Reset your password</h1>
    <p style="color:#8A8680;font-size:14px;margin-bottom:32px;">
      We received a request to reset the password for your WaziRent account.
    </p>
    <a href="${url}"
       style="display:inline-block;background:#C9A84C;color:#0F0F0F;text-decoration:none;
              padding:14px 28px;border-radius:4px;font-weight:600;font-size:14px;">
      Reset Password
    </a>
    <p style="color:#5A5750;font-size:12px;margin-top:32px;">
      This link expires in 1 hour. If you didn't request this, you can safely ignore it.
    </p>
  </div>
`;

export const verifyEmailTemplate = (url: string) => `
  <div style="background:#0F0F0F;color:#F0EDE6;font-family:sans-serif;padding:40px;max-width:500px;margin:0 auto;border-radius:8px;">
    <h1 style="font-size:24px;font-weight:300;margin-bottom:8px;">Verify your email</h1>
    <p style="color:#8A8680;font-size:14px;margin-bottom:32px;">
      Welcome to WaziRent. Click below to verify your email and activate your account.
    </p>
    <a href="${url}"
       style="display:inline-block;background:#C9A84C;color:#0F0F0F;text-decoration:none;
              padding:14px 28px;border-radius:4px;font-weight:600;font-size:14px;">
      Verify Email
    </a>
    <p style="color:#5A5750;font-size:12px;margin-top:32px;">
      This link expires in 24 hours.
    </p>
  </div>
`;

export const welcomeEmailTemplate = (name: string) => `
  <div style="background:#0F0F0F;color:#F0EDE6;font-family:sans-serif;padding:40px;max-width:500px;margin:0 auto;border-radius:8px;">
    <h1 style="font-size:24px;font-weight:300;margin-bottom:8px;">Welcome to WaziRent, ${name}!</h1>
    <p style="color:#8A8680;font-size:14px;margin-bottom:32px;">
      We're excited to have you on board. Start exploring properties or list your own today.
    </p>
    <a href="${process.env.NEXT_PUBLIC_APP_URL}/properties"
       style="display:inline-block;background:#C9A84C;color:#0F0F0F;text-decoration:none;
              padding:14px 28px;border-radius:4px;font-weight:600;font-size:14px;">
      Browse Properties
    </a>
  </div>
`;

