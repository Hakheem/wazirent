import { Metadata } from "next";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import Image from "next/image";
import FAQ from "@/components/general/FAQ";
import ContactForm from "./ContactForm";
import Container from "@/components/layout/Container";

export const metadata: Metadata = {
  title: "Contact Us | WaziRent — Get in Touch",
  description:
    "Reach out to WaziRent for expert real estate guidance, property inquiries, or personalized assistance. Our team is ready to help you find your perfect space.",
  openGraph: {
    title: "Contact WaziRent | Real Estate Experts",
    description:
      "Have questions about buying, selling, or renting? Contact our team for expert advice and personalized support.",
    url: "https://wazirent.com/contact",
    siteName: "WaziRent",
    images: [
      {
        url: "https://res.cloudinary.com/dqkcfnghl/image/upload/v1740892531/wazirent/contact-hero.jpg",
        width: 1200,
        height: 630,
        alt: "WaziRent Contact - Modern architectural interior",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact WaziRent | Get in Touch",
    description:
      "Reach out to our team for expert real estate guidance and support.",
    images: [
      "https://res.cloudinary.com/dqkcfnghl/image/upload/v1740892531/wazirent/contact-hero.jpg",
    ],
  },
  alternates: {
    canonical: "https://wazirent.com/contact",
  },
};

const offices = [
  {
    city: "Nairobi, Kenya",
    address: "3803 Marquette Street, CA 94105",
    phone: "+254 (769) 403-162 ",
    email: "nrb@wazirent.com",
    hours: "Mon-Fri: 9am - 4pm EST",
    image:
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&q=90&w=600",
  },
  {
    city: "Mombasa, Kenya",
    address: "45 Park Avenue, MSM 10016",
    phone: "+254 (738) 358-757",
    email: "msm@wazirent.com",
    hours: "Mon-Fri: 9am - 4pm EST",
    image:
      "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&q=90&w=600",
  },
  {
    city: "Dubai",
    address: "Level 14, The Gate, DIFC",
    phone: "+971 4 555 1234",
    email: "dubai@wazirent.com",
    hours: "Sun-Thu: 9am - 6pm GST",
    image:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=90&w=600",
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-paper font-sans text-ink">
      <Container className="mx-auto">
        {/* Header */}
        <section className="pb-8 pt-24">
          <div className="max-w-3xl">
            <span className="mb-4 inline-flex items-center gap-3 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-ink">
              <span className="h-px w-8 bg-gold" />
              Get in Touch
            </span>
            <h1 className="mb-6 font-serif text-4xl font-light tracking-tight text-ink sm:text-5xl md:text-6xl">
              Let&apos;s start a{" "}
              <span className="italic text-gold-ink">conversation</span>
            </h1>
            <p className="max-w-2xl font-sans text-base leading-relaxed text-ink-muted sm:text-lg">
              Reach out for expert real estate guidance, property inquiries, or
              personalized assistance. Our team is ready to help you find your
              perfect space.
            </p>
          </div>
        </section>

        {/* Form Section */}
        <section className="py-12 ">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Contact Info Cards */}
            <div className="space-y-6 lg:col-span-4">

              <div className="space-y-4">
                {offices.map((office) => (
                  <div
                    key={office.city}
                    className="group rounded-2xl border border-line bg-surface p-5 shadow-card transition-all duration-300 hover:border-gold-line hover:shadow-lift md:p-6"
                  >
                    <h3 className="mb-3 font-serif text-lg font-medium text-gold-ink">
                      {office.city}
                    </h3>
                    <div className="space-y-2.5 text-xs text-ink-soft md:text-sm">
                      <div className="flex items-start gap-3">
                        <MapPin
                          size={15}
                          className="mt-0.5 shrink-0 text-gold-ink"
                        />
                        <span className="break-words">{office.address}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone size={15} className="shrink-0 text-gold-ink" />
                        <a
                          href={`tel:${office.phone}`}
                          className="break-words transition-colors hover:text-brand-ink"
                        >
                          {office.phone}
                        </a>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail size={15} className="shrink-0 text-gold-ink" />
                        <a
                          href={`mailto:${office.email}`}
                          className="break-words transition-colors hover:text-brand-ink"
                        >
                          {office.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-3 text-ink-muted">
                        <Clock size={15} className="shrink-0 text-gold-ink" />
                        <span>{office.hours}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-8">
                <ContactForm />
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="border-t border-line py-16 md:py-24">
          <div className="mx-auto max-w-4xl">
            <div className="mb-10 text-center md:mb-14">
          
              <h2 className="mt-3 font-serif text-3xl text-ink md:text-4xl lg:text-5xl">
                Answers that{" "}
                <span className="italic text-gold-ink">matter</span>
              </h2>
            </div>

            <FAQ />
          </div>
        </section>

        {/* Office Locations with Images */}

      </Container>
    </main>
  );
}
