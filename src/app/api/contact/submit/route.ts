import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();
  const accessKey = process.env.W3FORMS_ACCESS_KEY || "442a4441-51e6-4817-b08c-4b39ab1ac03e";
  if (!accessKey) { 
    return NextResponse.json(
      { success: false, error: "W3Forms access key is not configured." },
      { status: 500 },
    );
  }

  const { name, email, phone, message } = body;
  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return NextResponse.json(
      { success: false, error: "Name, email and message are required." },
      { status: 400 },
    );
  }

  const data = new URLSearchParams();
  data.append("access_key", accessKey);
  data.append("name", name.trim());
  data.append("email", email.trim());
  data.append("phone", phone?.trim() ?? "");
  data.append("message", message.trim());
  data.append("subject", "WaziRent contact form submission");
  data.append(
    "redirect",
    `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/contact?success=true`,
  );

  const response = await fetch("https://w3forms.com/submit", {
    method: "POST",
    body: data,
  });

  let result: any = null;
  try {
    result = await response.json();
  } catch (error) {
    result = { success: false, message: await response.text() };
  }

  if (!response.ok || result?.success === false) {
    return NextResponse.json(
      {
        success: false,
        error: result?.message || "W3Forms submission failed.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    success: true,
    message: result?.message || "Your message has been sent.",
  });
}
