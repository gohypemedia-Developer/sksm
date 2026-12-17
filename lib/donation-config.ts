// Shared by the donate modal and the API. Contains no secrets.

export const PRESET_AMOUNTS = [1, 5, 10, 499, 999, 2100, 5100, 11000];

// Membership prices live here so the server, not the browser, decides what a plan costs.
// Shown on the membership page's plan cards and printed on the membership certificate:
// `period`, `description`, `badge` and `benefits` as on the cards; `title`, `term` (validity)
// and `color` on the certificate.
export const MEMBERSHIP_PLANS = [
  {
    id: "silver", name: "Seva Membership", price: 101000, title: "Seva Trustee", term: "lifetime", color: "#B4531A",
    period: "one-time",
    description: "Dedicated foundational membership supporting Shri Banke Bihari Temple & Gau-Seva.",
    badge: "₹1,01,000 TIER",
    benefits: [
      "Official Trust Membership Certificate & Pass",
      "Sponsorship of Temple Seva & Gau-Seva",
      "Priority Invitation to Braj Mahotsav & Katha",
      "Special Prasad & Blessing Card from Ashram",
    ],
  },
  {
    id: "gold", name: "Patron Membership", price: 501000, title: "Patron Member", term: "lifetime", color: "#A8721C",
    period: "one-time",
    description: "Patron partnership empowering Chikitsa Sansthan, Gurukul & cultural initiatives.",
    badge: "₹5,01,000 TIER",
    benefits: [
      "All ₹1,01,000 Seva Membership Benefits",
      "Sponsorship of Medical & Rural Welfare Camps",
      "Special Recognition on Trust Patron Roll",
      "VIP Seating & Stage Felicitation at Mahotsav",
    ],
  },
  {
    id: "platinum", name: "Maha Patron Membership", price: 1100000, title: "Maha Patron", term: "lifetime", color: "#2B3545",
    period: "one-time",
    description: "Highest patron stewardship for Shri Banke Bihari Temple construction & community campus.",
    badge: "₹11,00,000 TIER",
    benefits: [
      "Lifetime Maha Patron Honor & Framed Scroll",
      "Permanent Name Inscription at Temple Campus",
      "VIP Family Hospitality at Braj Mahotsav",
      "Direct Advisory Updates from Trust Board",
    ],
  },
] as const;

export type MembershipPlanId = (typeof MEMBERSHIP_PLANS)[number]["id"];
export type MembershipPlan = (typeof MEMBERSHIP_PLANS)[number];

export function findPlan(id: string) {
  return MEMBERSHIP_PLANS.find((p) => p.id === id);
}

// Memberships store the plan's name in `program`. Unknown names fall back to the basic plan.
export function planForProgram(program: string | null | undefined): MembershipPlan {
  const norm = program?.trim().toLowerCase() || "";
  return (
    MEMBERSHIP_PLANS.find(
      (p) =>
        p.name.toLowerCase() === norm ||
        p.id === norm ||
        (p.id === "silver" && (norm === "membership" || norm.includes("basic") || norm.includes("seva")))
    ) ?? MEMBERSHIP_PLANS[0]
  );
}

// Last day of a yearly membership that starts on `start`; null for lifetime plans.
export function membershipValidUntil(plan: MembershipPlan, start: Date): Date | null {
  if (plan.term === "lifetime") return null;
  const end = new Date(start);
  end.setFullYear(end.getFullYear() + 1);
  end.setDate(end.getDate() - 1);
  return end;
}

export const MAX_DONATION_AMOUNT = 5_000_000; // ₹50,00,000 per transaction

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const UTR_PATTERN = /^\d{12}$/;

// ₹1,000 for whole rupees, ₹1,000.01 when there are paise.
export function formatINR(rupees: number) {
  const paise = Math.round(rupees * 100) % 100 !== 0;
  return `₹${rupees.toLocaleString("en-IN", { minimumFractionDigits: paise ? 2 : 0, maximumFractionDigits: 2 })}`;
}
