"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Calendar, MapPin, Heart, ArrowRight } from "lucide-react";
import { useApp } from "@/context/AppContext";

const SESSION_KEY = "sksm_braj_mahotsav_popup_seen";

export default function BrajMahotsavPopup() {
  const { lang, openDonateModal } = useApp();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem(SESSION_KEY);
      if (!seen) {
        const timer = setTimeout(() => setOpen(true), 450);
        return () => clearTimeout(timer);
      }
    } catch {
      const timer = setTimeout(() => setOpen(true), 450);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore storage errors
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-sm animate-in fade-in duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="braj-mahotsav-popup-title"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-gradient-to-br from-[#FFF9F0] via-[#FFF3E0] to-[#FDEBD0] border-2 border-[#D4A359] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Decorative Gold/Saffron Strip */}
        <div className="h-2 w-full bg-gradient-to-r from-[#B4531A] via-[#E86F1D] to-[#D4A359]" />

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close popup"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#2B201A] border border-[#E7D8C8] shadow-md flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
          {/* Left Creative Visual */}
          <div className="md:col-span-5 relative min-h-[220px] sm:min-h-[260px] md:min-h-full bg-[#2B170A] overflow-hidden">
            <Image
              src="/images/krishna.jpg"
              alt="Braj Mahotsav - Shri Krishnam Sharnam Mamah Foundation"
              fill
              sizes="(max-width: 768px) 100vw, 320px"
              className="object-cover object-center"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1F1208]/90 via-transparent to-[#1F1208]/30" />
            <div className="absolute bottom-3 left-3 right-3 text-center">
              <span className="inline-block px-3 py-1 rounded-full bg-[#E86F1D] text-white text-[10px] font-extrabold uppercase tracking-widest shadow">
                {lang === "hi" ? "कला • संस्कृति • भक्ति" : "Art • Culture • Devotion"}
              </span>
            </div>
          </div>

          {/* Right Event Content */}
          <div className="md:col-span-7 p-5 sm:p-7 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              {/* Highlight Pill */}
              <div className="pr-10">
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#E86F1D]/15 border border-[#E86F1D]/30 text-[#B4531A] text-[11px] font-extrabold uppercase tracking-wider">
                  <span>
                    {lang === "hi"
                      ? "हमारे सबसे बड़े आयोजन में पधारें — आगामी महाआयोजन"
                      : "Kindly Enter Our Largest Event — Upcoming Largest Event"}
                  </span>
                </div>
              </div>

              {/* Title */}
              <div>
                <h2
                  id="braj-mahotsav-popup-title"
                  className="font-editorial text-3xl sm:text-4xl font-extrabold text-[#2B201A] leading-tight"
                >
                  {lang === "hi" ? "ब्रज महोत्सव" : "ब्रज महोत्सव • Braj Mahotsav"}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[#B4531A] mt-1">
                  {lang === "hi"
                    ? "श्री कृष्ण शरणम् ममः फाउंडेशन द्वारा भव्य सांस्कृतिक एवं आध्यात्मिक महोत्सव"
                    : "Grand Cultural & Spiritual Celebration by SKSM Foundation"}
                </p>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-[#4A382B] leading-relaxed">
                {lang === "hi"
                  ? "ब्रज की पावन कला, रासलीला, भजन-कीर्तन, गौ-सेवा एवं श्री बांके बिहारी मंदिर निर्माण संकल्प के इस दिव्य महोत्सव में सहपरिवार पधारें।"
                  : "Join us with family for Braj’s sacred art, Rasleela, Bhajan-Kirtan, Gau-Seva & our Shri Banke Bihari Temple vision."}
              </p>

              {/* Quick Highlights */}
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] sm:text-xs font-semibold text-[#2B201A]">
                <div className="flex items-center gap-1.5 bg-white/80 rounded-xl px-2.5 py-2 border border-[#E7D8C8]">
                  <Calendar className="w-3.5 h-3.5 text-[#E86F1D] shrink-0" />
                  <span>{lang === "hi" ? "आगामी महाआयोजन" : "Upcoming Mega Event"}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/80 rounded-xl px-2.5 py-2 border border-[#E7D8C8]">
                  <MapPin className="w-3.5 h-3.5 text-[#E86F1D] shrink-0" />
                  <span>{lang === "hi" ? "नई दिल्ली / ब्रज" : "New Delhi / Braj"}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  openDonateModal("Braj Mahotsav Participation");
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#E86F1D] hover:bg-[#D25E12] text-white text-xs sm:text-sm font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                <Heart className="w-4 h-4 fill-current" />
                <span>{lang === "hi" ? "सहभागिता / सहयोग करें" : "Join / Support Event"}</span>
              </button>

              <Link
                href="/events"
                onClick={handleClose}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-white hover:bg-[#FAF3EA] text-[#2B201A] border border-[#D4A359] text-xs sm:text-sm font-bold uppercase tracking-wider transition-all"
              >
                <span>{lang === "hi" ? "विवरण देखें" : "Event Details"}</span>
                <ArrowRight className="w-4 h-4 text-[#E86F1D]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
