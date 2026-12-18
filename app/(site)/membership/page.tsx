"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Shield, Heart, Users, BookOpen, Check, ShieldCheck, ArrowRight, HandHeart, Award, CheckCircle2, Scroll, Copy, CheckCheck, QrCode, Download } from "lucide-react";
import PrintableMembershipForm from "@/components/PrintableMembershipForm";
import { useApp } from "@/context/AppContext";
import MemberCarousel from "@/components/MemberCarousel";
import { MEMBERSHIP_PLANS, findPlan, formatINR } from "@/lib/donation-config";
import {
  TextReveal,
  ParagraphReveal,
  SectionReveal,
  StaggerContainer,
  StaggerItem,
  ParallaxSection,
  ParallaxImage,
} from "@/components/animation";
import HeadingDivider from "@/components/HeadingDivider";
import {
  sanitizeEmail,
  sanitizeMobile,
  sanitizeName,
  validateEmail,
  validateMobile,
  validateName,
} from "@/lib/validation/donation";

export default function MembershipPage() {
  const { lang, openDonateModal } = useApp();
  const [planId, setPlanId] = useState<string>(MEMBERSHIP_PLANS[0].id);
  const [formData, setFormData] = useState({
    fullName: "",
    spouseName: "",
    email: "",
    phone: "",
    telephone: "",
    dob: "",
    marriageDate: "",
    state: "Delhi",
    district: "",
    address: "",
    pincode: "",
    orgName: "",
    orgDesignation: "",
    businessAddress: "",
    businessCity: "",
    businessState: "",
    businessPincode: "",
    businessMobile: "",
    businessNature: "",
    referenceName: "",
    referenceMobile: "",
    bankName: "",
    bankBranch: "",
    paymentDate: "",
    photoName: "",
    photoPreview: "",
  });
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [utr, setUtr] = useState("");
  const [utrError, setUtrError] = useState<string | null>(null);
  const [paymentIntent, setPaymentIntent] = useState<{
    donationId?: string;
    submitToken?: string;
    upiUri?: string;
  } | null>(null);
  const [isSubmittingStep, setIsSubmittingStep] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [completedMemberId, setCompletedMemberId] = useState<string | null>(null);

  const handleCopyUpi = () => {
    navigator.clipboard.writeText("68750508504");
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const tiers = [
    {
      id: "silver",
      name: "Membership",
      nameHi: "सदस्यता (Membership)",
      price: 101000,
      period: "₹1,01,000 (1 Lakh 1 Thousand)",
      periodHi: "₹1,01,000 (1 लाख 1 हज़ार)",
      desc: "Foundational membership supporting Shri Banke Bihari Temple, Gau-Seva & Vedic Gurukul.",
      descHi: "श्री बांके बिहारी मंदिर निर्माण, गौ-सेवा एवं वैदिक गुरुकुल के लिए आधारभूत सदस्यता।",
      features: [
        "Official Trust Membership Certificate & Pass",
        "Temple Seva & Gau-Seva Sponsorship",
        "Priority Invitation to Braj Mahotsav",
      ],
      featuresHi: [
        "आधिकारिक ट्रस्ट सदस्यता प्रमाणपत्र एवं पास",
        "मंदिर सेवा एवं गौ-सेवा में सहभागिता",
        "ब्रज महोत्सव में विशेष आमंत्रण",
      ],
      highlight: false,
      cardStyle: "bg-[#FFF9F2] border-2 border-[#E7D8C8] shadow-warm-sm hover:border-[#E86F1D]/60 relative",
      badgeText: "₹1,01,000",
      badgeTextHi: "₹1,01,000",
      badgeStyle: "bg-[#E86F1D]/15 text-[#B4531A] border border-[#E86F1D]/30",
      priceColor: "text-[#E86F1D]",
      checkColor: "text-[#2F5A43]",
      buttonStyle: "btn-outline w-full",
    },
    {
      id: "gold",
      name: "Trustee Membership",
      nameHi: "ट्रस्टी सदस्यता (Trustee)",
      price: 501000,
      period: "₹5,01,000 (5 Lakh 1 Thousand)",
      periodHi: "₹5,01,000 (5 लाख 1 हज़ार)",
      desc: "Trustee partnership empowering Chikitsa Sansthan, Bhajan-Kirtan & rural welfare.",
      descHi: "चिकित्सा संस्थान, भजन-कीर्तन एवं ग्राम कल्याण के लिए ट्रस्टी सहभागिता।",
      features: [
        "All ₹1,01,000 Membership Benefits",
        "Medical & Rural Welfare Camp Sponsorship",
        "VIP Seating & Stage Felicitation at Mahotsav",
      ],
      featuresHi: [
        "₹1,01,000 सदस्यता के सभी लाभ",
        "चिकित्सा एवं जनकल्याण शिविर प्रायोजन",
        "महोत्सव में मंच सम्मान एवं वीआईपी स्थान",
      ],
      highlight: true,
      cardStyle: "bg-gradient-to-b from-[#FFFDF7] via-[#FFF9EA] to-[#FFF3D6] border-2 border-[#D4A359] shadow-warm-md hover:border-[#C68A2E] relative",
      badgeText: "POPULAR • ₹5,01,000",
      badgeTextHi: "लोकप्रिय • ₹5,01,000",
      badgeStyle: "bg-gradient-to-r from-[#D48820] to-[#E86F1D] text-white shadow-warm-sm",
      priceColor: "text-[#C67A18]",
      checkColor: "text-[#2F5A43]",
      buttonStyle: "btn-primary w-full",
    },
    {
      id: "platinum",
      name: "Sanrakshak (VVIP)",
      nameHi: "संरक्षक (VVIP)",
      price: 1100000,
      period: "₹11,00,000 (11 Lakh)",
      periodHi: "₹11,00,000 (11 लाख)",
      desc: "Highest Sanrakshak stewardship for Shri Banke Bihari Temple construction & campus.",
      descHi: "श्री बांके बिहारी मंदिर निर्माण एवं परिसर सेवाओं के लिए सर्वोच्च संरक्षक (VVIP) सहभागिता।",
      features: [
        "Lifetime Sanrakshak (VVIP) Honor & Framed Scroll",
        "Permanent Name Inscription at Temple Campus",
        "VIP Family Hospitality & Trust Advisory Updates",
      ],
      featuresHi: [
        "आजीवन संरक्षक (VVIP) सम्मान एवं प्रशस्ति पत्र",
        "मंदिर परिसर में स्थायी नाम अंकन",
        "सपरिवार विशेष आतिथ्य एवं ट्रस्ट अपडेट्स",
      ],
      highlight: false,
      cardStyle: "bg-gradient-to-b from-[#F9FAFC] via-[#F2F4F8] to-[#E5E9F0] border-2 border-[#A3AFBF] shadow-warm-sm hover:border-[#8291A5] relative",
      badgeText: "SANRAKSHAK (VVIP) • ₹11,00,000",
      badgeTextHi: "संरक्षक (VVIP) • ₹11,00,000",
      badgeStyle: "bg-[#2B3545] text-white shadow-sm",
      priceColor: "text-[#242C37]",
      checkColor: "text-[#3B4856]",
      buttonStyle: "w-full min-h-[48px] px-6 bg-[#2B3545] hover:bg-[#1E2633] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-warm-sm hover:shadow flex items-center justify-center cursor-pointer",
    },
  ];

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === "fullName") {
      const err = validateName(formData.fullName);
      setErrors((prev) => ({ ...prev, fullName: err || undefined }));
    } else if (field === "email") {
      const err = validateEmail(formData.email);
      setErrors((prev) => ({ ...prev, email: err || undefined }));
    } else if (field === "phone") {
      const err = validateMobile(formData.phone, true);
      setErrors((prev) => ({ ...prev, phone: err || undefined }));
    }
  };

  const handleStep1Continue = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const nameErr = validateName(formData.fullName);
    const emailErr = validateEmail(formData.email);
    const phoneErr = validateMobile(formData.phone, true);

    if (nameErr || emailErr || phoneErr) {
      setErrors({
        fullName: nameErr || undefined,
        email: emailErr || undefined,
        phone: phoneErr || undefined,
      });
      if (nameErr) document.getElementById("mem-fullname")?.focus();
      else if (phoneErr) document.getElementById("mem-phone")?.focus();
      else if (emailErr) document.getElementById("mem-email")?.focus();
      return;
    }

    // Move immediately to Step 2 and create donation intent in the background
    setStep(2);
    document.getElementById("membership-form")?.scrollIntoView({ behavior: "smooth" });

    void fetch("/api/donations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: sanitizeName(formData.fullName),
        email: sanitizeEmail(formData.email),
        mobile: sanitizeMobile(formData.phone),
        planId,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.donationId) {
          setPaymentIntent({
            donationId: data.donationId,
            submitToken: data.submitToken,
            upiUri: data.upiUri,
          });
        }
      })
      .catch(() => {});
  };

  const handleStep2ConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedUtr = utr.trim().replace(/\s+/g, "");
    if (!/^[a-zA-Z0-9]{6,32}$/.test(cleanedUtr)) {
      setUtrError(
        lang === "hi"
          ? "कृपया मान्य 12-अंकीय UTR / ट्रांज़ैक्शन रेफ़रेंस नंबर दर्ज करें।"
          : "Please enter a valid UTR / Transaction Reference Number (6–32 characters)."
      );
      return;
    }
    setUtrError(null);

    // Move immediately to Step 3 (Full Form) and submit UTR in the background
    setStep(3);
    document.getElementById("membership-form")?.scrollIntoView({ behavior: "smooth" });

    if (paymentIntent?.donationId && paymentIntent?.submitToken) {
      void fetch(`/api/donations/${encodeURIComponent(paymentIntent.donationId)}/paid`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          utr: cleanedUtr,
          submitToken: paymentIntent.submitToken,
        }),
      }).catch(() => {});
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const requiredChecks: [string, string][] = [
      [formData.photoPreview, lang === "hi" ? "पासपोर्ट साइज़ फोटो अपलोड करें" : "Recent Passport Size Photo is required"],
      [formData.fullName.trim(), "Applicant Name is required"],
      [formData.dob.trim(), "Date of Birth is required"],
      [formData.address.trim(), "Residence Address is required"],
      [formData.district.trim(), "City is required"],
      [formData.state.trim(), "State is required"],
      [formData.pincode.trim(), "Pin Code is required"],
      [formData.orgName.trim(), "Name of the Organization is required"],
      [formData.businessAddress.trim(), "Business Address is required"],
      [formData.businessCity.trim(), "Business City is required"],
      [formData.businessState.trim(), "Business State is required"],
      [formData.businessPincode.trim(), "Business Pin Code is required"],
      [formData.businessMobile.trim(), "Business Mobile No. is required"],
    ];

    const missing = requiredChecks.find(([val]) => !val);
    if (missing) {
      setSubmitError(missing[1]);
      return;
    }

    setIsSubmittingStep(true);
    try {
      const res = await fetch("/api/membership/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          utr: utr.trim(),
          donationId: paymentIntent?.donationId,
          fullName: sanitizeName(formData.fullName),
          spouseName: formData.spouseName,
          email: sanitizeEmail(formData.email),
          phone: sanitizeMobile(formData.phone),
          telephone: formData.telephone,
          dob: formData.dob,
          marriageDate: formData.marriageDate,
          state: formData.state,
          district: formData.district,
          address: formData.address,
          pincode: formData.pincode,
          orgName: formData.orgName,
          orgDesignation: formData.orgDesignation,
          businessAddress: formData.businessAddress,
          businessCity: formData.businessCity,
          businessState: formData.businessState,
          businessPincode: formData.businessPincode,
          businessMobile: formData.businessMobile,
          businessNature: formData.businessNature,
          referenceName: formData.referenceName,
          referenceMobile: formData.referenceMobile,
          bankName: formData.bankName,
          bankBranch: formData.bankBranch,
          paymentDate: formData.paymentDate,
          photoPreview: formData.photoPreview,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitError(json.error || "Could not submit form. Please check your details.");
        setIsSubmittingStep(false);
        return;
      }
      setCompletedMemberId(json.memberId || "SKSM-MEM");
      setStep(4);
    } catch {
      setSubmitError("Network error while saving your membership form. Please try again.");
    } finally {
      setIsSubmittingStep(false);
    }
  };

  return (
    <div className="w-full space-y-0">
      {/* HERO SECTION - RECREATED FROM REFERENCE (PANORAMIC ON DESKTOP, 100VH ON MOBILE & LAPTOP) */}
      <section className="relative overflow-hidden bg-[#1F150E] md:bg-[#F6EDE2] border-b border-[#E7D8C8] min-h-[calc(100vh-68px)] sm:min-h-[calc(100vh-74px)] min-[1000px]:min-h-[calc(100vh-76px)] xl:min-h-[calc(100vh-82px)] md:flex md:items-center">
        {/* Desktop Panoramic Background Banner (hidden on mobile) */}
        <ParallaxImage offset={45} className="hidden md:block absolute inset-0 z-0">
          <Image
            src="/sksm/10.png"
            alt="Together for a Better Tomorrow"
            fill sizes="100vw"
            priority
            className="object-cover object-center"
          />
          {/* Clean Gradient on Desktop: leaves joined hands & temple completely crisp and clear on right */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F6EDE2] via-[#F6EDE2] via-[35%] to-transparent to-[48%] pointer-events-none" />
        </ParallaxImage>

        {/* MOBILE HERO (100VH Full Viewport Height with Bottom Overlay) */}
        <div className="md:hidden relative z-1 w-full h-[calc(100vh-68px)] min-h-[540px] flex items-center justify-center overflow-hidden">
          <ParallaxImage offset={30} className="absolute inset-0 w-full h-full">
            <Image
              src="/sksm/10.png"
              alt="Together for a Better Tomorrow - SKSM Foundation"
              fill sizes="100vw"
              priority
              className="w-full h-full object-cover object-top block select-none pointer-events-none"
            />
          </ParallaxImage>

          {/* Mobile Overlay Action Bar (Clean gradient at bottom of mobile banner) */}
          <div className="absolute bottom-0 inset-x-0 z-20 w-full px-4 pt-16 pb-6 bg-gradient-to-t from-black/95 via-black/70 to-transparent flex flex-col items-center gap-2 text-center pointer-events-auto">
            <TextReveal as="h2" className="font-editorial text-sm sm:text-base font-extrabold text-white tracking-wide leading-tight drop-shadow-md">
              {lang === "hi" ? "एक बेहतर कल के लिए साथ" : "Together for a Better Tomorrow"}
            </TextReveal>
            <div className="flex items-center justify-center gap-2.5 w-full max-w-xs pt-1">
              <a
                href="#membership-plans"
                className="flex-1 py-2 px-3 rounded-lg bg-[#E86F1D] text-white font-bold text-xs uppercase tracking-wider text-center shadow-md active:scale-95 transition-transform"
              >
                {lang === "hi" ? "योजनाएं देखें" : "View Plans"}
              </a>
              <button
                onClick={() => {
                  const el = document.getElementById("membership-plans");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex-1 py-2 px-3 rounded-lg bg-white text-[#2B201A] font-bold text-xs uppercase tracking-wider text-center shadow-md flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-transform"
              >
                <Heart className="w-3 h-3 text-[#E86F1D] fill-current" />
                <span>{lang === "hi" ? "जुड़ें" : "Join Now"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Hero Content (hidden on mobile) */}
        <div className="hidden md:block relative z-10 page-container py-8 sm:py-12 md:py-24 w-full">
          <div className="max-w-xl lg:max-w-2xl xl:max-w-3xl space-y-4 sm:space-y-5">
            {/* Main Title */}
            <TextReveal as="h1" className="font-editorial text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-[#2B201A] leading-[1.18] tracking-tight">
              {lang === "hi" ? (
                <>
                  एक बेहतर कल के लिए <span className="text-[#E86F1D]">साथ</span>
                </>
              ) : (
                <>
                  Together for a <span className="text-[#E86F1D]">Better Tomorrow</span>
                </>
              )}
            </TextReveal>

            {/* Description matching exact reference text */}
            <ParagraphReveal className="text-sm sm:text-base md:text-[15px] text-[#4A3B32] leading-relaxed font-sans font-medium">
              {lang === "hi"
                ? "आइए, एक ऐसे परिवार का हिस्सा बनें जो सेवा, संस्कृति और समाज के सशक्तिकरण में विश्वास रखता है। साथ मिलकर हम एक ऐसे भविष्य का निर्माण कर सकते हैं जहाँ शिक्षा, स्वास्थ्य, गौ सेवा, पर्यावरण संरक्षण और आध्यात्मिक चेतना से सभी का समग्र कल्याण और उत्थान हो सके।"
                : "Come, be a part of a family that believes in service, culture, and the empowerment of society. Together, we can create a future where education, health, cow protection, environmental conservation, and spiritual awareness bring holistic well-being and enlightened prosperity for all."}
            </ParagraphReveal>



            {/* CTA Button */}
            <div className="pt-2 sm:pt-4">
              <a
                href="#membership-plans"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 sm:px-7 py-3.5 rounded-xl bg-[#E86F1D] hover:bg-[#D25E12] text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer"
              >
                <span>{lang === "hi" ? "सदस्यता योजनाएं देखें" : "Explore Membership Plans"}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* MEMBERSHIP TIERS (4 PRICING CARDS - RESPONSIVE 4-col -> 2-col -> 1-col) */}
      <SectionReveal className="section-py" id="membership-plans">
        <div className="page-container">
          <div className="text-center max-w-2xl mx-auto section-header space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-[#B8893E]">
              {lang === "hi" ? "सदस्यता श्रेणी चुनें" : "CHOOSE YOUR MEMBERSHIP TIER"}
            </p>
            <TextReveal as="h2" className="font-editorial text-3xl sm:text-4xl font-bold text-[#E86F1D]">
              {lang === "hi" ? "हमारे सेवा परिवार से जुड़ें" : "Join Our Seva Circle"}
            </TextReveal>
            <HeadingDivider className="mt-2" />
          </div>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {tiers.map((tier) => (
              <StaggerItem key={tier.name} className="h-full">
                <div
                  className={`rounded-[18px] p-6 flex flex-col justify-between transition-all duration-300 h-full ${tier.cardStyle}`}
                >
                  {tier.badgeText && (
                    <div className={`absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full z-10 whitespace-nowrap ${tier.badgeStyle}`}>
                      {lang === "hi" && tier.badgeTextHi ? tier.badgeTextHi : tier.badgeText}
                    </div>
                  )}

                  <div className="card-body space-y-4">
                    <div>
                      <h3 className="font-editorial text-2xl font-bold text-[#2B201A]">
                        {lang === "hi" ? tier.nameHi : tier.name}
                      </h3>
                      <p className="text-xs text-[#2B201A]/75 mt-1 leading-relaxed">
                        {lang === "hi" && tier.descHi ? tier.descHi : tier.desc}
                      </p>
                    </div>

                    <div className="py-3 border-y border-[#2B201A]/10">
                      <span className={`font-sans text-3xl font-bold tracking-tight tabular-nums ${tier.priceColor}`}>
                        {formatINR(tier.price)}
                      </span>
                      <span className="block text-xs text-[#2B201A]/70 mt-0.5 font-semibold">
                        {lang === "hi" && tier.periodHi ? tier.periodHi : tier.period}
                      </span>
                    </div>

                    <ul className="space-y-2.5 text-xs text-[#2B201A]/85 font-sans pt-1">
                      {(lang === "hi" && tier.featuresHi ? tier.featuresHi : tier.features).map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className={`w-4 h-4 shrink-0 mt-0.5 ${tier.checkColor}`} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="card-action pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setPlanId(tier.id);
                        setStep(1);
                        document.getElementById("membership-form")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className={tier.buttonStyle}
                    >
                      {lang === "hi" ? "सदस्य बनें" : "Select & Apply"}
                    </button>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </SectionReveal>

      {/* WHY BECOME A MEMBER (HUMAN-CRAFTED AUTHENTIC DEVOTIONAL DESIGN) */}
      <SectionReveal className="section-py bg-gradient-to-b from-[#FAF3EA] via-[#F7EDE0] to-[#FAF3EA] border-t border-[#E7D8C8] relative">
        {/* Subtle decorative background glow */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_0%,rgba(212,163,89,0.08),transparent_60%)]" />

        <div className="page-container relative z-10">
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <h2 className="font-editorial text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight">
              <span className="text-[#1F1712]">
                {lang === "hi" ? "ट्रस्ट की सदस्यता " : "Why Join Our "}
              </span>
              <span className="text-[#E86F1D]">
                {lang === "hi" ? "क्यों ग्रहण करें?" : "Seva Parivar?"}
              </span>
            </h2>
          </div>

          {/* 4 ACTION & PURPOSE CARDS (CLEAN HORIZONTAL SPLIT MATCHING INITIATIVES STYLE) */}
          <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7 items-stretch">
            {[
              {
                category: lang === "hi" ? "ज्ञान" : "GNANA",
                image: "/sksm/1.jpg",
                title: lang === "hi" ? "आध्यात्मिक ज्ञान एवं सत्संग" : "Spiritual Enlightenment",
                desc: lang === "hi"
                  ? "पूज्य संतों के सान्निध्य में नियमित श्रीमद्भगवद्गीता स्वाध्याय, वैदिक अनुष्ठान और ऑनलाइन सत्संग से जुड़ें।"
                  : "Deepen your inner journey through live spiritual discourses, Vedic wisdom sessions, and divine satsangs.",
                points: [
                  lang === "hi" ? "भक्ति कार्यक्रम" : "Devotional gatherings",
                  lang === "hi" ? "आध्यात्मिक शिक्षा" : "Spiritual learning",
                  lang === "hi" ? "श्रीकृष्ण भक्ति" : "Krishna bhakti",
                ],
                btnText: lang === "hi" ? "सत्संग से जुड़ें" : "EXPLORE SATSANG",
              },
              {
                category: lang === "hi" ? "सेवा" : "SEVA",
                image: "/sksm/8.jpg",
                title: lang === "hi" ? "प्रत्यक्ष जनसेवा व अन्नक्षेत्र" : "Hands-On Ground Seva",
                desc: lang === "hi"
                  ? "सेवा से जुड़ें और मंदिर परिसर की प्रस्तावित गौशाला, चिकित्सालय एवं वृद्धाश्रम के संकल्प को जानें।"
                  : "Participate in seva and learn about the planned gaushala, hospital and elder-care home within the temple campus.",
                points: [
                  lang === "hi" ? "समाज सेवा" : "Daily Bhandara Seva",
                  lang === "hi" ? "देसी गोवंश संरक्षण व चारा" : "Desi Cow & Gaushala Care",
                  lang === "hi" ? "प्रस्तावित स्वास्थ्य सेवाएँ" : "Proposed healthcare services",
                ],
                btnText: lang === "hi" ? "सेवा से जुड़ें" : "JOIN SEVA",
              },
              {
                category: lang === "hi" ? "संग" : "SANGHA",
                image: "/sksm/3.jpg",
                title: lang === "hi" ? "भक्ति और सेवा का परिवार" : "Our Devotional Community",
                desc: lang === "hi"
                  ? "देश भर के समर्पित सनातन भक्तों के विशाल परिवार का हिस्सा बनें और विशेष तीर्थ यात्राओं में साथ चलें।"
                  : "Connect with people who share a commitment to Krishna bhakti, Braj culture and community seva.",
                points: [
                  lang === "hi" ? "देशव्यापी भक्त नेटवर्क" : "Pan-India Member Network",
                  lang === "hi" ? "सांस्कृतिक सहभागिता" : "Cultural participation",
                  lang === "hi" ? "फाउंडेशन में सहभागिता" : "Foundation participation",
                ],
                btnText: lang === "hi" ? "परिवार से जुड़ें" : "JOIN SANGHA",
              },
              {
                category: lang === "hi" ? "ट्रस्ट" : "TRUST",
                image: "/sksm/4.jpg",
                title: lang === "hi" ? "पारदर्शिता एवं सहभागिता" : "Transparency & Participation",
                desc: lang === "hi"
                  ? "सदस्यता व्यवस्था, सहयोग राशि और पुष्टि की जानकारी के लिए फाउंडेशन से संपर्क करें।"
                  : "Contact the foundation for membership arrangements, contribution details and acknowledgements.",
                points: [
                  lang === "hi" ? "सहयोग के दस्तावेज की जानकारी लें" : "Confirm donation documentation",
                  lang === "hi" ? "सदस्यता की जानकारी" : "Membership information",
                  lang === "hi" ? "मंदिर का पावन प्रसाद" : "Contact the foundation team",
                ],
                btnText: lang === "hi" ? "सदस्यता लें" : "BECOME A MEMBER",
              },
            ].map((card, idx) => (
              <StaggerItem key={idx} className="h-full">
                <div className="bg-white rounded-[20px] sm:rounded-[24px] border border-[#E7D8C8] overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col sm:flex-row h-full group">
                  {/* Left Image */}
                  <div className="relative w-full sm:w-[38%] md:w-[40%] shrink-0 min-h-[200px] sm:min-h-[230px] overflow-hidden bg-[#FAF3EC]">
                    <Image
                      src={card.image}
                      alt={card.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Right Content */}
                  <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 bg-white">
                    <div>
                      <span className="text-[11px] font-bold text-[#E86F1D] uppercase tracking-wider block">
                        {card.category}
                      </span>
                      <h3 className="font-editorial font-bold text-lg sm:text-xl text-[#1F1712] leading-snug mt-1">
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-[#5C6B73] leading-relaxed mt-2 line-clamp-3">
                        {card.desc}
                      </p>

                      {/* Benefits / Points */}
                      <div className="mt-3.5 pt-3 border-t border-[#F0E4D8] space-y-1.5 sm:space-y-2">
                        {card.points.map((pt, pIdx) => (
                          <div key={pIdx} className="flex items-center gap-2 text-xs text-[#2B201A]/85">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E86F1D] shrink-0" />
                            <span className="leading-tight">{pt}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 pt-2">
                      <button
                        onClick={() => openDonateModal(card.title, undefined, true)}
                        className="inline-flex items-center justify-center px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#E86F1D] hover:bg-[#D45A0E] text-white font-bold text-xs uppercase tracking-wider shadow-sm hover:shadow-md transition-all cursor-pointer"
                      >
                        <span>{card.btnText}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

        </div>
      </SectionReveal>

      {/* DEVOTEE COMMUNITY / OUR ACTIVE MEMBERS TICKER (END TO END AUTO SCROLL) */}
      <SectionReveal className="py-16 sm:py-20 lg:py-24 overflow-hidden">
        <div className="page-container mb-6 sm:mb-8">
          <div className="text-center max-w-2xl mx-auto section-header space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-[#B8893E]">
              {lang === "hi" ? "भक्त समुदाय" : "DEVOTEE COMMUNITY"}
            </p>
            <TextReveal as="h2" className="font-editorial text-3xl sm:text-4xl font-bold text-[#E86F1D]">
              {lang === "hi" ? "हमारे सक्रिय सदस्य" : "Our Active Members"}
            </TextReveal>
          </div>
        </div>

        {/* Full width edge-to-edge auto scroll strip */}
        <div className="w-full">
          <MemberCarousel />
        </div>
      </SectionReveal>

      {/* MEMBERSHIP REGISTRATION FORM (PROGRESSIVE 3-STEP FLOW) */}
      <section id="membership-form" className="section-py bg-[#FBF2E7]/60 border-t border-[#E7D8C8]">
        <div className="page-container max-w-4xl space-y-8">
          <div className="p-6 sm:p-10 space-y-8 bg-white border border-[#E7D8C8] rounded-[24px] shadow-sm">
            <div className="text-center space-y-3">
              <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#E86F1D]">
                {lang === "hi" ? "सदस्यता पंजीकरण" : "Membership Registration"}
              </h2>
              <HeadingDivider className="my-1.5" />
              <p className="text-sm text-[#4B5563]">
                {lang === "hi"
                  ? "पहले बेसिक जानकारी भरें, सदस्यता शुल्क का भुगतान करें, और उसके बाद पूरा फ़ॉर्म भरें।"
                  : "Fill your basic details, pay your membership fee, and then complete the Full Form."}
              </p>
              <div>
                <a
                  href="/sksm/SKSM-Membership-Form.pdf"
                  download="SKSM-Membership-Form.pdf"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFF8F2] hover:bg-[#FDEBD0] text-[#B4531A] border border-[#D4A359] text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#E86F1D]" />
                  <span>{lang === "hi" ? "ऑफ़लाइन फ़ॉर्म डाउनलोड करें (PDF)" : "Download Offline Form (PDF)"}</span>
                </a>
              </div>
            </div>

            {/* 3-Step Progress Indicator */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
              {[
                { num: 1, label: lang === "hi" ? "1. बेसिक विवरण" : "1. Basic Details" },
                { num: 2, label: lang === "hi" ? "2. शुल्क भुगतान" : "2. Pay Fee" },
                { num: 3, label: lang === "hi" ? "3. पूरा फ़ॉर्म" : "3. Full Form" },
              ].map((s) => {
                const active = step === s.num;
                const done = step > s.num;
                return (
                  <div
                    key={s.num}
                    className={`rounded-xl px-2 py-2.5 text-xs font-bold border transition-colors ${
                      done
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                        : active
                        ? "bg-[#FFF8F2] border-[#E86F1D] text-[#E86F1D]"
                        : "bg-[#F9FAFB] border-[#E5E7EB] text-[#6B7280]"
                    }`}
                  >
                    {done ? `✓ ${s.label}` : s.label}
                  </div>
                );
              })}
            </div>

            {/* STEP 1: BASIC DETAILS + PAY YOUR MEMBERSHIP FEE */}
            {step === 1 && (
              <form onSubmit={handleStep1Continue} noValidate className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label htmlFor="mem-fullname" className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      {lang === "hi" ? "पूरा नाम" : "Full Name"} <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="mem-fullname"
                      type="text"
                      required
                      maxLength={60}
                      placeholder={lang === "hi" ? "आपका पूरा नाम" : "Your Full Name"}
                      value={formData.fullName}
                      onChange={(e) => {
                        setFormData({ ...formData, fullName: e.target.value });
                        if (errors.fullName && validateName(e.target.value) === null) {
                          setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }
                      }}
                      onBlur={() => handleBlur("fullName")}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] focus:ring-1 focus:ring-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                    {errors.fullName && <p className="mt-1 text-xs font-semibold text-red-600">{errors.fullName}</p>}
                  </div>

                  <div>
                    <label htmlFor="mem-phone" className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      {lang === "hi" ? "मोबाइल नंबर" : "Mobile Number"} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-xs text-[#4B5563] font-medium select-none">🇮🇳 +91</span>
                      <input
                        id="mem-phone"
                        type="tel"
                        inputMode="numeric"
                        required
                        maxLength={10}
                        placeholder="10-digit mobile"
                        value={formData.phone}
                        onChange={(e) => {
                          let val = e.target.value.replace(/\D/g, "");
                          if (val.length > 10 && val.startsWith("91")) val = val.slice(2);
                          const sanitized = val.slice(0, 10);
                          setFormData({ ...formData, phone: sanitized });
                          if (errors.phone && validateMobile(sanitized, true) === null) {
                            setErrors((prev) => ({ ...prev, phone: undefined }));
                          }
                        }}
                        onBlur={() => handleBlur("phone")}
                        className="w-full h-11 !pl-16 pr-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] focus:ring-1 focus:ring-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                      />
                    </div>
                    {errors.phone && <p className="mt-1 text-xs font-semibold text-red-600">{errors.phone}</p>}
                  </div>

                  <div>
                    <label htmlFor="mem-email" className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      {lang === "hi" ? "ईमेल आईडी" : "Email ID"} <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="mem-email"
                      type="email"
                      required
                      maxLength={254}
                      placeholder="email@domain.com"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errors.email && validateEmail(e.target.value) === null) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      onBlur={() => handleBlur("email")}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] focus:ring-1 focus:ring-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                    {errors.email && <p className="mt-1 text-xs font-semibold text-red-600">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="mem-district-step1" className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      {lang === "hi" ? "शहर / जिला" : "City / District"}
                    </label>
                    <input
                      id="mem-district-step1"
                      type="text"
                      placeholder={lang === "hi" ? "शहर या जिला" : "City or District"}
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] focus:ring-1 focus:ring-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                </div>

                {/* Pay Your Membership Fee Options */}
                <fieldset className="pt-4 border-t border-[#F3F4F6]">
                  <legend className="block text-sm font-bold text-[#1F1712] mb-3">
                    {lang === "hi" ? "अपनी सदस्यता शुल्क चुनें (Pay your membership fee) *" : "Pay your membership fee *"}
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {MEMBERSHIP_PLANS.map((p) => {
                      const selected = planId === p.id;
                      return (
                        <label
                          key={p.id}
                          className={`flex flex-col justify-between gap-1.5 rounded-xl border-2 px-4 py-3.5 cursor-pointer transition-all ${
                            selected
                              ? "border-[#E86F1D] bg-[#FFF8F2] shadow-sm"
                              : "border-[#E5E7EB] bg-white hover:border-[#E86F1D]/50"
                          }`}
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span className="text-base font-extrabold text-[#E86F1D] tabular-nums">
                              {formatINR(p.price)}
                            </span>
                            <input
                              type="radio"
                              name="mem-plan"
                              value={p.id}
                              checked={selected}
                              onChange={() => setPlanId(p.id)}
                              className="accent-[#E86F1D] w-4 h-4"
                            />
                          </span>
                          <span className="text-xs font-bold text-[#1F1712]">{p.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <button
                  type="submit"
                  disabled={isSubmittingStep}
                  className="w-full py-4 px-6 rounded-xl bg-[#E86F1D] hover:bg-[#D45A0E] disabled:opacity-60 text-white font-bold text-sm sm:text-base uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer text-center"
                >
                  {isSubmittingStep
                    ? lang === "hi"
                      ? "प्रक्रिया चल रही है..."
                      : "Preparing Payment..."
                    : lang === "hi"
                    ? `सदस्यता शुल्क भुगतान करें (${formatINR(findPlan(planId)?.price ?? 101000)}) →`
                    : `Pay your membership fee (${formatINR(findPlan(planId)?.price ?? 101000)}) →`}
                </button>
              </form>
            )}

            {/* STEP 2: UPI / BANK TRANSFER + UTR VERIFICATION */}
            {step === 2 && (
              <form onSubmit={handleStep2ConfirmPayment} className="space-y-6">
                <div className="rounded-2xl bg-[#FFF8F2] border border-[#E86F1D]/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#B4531A]">
                      {lang === "hi" ? "चयनित सदस्यता शुल्क" : "Selected Membership Fee"}
                    </p>
                    <p className="text-2xl font-extrabold text-[#2B201A] tabular-nums">
                      {formatINR(findPlan(planId)?.price ?? 101000)} — {findPlan(planId)?.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-bold text-[#E86F1D] hover:underline self-start sm:self-center cursor-pointer"
                  >
                    {lang === "hi" ? "← विवरण बदलें" : "← Edit Details"}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  <div className="md:col-span-5 flex flex-col items-center text-center space-y-3 bg-[#F9FAFB] border border-[#E5E7EB] rounded-2xl p-5">
                    <div className="relative w-44 h-44 rounded-xl overflow-hidden border border-[#E5E7EB] bg-white p-2 shadow-xs">
                      <Image
                        src="/sksm/upi-qr.jpg"
                        alt="SKSM Foundation UPI Payment Scanner"
                        fill
                        sizes="176px"
                        className="object-contain p-1"
                      />
                    </div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#2B201A]">
                      SKSM Foundation UPI / Bank
                    </p>
                    <div className="text-xs text-[#374151] space-y-1">
                      <p className="font-bold">IDFC FIRST BANK (OKHLA BRANCH)</p>
                      <p>A/C: <span className="font-mono font-bold">68750508504</span></p>
                      <p>IFSC: <span className="font-mono font-bold">IDFB0020107</span></p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D1D5DB] text-xs font-bold text-[#E86F1D] cursor-pointer"
                    >
                      {copiedUpi ? <CheckCheck className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedUpi ? (lang === "hi" ? "कॉपी हुआ!" : "Copied!") : (lang === "hi" ? "खाता नंबर कॉपी करें" : "Copy A/C No.")}</span>
                    </button>
                  </div>

                  <div className="md:col-span-7 space-y-4">
                    <div>
                      <label htmlFor="mem-utr" className="block text-xs font-bold text-[#1F1712] mb-1.5">
                        {lang === "hi" ? "UTR / ट्रांज़ैक्शन रेफ़रेंस नंबर *" : "UTR / Bank Transaction Reference Number *"}
                      </label>
                      <input
                        id="mem-utr"
                        type="text"
                        required
                        maxLength={32}
                        placeholder={lang === "hi" ? "12-अंकीय UTR नंबर दर्ज करें" : "Enter 12-digit UTR / Ref Number"}
                        value={utr}
                        onChange={(e) => {
                          setUtr(e.target.value);
                          setUtrError(null);
                        }}
                        className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] focus:ring-1 focus:ring-[#E86F1D] rounded-lg text-sm font-mono text-[#1F1712] outline-none"
                      />
                      {utrError && <p className="mt-1 text-xs font-semibold text-red-600">{utrError}</p>}
                    </div>

                    <div className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-3.5 text-xs text-[#4B5563] space-y-1">
                      <p className="font-semibold text-[#1F1712]">
                        {lang === "hi" ? "भुगतान के बाद पूरा फ़ॉर्म खुलेगा:" : "After submitting UTR, the Full Form will unlock:"}
                      </p>
                      <p>
                        {lang === "hi"
                          ? "RTGS / NEFT / IMPS / UPI से भुगतान करके UTR नंबर डालें और 'Full Form' भरें।"
                          : "Complete transfer via NEFT / RTGS / IMPS / UPI, enter your UTR reference, and proceed to fill the Full Form."}
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingStep}
                      className="w-full py-4 px-6 rounded-xl bg-[#E86F1D] hover:bg-[#D45A0E] disabled:opacity-60 text-white font-bold text-sm sm:text-base uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer text-center"
                    >
                      {isSubmittingStep
                        ? (lang === "hi" ? "सत्यापित हो रहा है..." : "Saving Payment...")
                        : (lang === "hi" ? "भुगतान कन्फ़र्म करें और पूरा फ़ॉर्म खोलें →" : "Confirm Payment & Open Full Form →")}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* STEP 3: FULL FORM — FILL THE FULL FORM */}
            {step === 3 && (
              <form onSubmit={handleFormSubmit} noValidate className="space-y-8">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-900 flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    {lang === "hi"
                      ? `भुगतान विवरण दर्ज (UTR: ${utr}) — अब कृपया पूरा फ़ॉर्म भरें (Full Form):`
                      : `Payment recorded (UTR: ${utr}) — Now Fill the Full Form below:`}
                  </span>
                </div>

              {/* SECTION 1: APPLICANT & SPOUSE DETAILS (MATCHING SKSM PDF FORM) */}
              <div className="space-y-5 pt-4 border-t border-[#F3F4F6]">
                <h3 className="font-editorial text-xl font-bold text-[#E86F1D]">
                  {lang === "hi" ? "आवेदक का विवरण (SKSM फॉर्म)" : "Applicant Details"}
                </h3>

                {/* Recent Passport Size Photo */}
                <div>
                  <label className="block text-xs font-bold text-[#1F1712] mb-1.5">
                    {lang === "hi" ? "पासपोर्ट साइज़ फोटो (Recent Passport Size Photo)" : "Recent Passport Size Photo"} <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="border border-dashed border-[#E86F1D] rounded-md px-3 py-2 bg-white inline-flex items-center gap-2.5">
                      <label className="inline-flex items-center px-3 py-1 rounded border border-[#D1D5DB] bg-[#F9FAFB] hover:bg-[#F3F4F6] text-xs font-semibold text-[#1F1712] cursor-pointer transition-colors">
                        <span>Choose Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = () => {
                                const raw = typeof reader.result === "string" ? reader.result : "";
                                if (!raw) return;
                                // Resize passport photo to <= 360px JPEG so it stores cleanly in DB & PDF
                                const img = new window.Image();
                                img.onload = () => {
                                  const maxDim = 360;
                                  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                                  const canvas = document.createElement("canvas");
                                  canvas.width = Math.round(img.width * scale);
                                  canvas.height = Math.round(img.height * scale);
                                  const ctx = canvas.getContext("2d");
                                  ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
                                  const compact = canvas.toDataURL("image/jpeg", 0.85);
                                  setFormData((prev) => ({
                                    ...prev,
                                    photoName: file.name,
                                    photoPreview: compact,
                                  }));
                                };
                                img.onerror = () => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    photoName: file.name,
                                    photoPreview: raw,
                                  }));
                                };
                                img.src = raw;
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                      <span className="text-xs text-[#6B7280]">{formData.photoName || "No file chosen"}</span>
                    </div>
                    {formData.photoPreview && (
                      <img src={formData.photoPreview} alt="Preview" className="w-12 h-14 object-cover rounded border border-[#D1D5DB]" />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      Applicant Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">Spouse Name</label>
                    <input
                      type="text"
                      maxLength={120}
                      placeholder="Spouse Name"
                      value={formData.spouseName}
                      onChange={(e) => setFormData({ ...formData, spouseName: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      Date of Birth <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.dob}
                      onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">Date of Marriage</label>
                    <input
                      type="date"
                      value={formData.marriageDate}
                      onChange={(e) => setFormData({ ...formData, marriageDate: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      Residence Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={300}
                      placeholder="Full Residence Address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      State <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="State"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      Pin Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Pin Code"
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">Telephone No.</label>
                    <input
                      type="tel"
                      maxLength={20}
                      placeholder="Landline / Alt Phone"
                      value={formData.telephone}
                      onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                </div>
                <p className="text-xs italic text-[#4B5563]">
                  <strong>Documents Required:</strong> 1. Aadhaar Card Self &amp; Spouse &nbsp;•&nbsp; 2. PAN Card / Voter ID Self &amp; Spouse
                </p>
              </div>

              {/* SECTION 2: BUSINESS / ORGANIZATION DETAILS */}
              <div className="space-y-5 pt-4 border-t border-[#F3F4F6]">
                <h3 className="font-editorial text-xl font-bold text-[#E86F1D]">
                  {lang === "hi" ? "व्यवसाय / संस्थान का विवरण" : "Business / Organization's Details"}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      Name of the Organization <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={150}
                      placeholder="Organization Name"
                      value={formData.orgName}
                      onChange={(e) => setFormData({ ...formData, orgName: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">Designation in the Organization</label>
                    <input
                      type="text"
                      maxLength={120}
                      placeholder="Designation"
                      value={formData.orgDesignation}
                      onChange={(e) => setFormData({ ...formData, orgDesignation: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      Business Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={300}
                      placeholder="Business Address"
                      value={formData.businessAddress}
                      onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                    <input
                      type="text"
                      required
                      placeholder="Business City *"
                      value={formData.businessCity}
                      onChange={(e) => setFormData({ ...formData, businessCity: e.target.value })}
                      className="h-11 px-3 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Business State *"
                      value={formData.businessState}
                      onChange={(e) => setFormData({ ...formData, businessState: e.target.value })}
                      className="h-11 px-3 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Pin Code *"
                      value={formData.businessPincode}
                      onChange={(e) => setFormData({ ...formData, businessPincode: e.target.value.replace(/\D/g, "").slice(0, 6) })}
                      className="h-11 px-3 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">
                      Business Mobile No. <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={15}
                      placeholder="Business Mobile"
                      value={formData.businessMobile}
                      onChange={(e) => setFormData({ ...formData, businessMobile: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">Nature of Business Activity</label>
                    <input
                      type="text"
                      maxLength={150}
                      placeholder="e.g. Manufacturing, Trading, Service"
                      value={formData.businessNature}
                      onChange={(e) => setFormData({ ...formData, businessNature: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* REFERENCE & PAYMENT BANK DETAILS */}
              <div className="space-y-5 pt-4 border-t border-[#F3F4F6]">
                <h3 className="font-editorial text-xl font-bold text-[#E86F1D]">
                  {lang === "hi" ? "रेफ़रेंस एवं बैंक विवरण" : "Reference & Payment Bank Details"}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">Reference By (Name)</label>
                    <input
                      type="text"
                      maxLength={120}
                      placeholder="Reference Person Name"
                      value={formData.referenceName}
                      onChange={(e) => setFormData({ ...formData, referenceName: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">Reference Mobile No.</label>
                    <input
                      type="tel"
                      maxLength={15}
                      placeholder="Reference Mobile"
                      value={formData.referenceMobile}
                      onChange={(e) => setFormData({ ...formData, referenceMobile: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">Your Bank Name</label>
                    <input
                      type="text"
                      maxLength={120}
                      placeholder="e.g. HDFC / SBI / ICICI"
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      className="w-full h-11 px-3.5 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1F1712] mb-1.5">Branch &amp; Payment Date</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Branch"
                        value={formData.bankBranch}
                        onChange={(e) => setFormData({ ...formData, bankBranch: e.target.value })}
                        className="h-11 px-3 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                      />
                      <input
                        type="date"
                        value={formData.paymentDate}
                        onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                        className="h-11 px-3 bg-white border border-[#D1D5DB] focus:border-[#E86F1D] rounded-lg text-sm text-[#1F1712] outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 3: MEMBERSHIP PAYMENT & QR CODE */}
              <div id="payment-qr" className="pt-8 border-t border-[#F3F4F6] space-y-6">
                {/* Header & Instructions */}
                <div className="space-y-1.5 text-left">
                  <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#E86F1D]">
                    {lang === "hi" ? "सदस्यता भुगतान" : "Membership Payment"}
                  </h3>
                  <HeadingDivider align="left" className="!py-0.5" />
                  <p className="text-xs sm:text-sm text-[#4B5563] pt-0.5">
                    {lang === "hi"
                      ? "बैंक: IDFC FIRST BANK • खाता 68750508504 • IFSC IDFB0020107 • ओखला शाखा। सहयोग से पहले सदस्यता व्यवस्था सुनिश्चित करें।"
                      : "Bank transfer: IDFC FIRST BANK • Account 68750508504 • IFSC IDFB0020107 • OKHLA BRANCH. Confirm membership arrangements before making a contribution."}
                  </p>
                </div>

                {/* 2-Column Side-by-Side: QR on Left, Details & Instructions on Right */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start pt-2">
                  {/* LEFT COLUMN: QR Code Stand & UPI Copy Badge */}
                  <div className="md:col-span-5 flex flex-col items-center text-center space-y-3.5">
                    <div className="relative w-full max-w-[260px] sm:max-w-[280px] aspect-square rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-sm bg-white p-4 flex flex-col items-center justify-center">
                      <Image
                        src="/sksm/upi-qr.jpg"
                        alt="SKSM Foundation UPI Payment Scanner"
                        fill
                        sizes="280px"
                        priority
                        className="object-contain p-4"
                      />
                    </div>

                    {/* UPI ID Badge & Copy Button */}
                    <div className="w-full max-w-[280px] sm:max-w-[320px] flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB]">
                      <span className="text-xs font-mono font-bold text-[#1F1712] truncate">
                        68750508504
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#E86F1D] hover:text-[#D45A0E] cursor-pointer shrink-0"
                      >
                        {copiedUpi ? (
                          <>
                            <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-600 font-bold">{lang === "hi" ? "कॉपी हुआ!" : "Copied!"}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{lang === "hi" ? "कॉपी" : "Copy"}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: 4-Step Instructions, Trust Notice & Continue CTA */}
                  <div className="md:col-span-7 flex flex-col space-y-4">
                    {/* 4-Step Instructions List */}
                    <ol className="text-xs sm:text-sm text-[#374151] space-y-3 list-decimal list-inside bg-[#F9FAFB] border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 leading-relaxed">
                      <li className="font-medium">
                        <span>
                          {lang === "hi"
                            ? "सदस्यता फॉर्म और वर्तमान व्यवस्था के लिए फाउंडेशन से संपर्क करें।"
                            : "Contact the foundation for the membership form and current arrangements."}
                        </span>
                      </li>
                      <li className="font-medium">
                        <span>
                          {lang === "hi" ? "सदस्यता की जानकारी और सहयोग राशि संस्था से सुनिश्चित करें।" : "Confirm membership details and any contribution directly with the foundation."}
                        </span>
                      </li>
                      <li className="font-medium">
                        <span>
                          {lang === "hi"
                            ? "भुगतान का स्क्रीनशॉट ट्रस्ट कार्यालय को व्हाट्सएप पर भेजें: +91 8750508506 / +91 8750508506"
                            : "Share the screenshot over WhatsApp with Trust Office Incharge at +91 8750508506 or +91 8750508506."}
                        </span>
                      </li>
                      <li className="font-medium">
                        <span>
                          {lang === "hi"
                            ? "फाउंडेशन की टीम आपको आगे की प्रक्रिया की जानकारी देगी।"
                            : "The foundation team will guide you through the next steps."}
                        </span>
                      </li>
                    </ol>

                    {/* Trust Confirmation Notice Box */}
                    <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-xs sm:text-sm text-[#374151] flex items-center gap-2.5">
                      <ShieldCheck className="w-5 h-5 text-[#2F5A43] shrink-0" />
                      <span>
                        {lang === "hi"
                          ? "सदस्यता की जानकारी के लिए व्हाट्सऐप पर फाउंडेशन से संपर्क करें।"
                          : "Continue to WhatsApp to discuss your membership enquiry with the foundation."}
                      </span>
                    </div>

                    {submitError && (
                      <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700">
                        {submitError}
                      </div>
                    )}

                    {/* Continue Button */}
                    <button
                      type="submit"
                      disabled={isSubmittingStep}
                      className="w-full py-4 px-6 rounded-xl bg-[#E86F1D] hover:bg-[#D45A0E] disabled:opacity-60 text-white font-bold text-sm sm:text-base uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer text-center"
                    >
                      {isSubmittingStep
                        ? (lang === "hi" ? "फ़ॉर्म सबमिट हो रहा है..." : "Submitting Full Form...")
                        : (lang === "hi" ? "पूरा फ़ॉर्म सबमिट करें — " : "SUBMIT FULL FORM — SKSM")}
                    </button>
                  </div>
                </div>
              </div>
            </form>
            )}

            {/* STEP 4: SUCCESS CONFIRMATION + PRINTABLE FILLED FORM */}
            {step === 4 && (
              <div className="space-y-8">
                <div className="print:hidden rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1F1712]">
                    {lang === "hi" ? "सदस्यता आवेदन सफलतापूर्वक प्राप्त हुआ!" : "Membership Application Received!"}
                  </h3>
                  <p className="text-sm text-[#374151] max-w-lg mx-auto">
                    {lang === "hi"
                      ? `जय श्री कृष्ण ${formData.fullName}! आपका पूरा फ़ॉर्म और UTR (${utr}) सिस्टम में दर्ज हो गया है। नीचे आपका भरा हुआ फ़ॉर्म तैयार है — आप इसे प्रिंट कर सकते हैं।`
                      : `Jai Shri Krishna ${formData.fullName}! Your Full Form and UTR (${utr}) have been saved. Your filled Membership Form is ready below to print.`}
                  </p>
                  {completedMemberId && (
                    <p className="text-xs font-mono font-bold text-emerald-800 bg-white inline-block px-3 py-1.5 rounded-lg border border-emerald-200">
                      Membership No.: {completedMemberId}
                    </p>
                  )}
                </div>

                <PrintableMembershipForm
                  data={{
                    membershipNo: completedMemberId || "SKSM-PENDING",
                    date: new Date().toLocaleDateString("en-IN"),
                    planId,
                    utr,
                    fullName: formData.fullName,
                    spouseName: formData.spouseName,
                    dob: formData.dob,
                    marriageDate: formData.marriageDate,
                    address: formData.address,
                    district: formData.district,
                    state: formData.state,
                    pincode: formData.pincode,
                    phone: formData.phone,
                    telephone: formData.telephone,
                    email: formData.email,
                    photoPreview: formData.photoPreview,
                    orgName: formData.orgName,
                    orgDesignation: formData.orgDesignation,
                    businessAddress: formData.businessAddress,
                    businessCity: formData.businessCity,
                    businessState: formData.businessState,
                    businessPincode: formData.businessPincode,
                    businessMobile: formData.businessMobile,
                    businessNature: formData.businessNature,
                    referenceName: formData.referenceName,
                    referenceMobile: formData.referenceMobile,
                    bankName: formData.bankName,
                    bankBranch: formData.bankBranch,
                    paymentDate: formData.paymentDate,
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
