"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Star, Phone, Mail } from "lucide-react";
import Link from "next/link";

// Sample agents data
const agents = [
  {
    id: 1,
    name: "Sarah Johnson",
    title: "Senior Property Agent", 
    location: "San Francisco, CA",
    rating: 4.9,
    reviews: 127,
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=90&w=400",
    specialties: ["Luxury Homes", "Waterfront Properties"],
    phone: "+1 (415) 555-0123",
    email: "sarah.johnson@wazirent.com"
  },
  {
    id: 2,
    name: "Michael Chen",
    title: "Commercial Real Estate Specialist",
    location: "New York, NY",
    rating: 4.8,
    reviews: 98,
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=90&w=400",
    specialties: ["Commercial", "Investment Properties"],
    phone: "+1 (212) 555-0456",
    email: "michael.chen@wazirent.com"
  },
  {
    id: 3,
    name: "Elena Rodriguez",
    title: "Luxury Property Consultant",
    location: "Miami, FL",
    rating: 5.0,
    reviews: 156,
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=90&w=400",
    specialties: ["Waterfront", "International Buyers"],
    phone: "+1 (305) 555-0789",
    email: "elena.rodriguez@wazirent.com"
  },
  {
    id: 4,
    name: "David Okafor",
    title: "Residential Sales Expert",
    location: "Dubai, UAE",
    rating: 4.9,
    reviews: 112,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=90&w=400",
    specialties: ["Luxury Apartments", "First-time Buyers"],
    phone: "+971 4 555 1234",
    email: "david.okafor@wazirent.com"
  }
];

export default function AgentsPage() {
  return (
    <main className="min-h-screen bg-[#0F0F0F] text-[#F0EDE6] pt-28 pb-20 padded">
      {/* Header */}
      <div className="mb-16">
        <motion.span 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-block font-sans text-[12px] tracking-[0.3em] uppercase text-[#C9A84C] mb-6"
        >
          Our Team
        </motion.span>
        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="font-serif text-5xl md:text-6xl font-light tracking-tight mb-6"
        >
          Meet our <span className="text-[#C9A84C] italic">agents</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="font-sans text-lg text-[#8A8680] max-w-2xl"
        >
          Expert guidance from local market specialists dedicated to finding your perfect property.
        </motion.p>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {agents.map((agent, idx) => (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="group bg-white/[0.02] border border-white/5 hover:border-[#C9A84C]/30 transition-all duration-500 rounded-md overflow-hidden"
          >
            <div className="aspect-square relative overflow-hidden">
              <Avatar className="w-full h-full rounded-none">
                <AvatarImage src={agent.image} alt={agent.name} className="object-cover group-hover:scale-105 transition-transform duration-700" />
                <AvatarFallback className="bg-[#1A1208] text-[#C9A84C] text-2xl rounded-none">
                  {agent.name.split(" ").map(n => n[0]).join("")}
                </AvatarFallback>
              </Avatar>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <h3 className="font-serif text-xl group-hover:text-[#C9A84C] transition-colors">{agent.name}</h3>
                <p className="font-sans text-sm text-[#C9A84C] mt-1">{agent.title}</p>
              </div>

              <div className="flex items-center gap-2 text-sm text-[#8A8680]">
                <MapPin size={14} />
                <span>{agent.location}</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star size={14} className="fill-[#C9A84C] text-[#C9A84C]" />
                  <span className="font-sans text-sm font-medium">{agent.rating}</span>
                </div>
                <span className="text-[#5A5750] text-sm">({agent.reviews} reviews)</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {agent.specialties.map((specialty) => (
                  <span key={specialty} className="text-[10px] uppercase tracking-wider px-2 py-1 border border-white/10 rounded-full text-[#8A8680]">
                    {specialty}
                  </span>
                ))}
              </div>

              <div className="pt-4 space-y-2 border-t border-white/5">
                <a href={`tel:${agent.phone}`} className="flex items-center gap-2 text-sm text-[#8A8680] hover:text-[#C9A84C] transition-colors">
                  <Phone size={14} />
                  <span>{agent.phone}</span>
                </a>
                <a href={`mailto:${agent.email}`} className="flex items-center gap-2 text-sm text-[#8A8680] hover:text-[#C9A84C] transition-colors">
                  <Mail size={14} />
                  <span className="truncate">{agent.email}</span>
                </a>
              </div>

              <Button 
                asChild
                variant="outline"
                className="w-full mt-2 border-white/10 hover:border-[#C9A84C] hover:text-[#C9A84C] hover:bg-transparent"
              >
                <Link href={`/agents/${agent.id}`}>View Profile</Link>
              </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </main>
  );
}

