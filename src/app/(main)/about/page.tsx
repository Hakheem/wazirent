"use client";

import React from "react";
import { motion, type Variants, type BezierDefinition } from "framer-motion";
import { 
  Shield, Target, Users, Landmark, ArrowRight, 
  Award, Compass, Eye, Sparkles, CheckCircle2,
  ChevronRight, Quote, Hexagon
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import MainCta from "@/components/general/MainCTA";
import { Button } from "@/components/ui/button";


const EASE_OUT: BezierDefinition = [0.22, 1, 0.36, 1];

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } },
};

const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 1.2, ease: EASE_OUT } },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.2 } },
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 1, ease: EASE_OUT } },
};

// Properties for featured collection
const properties = [
  {
    title: "Cedar Grove Residence",
    location: "Denver, CO",
    price: "$2.4M",
    beds: 4,
    baths: 3,
    sqft: 2850,
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=90&w=800"
  },
  {
    title: "Bayview Terrace",
    location: "Miami, FL",
    price: "$1.95M",
    beds: 3,
    baths: 2,
    sqft: 2100,
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&q=90&w=800"
  },
  {
    title: "Palm Crest Residences",
    location: "Dubai, UAE",
    price: "$3.2M",
    beds: 4,
    baths: 4,
    sqft: 3200,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=90&w=800"
  }
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#0F0F0F] text-[#F0EDE6] selection:bg-[#C9A84C] selection:text-[#0F0F0F] font-sans">
      
      {/* ── HERO SECTION – Editorial Spread ── */}
      <section className="relative min-h-[90vh] flex items-end pb-20 pt-40 padded border-b border-white/5 overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <Image 
            src="https://images.unsplash.com/photo-1600607687920-4e524cb35131?auto=format&fit=crop&q=90&w=2000"
            alt="Luxury architectural interior"
            fill
            className="object-cover opacity-40"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F0F] via-[#0F0F0F]/60 to-transparent" />
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-end">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE_OUT }}
          >
            <span className="inline-block font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C] mb-6 border-l-2 border-[#C9A84C] pl-4">
              Est. 2024 — WaziRent
            </span>
            <h1 className="font-serif text-[clamp(3rem,10vw,6rem)] leading-none font-light tracking-tight">
              We curate spaces
              <br />
              <span className="text-[#8A8680] italic">for intentional living.</span>
            </h1>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 1 }}
            className="space-y-6 lg:pl-12 lg:border-l border-white/10"
          >
            <p className="font-sans text-lg leading-relaxed text-[#E0DDD6]">
              WaziRent is a specialized property ecosystem built to bridge the gap between 
              exceptional architecture and the modern tenant. We believe a home isn't just a 
              listing; it's the foundation of your daily experience.
            </p>
            <div className="flex gap-6 pt-4">
              <div>
                <p className="font-serif text-3xl">450+</p>
                <p className="font-sans text-[10px] tracking-widest uppercase text-[#C9A84C]">Active Listings</p>
              </div>
              <div>
                <p className="font-serif text-3xl">98%</p>
                <p className="font-sans text-[10px] tracking-widest uppercase text-[#C9A84C]">Client Retention</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── PHILOSOPHY ── */}
      <section className="py-24 padded border-b border-white/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="space-y-10"
          >
            <motion.div variants={fadeInUp} className="space-y-6">
              <h2 className="font-serif text-4xl md:text-5xl leading-tight">
                A radical commitment to <br />
                <span className="text-[#C9A84C] italic">transparency.</span>
              </h2>
              <div className="w-20 h-px bg-[#C9A84C]/40" />
            </motion.div>
            
            <motion.div variants={fadeInUp} className="space-y-6 text-[#8A8680] leading-relaxed text-lg">
              <p>
                The real estate industry has long relied on information asymmetry. 
                At WaziRent, we've dismantled that. Every property on our platform 
                undergoes a rigorous <span className="text-[#F0EDE6] font-medium">40-point inspection</span> before it ever reaches your screen.
              </p>
              <p>
                From structural integrity and thermal efficiency to neighborhood noise 
                profiles, we provide the data points that others overlook. We don't just 
                show you the polished surfaces; we show you the soul of the building.
              </p>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <Link 
                href="/curation" 
                className="group inline-flex items-center gap-2 text-[#C9A84C] font-sans text-sm tracking-[0.2em] uppercase border-b border-transparent hover:border-[#C9A84C] pb-1 transition-all"
              >
                <span>Explore our curation</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>

            {/* Stats Grid */}
            <motion.div variants={fadeInUp} className="grid grid-cols-2 gap-8 pt-8">
              {[
                { label: "Asset Value", value: "$1.2B+" },
                { label: "Avg. Response", value: "24m" },
                { label: "Cities", value: "12" },
                { label: "Global Reach", value: "4" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-serif text-3xl text-[#F0EDE6]">{stat.value}</p>
                  <p className="font-sans text-[10px] tracking-widest uppercase text-[#8A8680]">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            variants={scaleIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="relative grid grid-cols-2 gap-4"
          >
            <div className="space-y-4">
              <div className="aspect-[3/4] bg-white/5 rounded-sm overflow-hidden">
                <Image 
                  src="https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&q=90&w=800"
                  alt="Modern architecture"
                  width={400}
                  height={533}
                  className="object-cover w-full h-full grayscale hover:grayscale-0 transition-all duration-700"
                />
              </div>
              <div className="aspect-video bg-white/5 rounded-sm overflow-hidden">
                <Image 
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=90&w=800"
                  alt="Interior detail"
                  width={400}
                  height={225}
                  className="object-cover w-full h-full grayscale hover:grayscale-0 transition-all duration-700"
                />
              </div>
            </div>
            <div className="pt-12">
              <div className="aspect-[4/5] bg-white/5 rounded-sm overflow-hidden">
                <Image 
                  src="https://images.unsplash.com/photo-1600607687920-4e524cb35131?auto=format&fit=crop&q=90&w=800"
                  alt="Luxury interior"
                  width={400}
                  height={500}
                  className="object-cover w-full h-full grayscale hover:grayscale-0 transition-all duration-700"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── CORE PILLARS – */}
      <section className="py-28 padded border-b border-white/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C]">Our Principles</span>
          <h2 className="font-serif text-3xl md:text-4xl uppercase mt-4">The WaziRent Standard</h2>
        </motion.div>

        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {[
            {
              icon: <Shield size={28} strokeWidth={1} />,
              title: "Verified Quality",
              desc: "Every listing is hand-vetted by our local agents to ensure it meets WaziRent's aesthetic and safety standards."
            },
            {
              icon: <Target size={28} strokeWidth={1} />,
              title: "Precise Matching",
              desc: "Our algorithm looks at lifestyle compatibility, commute patterns, and natural light preferences."
            },
            {
              icon: <Users size={28} strokeWidth={1} />,
              title: "Dedicated Support",
              desc: "Every member is assigned a personal concierge for the duration of their lease."
            },
            {
              icon: <Landmark size={28} strokeWidth={1} />,
              title: "Financial Integrity",
              desc: "Secure escrow payments and transparent fee structures. No hidden costs, ever."
            }
          ].map((pillar, idx) => (
            <motion.div 
              key={idx} 
              variants={fadeInUp} 
              className="group p-8 border border-white/5 hover:border-[#C9A84C]/30 transition-all duration-500 bg-white/[0.02] hover:bg-white/[0.03] rounded-md"
            >
              <div className="text-[#C9A84C] mb-6 transform group-hover:scale-104 transition-transform duration-300">
                {pillar.icon}
              </div>
              <h3 className="font-serif text-xl mb-3 group-hover:text-[#C9A84C] transition-colors">{pillar.title}</h3>
              <p className="font-sans text-sm text-[#8A8680] leading-relaxed">
                {pillar.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── FEATURED COLLECTIONS –  */}
      <section className="py-24 padded border-b border-white/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6"
        >
          <div>
            <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C]">Curated Selections</span>
            <h2 className="font-serif text-3xl md:text-4xl uppercase mt-4">Discover homes perfectly<br />matched to your lifestyle</h2>
          </div>
          <Button variant='outline' asChild>
          <Link href="/properties"  className="group flex items-center gap-2 px-3 text-sm  border-b border-white/10 pb-1 hover:border-[#C9A84C] transition-all">
            <span>View All</span>
            <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map((property, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.6 }}
              viewport={{ once: true }}
              className="group cursor-pointer"
            >
              <div className="aspect-[4/5] relative overflow-hidden mb-5 rounded-md">
                <Image 
                  src={property.image}
                  alt={property.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-serif text-xl group-hover:text-[#C9A84C] transition-colors">{property.title}</h3>
                  <p className="font-sans text-sm text-[#8A8680] mt-1">{property.location}</p>
                </div>
                <p className="font-serif text-lg">{property.price}</p>
              </div>
              <div className="flex gap-4 mt-3 text-xs text-[#8A8680] border-t border-white/5 pt-3">
                <span>{property.beds} beds</span>
                <span>{property.baths} baths</span>
                <span>{property.sqft} sqft</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FOUNDER'S NOTE – Elevated Editorial ── */}
      <section className="py-32 padded border-b border-white/5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
            viewport={{ once: true }}
            className="lg:col-span-5 relative"
          >
            <div className="aspect-square rounded-full h-[15rem] w-[15rem] overflow-hidden border-2 border-[#C9A84C]/20">
              <Image 
                src="/Profile Image.png"
                alt="Hector - Founder"
                fill
                className="object-cover object-center  rounded-full grayscale hover:grayscale-0 transition-all duration-500"
              />
            </div>
            <Quote size={40} className="absolute -bottom-4 -right-4 text-[#C9A84C]/20" />
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="lg:col-span-7 space-y-8"
          >
            <motion.div variants={fadeInUp} className="space-y-6">
              <span className="font-sans text-[11px] tracking-[0.3em] lg:mb-4 uppercase text-[#C9A84C]">Founder's Note</span>
              <blockquote className="font-serif text-2xl md:text-3xl italic text-[#E0DDD6] leading-relaxed">
                "The future of real estate isn't found in the volume of listings, 
                but in the quality of the life those listings facilitate. At WaziRent, 
                we aren't just selling four walls; we are curating the backdrop of your 
                most important memories."
              </blockquote>
            </motion.div>
            
            <motion.div variants={fadeInUp}>
              <p className="font-sans text-sm tracking-widest uppercase text-[#F0EDE6]">Hector</p>
              <p className="font-sans text-xs text-[#5A5750] mt-1">Founder & Lead Curator</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── VALUES – Realtor X Inspired Grid ── */}
      <section className="py-28 padded border-b border-white/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="font-sans text-[11px] tracking-[0.3em] uppercase text-[#C9A84C]">Our Ethos</span>
          <h2 className="font-serif text-3xl md:text-4xl uppercase mt-4">The values that drive everything we do</h2>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {[
            { label: "Excellence", icon: <Award size={20} /> },
            { label: "Quality", icon: <Sparkles size={20} /> },
            { label: "Achievement", icon: <Target size={20} /> },
            { label: "Transparency", icon: <Eye size={20} /> },
            { label: "Accessibility", icon: <Users size={20} /> }
          ].map((value, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="group p-6 text-center border border-white/5 hover:border-[#C9A84C]/30 transition-all duration-300 rounded-md"
            >
              <div className="w-12 h-12 mx-auto mb-4 rounded-full border border-[#C9A84C]/20 flex items-center justify-center text-[#C9A84C] group-hover:bg-[#C9A84C] group-hover:text-[#0F0F0F] transition-all duration-300">
                {value.icon}
              </div>
              <p className="font-serif text-lg">{value.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── OFFICES / CONTACT – Refined Footer CTA ── */}
      <section className="py-28 padded bg-[#0A0A0A]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h2 className="font-serif text-4xl md:text-5xl uppercase leading-tight">
              Ready to find your<br />next perspective?
            </h2>
            <p className="font-sans text-lg text-[#8A8680]">
              Visit one of our galleries or schedule a private consultation.
            </p>
            
            <div className="space-y-4 pt-4">
              {[
                { city: "San Francisco", address: "3803 Marquette Street, CA 94105" },
                { city: "New York", address: "45 Park Avenue, NY 10016" },
                { city: "Dubai", address: "Level 14, The Gate, DIFC" },
              ].map((office) => (
                <div key={office.city} className="flex gap-4 items-start group cursor-pointer border-b border-white/5 pb-4">
                  <Compass size={16} className="text-[#C9A84C] mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-serif text-lg group-hover:text-[#C9A84C] transition-colors">{office.city}</p>
                    <p className="font-sans text-xs text-[#5A5750]">{office.address}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-4"
          >
            <div className="aspect-square bg-white/5 overflow-hidden rounded-md">
              <Image 
                src="https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&q=90&w=600"
                alt="Office interior"
                width={300}
                height={300}
                className="object-cover w-full h-full grayscale hover:grayscale-0 transition-all duration-700"
              />
            </div>
            <div className="aspect-square bg-white/5 overflow-hidden mt-8 rounded-md">
              <Image 
                src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&q=90&w=600"
                alt="Office exterior"
                width={300}
                height={300}
                className="object-cover w-full h-full grayscale hover:grayscale-0 transition-all duration-700"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── MAIN CTA – Imported Component ── */}
      <MainCta />
      
    </main>
  );
}

