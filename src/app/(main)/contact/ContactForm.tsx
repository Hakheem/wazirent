"use client";

import { useState, ChangeEvent, FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ContactForm() {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        message: "",
    });
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [feedback, setFeedback] = useState<string>("");

    const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [event.target.id]: event.target.value });
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setStatus("loading");
        setFeedback("");

        try {
            const response = await fetch("/api/contact/submit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: `${formData.firstName} ${formData.lastName}`.trim(),
                    email: formData.email,
                    phone: formData.phone,
                    message: formData.message,
                }),
            });

            const result = await response.json();
            if (response.ok && result.success) {
                setStatus("success");
                setFeedback("Your message has been sent. We will reply within one business day.");
                setFormData({ firstName: "", lastName: "", email: "", phone: "", message: "" });
            } else {
                setStatus("error");
                setFeedback(result?.error || "Unable to submit your message. Please try again later.");
            }
        } catch (error) {
            setStatus("error");
            setFeedback("Unable to submit your message. Please check your network and try again.");
        }
    };

    return (
        <div className="bg-[#141414] border border-white/10 p-5 md:p-8 lg:p-10 rounded-md shadow-xl">
            <h2 className="font-serif text-2xl md:text-3xl mb-6 md:mb-8 text-white">Send us a message</h2>
            <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                    <div>
                        <label htmlFor="firstName" className="block font-sans text-xs uppercase tracking-wider text-[#8A8680] mb-2">
                            First Name
                        </label>
                        <input
                            type="text"
                            id="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            className="w-full bg-[#0F0F0F] border border-white/10 rounded-md px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-[#F0EDE6] focus:border-[#C9A84C] focus:outline-none transition-colors"
                            placeholder="Jordan"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="lastName" className="block font-sans text-xs uppercase tracking-wider text-[#8A8680] mb-2">
                            Last Name
                        </label>
                        <input
                            type="text"
                            id="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            className="w-full bg-[#0F0F0F] border border-white/10 rounded-md px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-[#F0EDE6] focus:border-[#C9A84C] focus:outline-none transition-colors"
                            placeholder="James"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="email" className="block font-sans text-xs uppercase tracking-wider text-[#8A8680] mb-2">
                        Email Address
                    </label>
                    <input
                        type="email"
                        id="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full bg-[#0F0F0F] border border-white/10 rounded-md px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-[#F0EDE6] focus:border-[#C9A84C] focus:outline-none transition-colors"
                        placeholder="jordan.james@example.com"
                        required
                    />
                </div>

                <div>
                    <label htmlFor="phone" className="block font-sans text-xs uppercase tracking-wider text-[#8A8680] mb-2">
                        Phone
                    </label>
                    <input
                        type="tel"
                        id="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full bg-[#0F0F0F] border border-white/10 rounded-md px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-[#F0EDE6] focus:border-[#C9A84C] focus:outline-none transition-colors"
                        placeholder="+254 (769) 000-0000"
                    />
                </div>

                <div>
                    <label htmlFor="message" className="block font-sans text-xs uppercase tracking-wider text-[#8A8680] mb-2">
                        Message
                    </label>
                    <textarea
                        id="message"
                        rows={4}
                        value={formData.message}
                        onChange={handleChange}
                        className="w-full bg-[#0F0F0F] border border-white/10 rounded-md px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-[#F0EDE6] focus:border-[#C9A84C] focus:outline-none transition-colors resize-none"
                        placeholder="How can we help you?"
                        required
                    />
                </div>

                <Button
                    type="submit"
                    className="w-full bg-[#C9A84C] text-[#0F0F0F] font-sans text-sm font-bold tracking-widest uppercase py-2 px-4 rounded-md hover:bg-[#E2C47A] transition-colors flex items-center justify-center gap-3"
                    disabled={status === "loading"}
                >
                    <span>{status === "loading" ? "Sending…" : "Send Message"}</span>
                    <Send size={14} />
                </Button>

                {feedback ? (
                    <p className={`text-sm ${status === "success" ? "text-emerald-400" : "text-rose-400"} text-center`}>
                        {feedback}
                    </p>
                ) : null}

                <p className="text-[10px] text-[#5A5750] text-center mt-6">
                    All submissions are handled securely. Add your W3Forms access key to your environment variable <code className="text-[#C9A84C]">W3FORMS_ACCESS_KEY</code>.
                </p>
            </form>
        </div>
    );
}
