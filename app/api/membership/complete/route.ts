import { NextResponse } from "next/server";
import { z } from "zod";
import { findPlan, formatINR } from "@/lib/donation-config";
import { prisma } from "@/lib/server/prisma";
import { getCurrentUser } from "@/lib/server/user-auth";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/server/rate-limit";
import { FOUNDATION } from "@/lib/site-content";

const completeSchema = z.object({
  planId: z.string().min(1),
  utr: z.string().trim().min(6).max(32),
  donationId: z.string().optional(),
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(10).max(15),
  guardianName: z.string().trim().max(120).optional().default(""),
  gender: z.string().trim().max(30).optional().default(""),
  gotra: z.string().trim().max(40).optional().default(""),
  dob: z.string().trim().max(30).optional().default(""),
  state: z.string().trim().max(60).optional().default(""),
  district: z.string().trim().max(80).optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  pincode: z.string().trim().max(12).optional().default(""),
  occupation: z.string().trim().max(100).optional().default(""),
  occupationDetails: z.string().trim().max(200).optional().default(""),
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
          `UTR / Ref: ${data.utr}`,
          `Guardian: ${data.guardianName || "-"}`,
          `Gotra: ${data.gotra || "-"}`,
          `Location: ${[data.address, data.district, data.state, data.pincode].filter(Boolean).join(", ") || "-"}`,
          `Occupation: ${data.occupation || "-"} ${data.occupationDetails ? `(${data.occupationDetails})` : ""}`,
        ].join("\n"),
      }),
    ]);
  } catch (err) {
    console.warn("[membership/complete] Email notification skipped:", err);
  }
}

export async function POST(request: Request) {
  const limit = await rateLimit("membership-complete", clientIp(request), 10, 10 * 60);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSeconds);

  const body = await request.json().catch(() => null);
  const parsed = completeSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message ?? "Please check all required fields." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const plan = findPlan(data.planId);
  if (!plan) {
    return NextResponse.json({ error: "Selected membership plan not found." }, { status: 400 });
  }

  const user = await getCurrentUser().catch(() => null);
  const tier = plan.id.toUpperCase(); // SILVER, GOLD, PLATINUM

  const addressParts = [
    data.address,
    data.guardianName ? `C/O ${data.guardianName}` : "",
    data.gotra ? `Gotra: ${data.gotra}` : "",
    data.occupation ? `Occ: ${data.occupation}` : "",
    `UTR: ${data.utr}`,
  ].filter(Boolean);

  const member = await prisma.member.create({
    data: {
      name: data.fullName,
      email: data.email,
      phone: data.phone,
      tier,
      status: "INACTIVE", // Pending payment verification by trust office
      role: plan.id === "platinum" ? "Patron" : "Devotee Member",
      address: addressParts.join(" | "),
      city: data.district || null,
      state: data.state || null,
      pincode: data.pincode || null,
      userId: user?.id ?? null,
    },
  });

  await trySendMembershipEmails(data, plan.name, plan.price);

  return NextResponse.json({
    ok: true,
    memberId: member.id,
    planName: plan.name,
    amount: plan.price,
  });
}
