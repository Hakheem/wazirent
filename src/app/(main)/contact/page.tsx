import { Metadata } from "next";
import { MapPin, Phone, Mail, Clock, Send } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import FAQ from "@/components/general/FAQ";
import { Button } from "@/components/ui/button";


export const metadata: Metadata = {
  title: "Contact Us | WaziRent — Get in Touch",
  description: "Reach out to WaziRent for expert real estate guidance, property inquiries, or personalized assistance. Our team is ready to help you find your perfect space.",
  openGraph: {
    title: "Contact WaziRent | Real Estate Experts",
    description: "Have questions about buying, selling, or renting? Contact our team for expert advice and personalized support.",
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
    description: "Reach out to our team for expert real estate guidance and support.",
    images: ["https://res.cloudinary.com/dqkcfnghl/image/upload/v1740892531/wazirent/contact-hero.jpg"],
  },
  alternates: {
    canonical: "https://wazirent.com/contact",
  },
};

const offices = [
  {
    city: "San Francisco",
    address: "3803 Marquette Street, CA 94105",
    phone: "+1 (415) 555-0123",
    email: "sf@wazirent.com",
    hours: "Mon-Fri: 9am - 6pm PST",
    image: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&q=90&w=600"
  },
  {
    city: "New York",
    address: "45 Park Avenue, NY 10016",
    phone: "+1 (212) 555-0456",
    email: "nyc@wazirent.com",
    hours: "Mon-Fri: 9am - 6pm EST",
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&q=90&w=600"
  },
  {
    city: "Dubai",
    address: "Level 14, The Gate, DIFC",
    phone: "+971 4 555 1234",
    email: "dubai@wazirent.com",
    hours: "Sun-Thu: 9am - 6pm GST",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=90&w=600"
  }
];

