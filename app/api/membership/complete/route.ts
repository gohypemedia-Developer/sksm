import { NextResponse, after } from "next/server";
import { z } from "zod";
import { findPlan, formatINR } from "@/lib/donation-config";
import { FOUNDATION } from "@/lib/site-content";

const completeSchema = z.object({
  planId: z.string().min(1),
  utr: z.string().trim().min(6).max(32),
  donationId: z.string().optional(),
  fullName: z.string().trim().min(2).max(120),
  spouseName: z.string().trim().max(120).optional().default(""),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(10).max(15),
  telephone: z.string().trim().max(20).optional().default(""),
  dob: z.string().trim().max(30).optional().default(""),
  marriageDate: z.string().trim().max(30).optional().default(""),
  state: z.string().trim().max(60).optional().default(""),
  district: z.string().trim().max(80).optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  pincode: z.string().trim().max(12).optional().default(""),
  orgName: z.string().trim().max(150).optional().default(""),
  orgDesignation: z.string().trim().max(120).optional().default(""),
  businessAddress: z.string().trim().max(300).optional().default(""),
  businessCity: z.string().trim().max(80).optional().default(""),
  businessState: z.string().trim().max(60).optional().default(""),
  businessPincode: z.string().trim().max(12).optional().default(""),
  businessMobile: z.string().trim().max(20).optional().default(""),
  businessNature: z.string().trim().max(150).optional().default(""),
  referenceName: z.string().trim().max(120).optional().default(""),
  referenceMobile: z.string().trim().max(20).optional().default(""),
  bankName: z.string().trim().max(120).optional().default(""),
  bankBranch: z.string().trim().max(120).optional().default(""),
  paymentDate: z.string().trim().max(30).optional().default(""),
  photoPreview: z.string().max(400_000).optional().default(""),
});

async function trySendMembershipEmails(data: z.infer<typeof completeSchema>, planName: string, price: number) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return;

  try {
    const nodemailer = (await import("nodemailer")).default;
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user, pass },
    });

    const from = process.env.SMTP_FROM || user;
    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || FOUNDATION.email;

    await Promise.allSettled([
      transporter.sendMail({
        from,
        to: data.email,
        subject: `SKSM Foundation Membership Application Received (${formatINR(price)})`,
        text: [
          `Jai Shri Krishna ${data.fullName},`,
          "",
          `Thank you for completing your ${planName} (${formatINR(price)}) application with Shri Krishnam Sharnam Mamah Foundation.`,
          `Reference / UTR: ${data.utr}`,
          data.donationId ? `Donation Ref ID: ${data.donationId}` : "",
          "",
          "Our trust office will verify your payment and send your official Membership Certificate & Pass.",
          `For any help, contact ${FOUNDATION.phone} or ${FOUNDATION.email}.`,
        ]
          .filter(Boolean)
          .join("\n"),
      }),
      transporter.sendMail({
        from,
        to: adminEmail,
        subject: `New Membership Lead: ${data.fullName} — ${formatINR(price)}`,
        text: [
          `Name: ${data.fullName}`,
          `Phone: ${data.phone}`,
          `Email: ${data.email}`,
          `Plan: ${planName} (${formatINR(price)})`,
          `UTR / Cheque / DD: ${data.utr}`,
          `Spouse: ${data.spouseName || "-"} | DOB: ${data.dob || "-"} | Marriage Date: ${data.marriageDate || "-"}`,
          `Location: ${[data.address, data.district, data.state, data.pincode].filter(Boolean).join(", ") || "-"}`,
          `Org: ${data.orgName || "-"} (${data.orgDesignation || "-"}) — ${data.businessNature || "-"}`,
          `Reference: ${data.referenceName || "-"} (${data.referenceMobile || "-"})`,
        ].join("\n"),
      }),
    ]);
  } catch (err) {
    console.warn("[membership/complete] Email notification skipped:", err);
  }
}

export async function POST(request: Request) {
  try {
    const { clientIp, rateLimit, tooManyRequests } = await import("@/lib/server/rate-limit");
    const limit = await rateLimit("membership-complete", clientIp(request), 10, 10 * 60);
    if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds);
  } catch {
    // Skip rate limit if DB/env is not configured locally
  }

  const body = await request.json().catch(() => null);
  const parsed = completeSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue?.path?.length ? `${issue.path.join(".")}: ` : "";
    return NextResponse.json(
      { error: `${field}${issue?.message ?? "Please check all required fields."}` },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const plan = findPlan(data.planId);
  if (!plan) {
    return NextResponse.json({ error: "Selected membership plan not found." }, { status: 400 });
  }

  const tier = plan.id.toUpperCase(); // SILVER, GOLD, PLATINUM

  const formSnapshot = {
    planId: data.planId,
    utr: data.utr,
    fullName: data.fullName,
    spouseName: data.spouseName,
    dob: data.dob,
    marriageDate: data.marriageDate,
    address: data.address,
    district: data.district,
    state: data.state,
    pincode: data.pincode,
    phone: data.phone,
    telephone: data.telephone,
    email: data.email,
    orgName: data.orgName,
    orgDesignation: data.orgDesignation,
    businessAddress: data.businessAddress,
    businessCity: data.businessCity,
    businessState: data.businessState,
    businessPincode: data.businessPincode,
    businessMobile: data.businessMobile,
    businessNature: data.businessNature,
    referenceName: data.referenceName,
    referenceMobile: data.referenceMobile,
    bankName: data.bankName,
    bankBranch: data.bankBranch,
    paymentDate: data.paymentDate,
  };

  const year = new Date().getFullYear();
  let memberId = `SKSM-${year}-${String(Math.floor(1000 + Math.random() * 9000))}`;
  let userId: string | null = null;
  try {
    const [{ getCurrentUser }, { prisma }] = await Promise.all([
      import("@/lib/server/user-auth"),
      import("@/lib/server/prisma"),
    ]);

    const [user, total] = await Promise.all([
      getCurrentUser().catch(() => null),
      prisma.member.count(),
    ]);
    userId = user?.id ?? null;

    const candidate = `SKSM-${year}-${String(total + 1).padStart(4, "0")}`;
    const createPayload = {
      name: data.fullName,
      email: data.email,
      phone: data.phone,
      tier,
      status: "INACTIVE" as const, // Pending payment verification by trust office
      role: plan.id === "platinum" ? "Patron" : "Devotee Member",
      address: `SKSM_FORM::${JSON.stringify(formSnapshot)}`,
      city: data.district || null,
      state: data.state || null,
      pincode: data.pincode || null,
      photoUrl: data.photoPreview || null,
      userId,
    };

    try {
      const member = await prisma.member.create({
        data: { id: candidate, ...createPayload },
      });
      memberId = member.id;
    } catch {
      // Fallback to random ID if candidate collided
      const member = await prisma.member.create({
        data: { id: memberId, ...createPayload },
      });
      memberId = member.id;
    }
  } catch (err) {
    console.warn("[membership/complete] DB write skipped/failed:", err);
  }

  // Send confirmation & lead emails in the background so form submit responds immediately
  after(() =>
    trySendMembershipEmails(data, plan.name, plan.price).catch((err) =>
      console.warn("[membership/complete] Background email failed:", err)
    )
  );

  return NextResponse.json({
    ok: true,
    memberId,
    planName: plan.name,
    amount: plan.price,
  });
}
