"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";

type FormData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

function validateForm(data: FormData): FormErrors {
  const errors: FormErrors = {};

  if (!data.firstName.trim()) {
    errors.firstName = "First name is required.";
  } else if (data.firstName.trim().length < 2) {
    errors.firstName = "First name must be at least 2 characters.";
  }

  if (!data.lastName.trim()) {
    errors.lastName = "Last name is required.";
  } else if (data.lastName.trim().length < 2) {
    errors.lastName = "Last name must be at least 2 characters.";
  }

  if (!data.email.trim()) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (data.phone.trim()) {
    const digits = data.phone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      errors.phone = "Enter a valid phone number.";
    }
  }

  if (!data.message.trim()) {
    errors.message = "Message is required.";
  } else if (data.message.trim().length < 10) {
    errors.message = "Message must be at least 10 characters.";
  }

  return errors;
}

export default function ContactForm() {
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    message: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState<string>("");

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const field = event.target.id as keyof FormData;
    const value = event.target.value;

    setFormData((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback("");

    const validationErrors = validateForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus("idle");
      return;
    }

    setErrors({});
    setStatus("loading");

    try {
      const response = await fetch("/api/contact/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          message: formData.message.trim(),
        }),
      });

      const result = await response.json();
      if (response.ok && result.success) {
        setStatus("success");
        setFeedback(
          "Your message has been sent. We will reply within one business day.",
        );
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          message: "",
        });
      } else {
        setStatus("error");
        setFeedback(
          result?.error ||
            "Unable to submit your message. Please try again later.",
        );
      }
    } catch {
      setStatus("error");
      setFeedback(
        "Unable to submit your message. Please check your network and try again.",
      );
    }
  };

  const getInputClass = (field: keyof FormData) =>
    `w-full rounded-md border bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink-muted transition-colors focus:outline-none md:px-4 md:py-3 md:text-base ${
      errors[field]
        ? "border-danger focus:border-danger"
        : "border-field focus:border-gold-ink"
    }`;

  const labelClass =
    "mb-2 block font-sans text-xs font-medium uppercase tracking-wider text-ink-muted";

  return (
    <div className="rounded-xl border border-line bg-surface p-5 shadow-card md:p-8 lg:p-10">
      <h2 className="mb-6 font-serif text-2xl text-ink md:mb-8 md:text-3xl">
        Send us a message
      </h2>
      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6">
          <div>
            <label htmlFor="firstName" className={labelClass}>
              First Name
            </label>
            <input
              type="text"
              id="firstName"
              value={formData.firstName}
              onChange={handleChange}
              aria-invalid={!!errors.firstName}
              aria-describedby={errors.firstName ? "firstName-error" : undefined}
              className={getInputClass("firstName")}
              placeholder="Jordan"
            />
            {errors.firstName && (
              <p id="firstName-error" className="mt-1.5 text-xs text-danger">
                {errors.firstName}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="lastName" className={labelClass}>
              Last Name
            </label>
            <input
              type="text"
              id="lastName"
              value={formData.lastName}
              onChange={handleChange}
              aria-invalid={!!errors.lastName}
              aria-describedby={errors.lastName ? "lastName-error" : undefined}
              className={getInputClass("lastName")}
              placeholder="James"
            />
            {errors.lastName && (
              <p id="lastName-error" className="mt-1.5 text-xs text-danger">
                {errors.lastName}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={formData.email}
            onChange={handleChange}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={getInputClass("email")}
            placeholder="jordan.james@example.com"
          />
          {errors.email && (
            <p id="email-error" className="mt-1.5 text-xs text-danger">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone <span className="normal-case text-ink-faint">(optional)</span>
          </label>
          <input
            type="tel"
            id="phone"
            value={formData.phone}
            onChange={handleChange}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            className={getInputClass("phone")}
            placeholder="+254 (769) 000-0000"
          />
          {errors.phone && (
            <p id="phone-error" className="mt-1.5 text-xs text-danger">
              {errors.phone}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="message" className={labelClass}>
            Message
          </label>
          <textarea
            id="message"
            rows={4}
            value={formData.message}
            onChange={handleChange}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "message-error" : undefined}
            className={`${getInputClass("message")} resize-none`}
            placeholder="How can we help you?"
          />
          {errors.message && (
            <p id="message-error" className="mt-1.5 text-xs text-danger">
              {errors.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="flex w-full items-center justify-center gap-2 md:h-10 rounded-md bg-gold px-4 py-3 font-sans text-sm font-medium capitalize tracking-wide text-ink transition-colors hover:bg-gold-light"
          disabled={status === "loading"}
        >
          <span>{status === "loading" ? "Sending…" : "Send Message"}</span>
          <Send size={14} />
        </Button>

        {feedback ? (
          <p
            className={`text-center text-sm font-medium ${
              status === "success" ? "text-success" : "text-danger"
            }`}
          >
            {feedback}
          </p>
        ) : null}
      </form>
    </div>
  );
}