export default function ContactPage() {
  return (
    <main className="min-h-screen text-[#F0EDE6] font-sans">
      
      {/* Simple header */}
      <section className="pt-32 pb-16 padded">
        <div className="max-w-3xl">
          <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C] mb-6 block border-l-2 border-[#C9A84C] pl-4">
            Get in Touch
          </span>
          <h1 className="font-serif text-5xl md:text-6xl font-light tracking-tight mb-6">
            Let's start a{" "}
            <span className="text-[#C9A84C] italic">conversation</span>
          </h1>
          <p className="font-sans text-lg text-[#8A8680] max-w-2xl leading-relaxed">
            Reach out for expert real estate guidance, property inquiries, or 
            personalized assistance. Our team is ready to help you find your perfect space.
          </p>
        </div>
      </section>

      {/* Form Section with 12-col grid - locations left, form right */}
      <section className="relative bg-[#0A0A0A] py-12 md:py-20">
        {/* Top gradient transition */}
        <div className="absolute top-0 left-0 right-0 h-12 md:h-20 bg-gradient-to-b from-[#0F0F0F] to-transparent" />
        
        <div className="relative z-10 padded">
          {/* 12-col grid - locations span 4, form span 8 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            
            {/* Contact Info Cards - Left Side (spans 4 columns) */}
            <div className="lg:col-span-4 space-y-6">
              <h2 className="font-serif text-2xl md:text-3xl mb-6 md:mb-8">Connect with us</h2>
              
              <div className="space-y-4">
                {offices.map((office) => (
                  <div key={office.city} className="group p-5 md:p-6 border border-white/5 hover:border-[#C9A84C]/30 transition-all duration-300 bg-white/[0.02] rounded-md">
                    <h3 className="font-serif text-base md:text-lg text-[#C9A84C] mb-3">{office.city}</h3>
                    <div className="space-y-2 text-xs md:text-sm text-[#8A8680]">
                      <div className="flex items-start gap-3">
                        <MapPin size={14} className="text-[#C9A84C] mt-1 flex-shrink-0" />
                        <span className="break-words">{office.address}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone size={14} className="text-[#C9A84C] flex-shrink-0" />
                        <a href={`tel:${office.phone}`} className="hover:text-[#C9A84C] transition-colors break-words">
                          {office.phone}
                        </a>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail size={14} className="text-[#C9A84C] flex-shrink-0" />
                        <a href={`mailto:${office.email}`} className="hover:text-[#C9A84C] transition-colors break-words">
                          {office.email}
                        </a>
                      </div>
                      <div className="flex items-center gap-3">
                        <Clock size={14} className="text-[#C9A84C] flex-shrink-0" />
                        <span>{office.hours}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Form - Right Side (spans 8 columns) */}
            <div className="lg:col-span-8">
              <div className="bg-[#141414] border border-white/10 p-5 md:p-8 lg:p-10 rounded-md  shadow-xl">
                <h2 className="font-serif text-2xl md:text-3xl mb-6 md:mb-8">Send us a message</h2>
                
                <form className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                    <div>
                      <label htmlFor="firstName" className="block font-sans text-xs uppercase tracking-wider text-[#8A8680] mb-2">
                        First Name
                      </label>
                      <input
                        type="text"
                        id="firstName"
                        className="w-full bg-[#0F0F0F] border border-white/10 rounded-md px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-[#F0EDE6] focus:border-[#C9A84C] focus:outline-none transition-colors"
                        placeholder="Jordan"
                      />
                    </div>
                    <div>
                      <label htmlFor="lastName" className="block font-sans text-xs uppercase tracking-wider text-[#8A8680] mb-2">
                        Last Name
                      </label>
                      <input
                        type="text"
                        id="lastName"
                        className="w-full bg-[#0F0F0F] border border-white/10 rounded-md px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-[#F0EDE6] focus:border-[#C9A84C] focus:outline-none transition-colors"
                        placeholder="James"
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
                      className="w-full bg-[#0F0F0F] border border-white/10 rounded-md px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-[#F0EDE6] focus:border-[#C9A84C] focus:outline-none transition-colors"
                      placeholder="jordan.james@example.com"
                    />
                  </div>

                  <div>
                    <label htmlFor="phone" className="block font-sans text-xs uppercase tracking-wider text-[#8A8680] mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      id="phone"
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
                      className="w-full bg-[#0F0F0F] border border-white/10 rounded-md px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base text-[#F0EDE6] focus:border-[#C9A84C] focus:outline-none transition-colors resize-none"
                      placeholder="How can we help you?"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-[#C9A84C] text-[#0F0F0F] font-sans text-sm font-bold tracking-widest uppercase py-2 px-4 rounded-md hover:bg-[#E2C47A] transition-colors flex items-center justify-center gap-3 group"
                  >
                    <span>Send Message</span>
                    <Send size={14} className=" group-hover:translate-x-1 transition-transform" />
                  </Button>

                  <p className="text-[10px] text-[#5A5750] text-center mt-6">
                    By submitting, you agree to our{" "}
                    <Link href="/privacy" className="text-[#8A8680] hover:text-[#C9A84C] underline underline-offset-2">
                      Privacy Policy
                    </Link>
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section - Using shadcn accordion component */}
      <section className="py-16 md:py-28 padded border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10 md:mb-16">
            <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C]">
              Common Questions
            </span>
            <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl mt-4">
              Answers that{" "}
              <span className="text-[#C9A84C] italic">matter</span>
            </h2>
          </div>

          <FAQ />
        </div>
      </section>

      {/* Office Locations with Images */}
      <section className="py-16 md:py-28 padded border-t border-white/5 bg-[#0A0A0A]">
        <div className="text-center mb-10 md:mb-16">
          <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C]">
            Visit Us
          </span>
          <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl mt-4">
            Our global{" "}
            <span className="text-[#C9A84C] italic">presence</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
          {offices.map((office, idx) => (
            <div key={office.city} className="group cursor-pointer">
              <div className="aspect-[4/3] relative overflow-hidden rounded-md mb-3 md:mb-5">
                <Image
                  src={office.image}
                  alt={`WaziRent office in ${office.city}`}
                  fill
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-serif text-lg md:text-xl group-hover:text-[#C9A84C] transition-colors">
                    {office.city}
                  </h3>
                  <p className="font-sans text-xs md:text-sm text-[#8A8680] mt-1 break-words pr-2">{office.address}</p>
                </div>
                <MapPin size={16} className="md:size-18 text-[#C9A84C] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}



