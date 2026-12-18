import { readFile } from "node:fs/promises";
import path from "node:path";
import { requireAdminApi } from "@/lib/server/auth";
import { prisma } from "@/lib/server/prisma";
import { fillMembershipPdfBytes, type FilledMembershipFormData } from "@/lib/filled-membership-pdf";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdminApi(request);
  if (admin instanceof Response) return admin;

  const { id } = await params;
  const member = await prisma.member.findUnique({ where: { id } });
  if (!member) {
    return new Response("Member not found.", { status: 404 });
  }

  let parsed: Partial<FilledMembershipFormData> = {};
  if (member.address?.startsWith("SKSM_FORM::")) {
    try {
      parsed = JSON.parse(member.address.slice("SKSM_FORM::".length));
    } catch {
      parsed = {};
    }
  }

  const tierToPlanId =
    member.tier === "PLATINUM" ? "platinum" : member.tier === "GOLD" ? "gold" : "silver";

  const formData: FilledMembershipFormData = {
    membershipNo: member.id,
    date: new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata" }).format(member.createdAt),
    planId: parsed.planId || tierToPlanId,
    utr: parsed.utr || "-",
    fullName: parsed.fullName || member.name,
    spouseName: parsed.spouseName || "",
    dob: parsed.dob || "",
    marriageDate: parsed.marriageDate || "",
    address: parsed.address || (member.address?.startsWith("SKSM_FORM::") ? "" : member.address || ""),
    district: parsed.district || member.city || "",
    state: parsed.state || member.state || "",
    pincode: parsed.pincode || member.pincode || "",
    phone: parsed.phone || member.phone || "",
    telephone: parsed.telephone || "",
    email: parsed.email || member.email || "",
    photoPreview: member.photoUrl || "",
    orgName: parsed.orgName || "",
    orgDesignation: parsed.orgDesignation || "",
    businessAddress: parsed.businessAddress || "",
    businessCity: parsed.businessCity || "",
    businessState: parsed.businessState || "",
    businessPincode: parsed.businessPincode || "",
    businessMobile: parsed.businessMobile || "",
    businessNature: parsed.businessNature || "",
    referenceName: parsed.referenceName || "",
    referenceMobile: parsed.referenceMobile || "",
    bankName: parsed.bankName || "",
    bankBranch: parsed.bankBranch || "",
    paymentDate: parsed.paymentDate || "",
  };

  const templatePath = path.join(process.cwd(), "public", "sksm", "SKSM-Membership-Form.pdf");
  const templateBytes = await readFile(templatePath);
  const pdfBytes = await fillMembershipPdfBytes(templateBytes, formData);

  const url = new URL(request.url);
  const isDownload = url.searchParams.get("download") === "1";
  const safeName = (member.name || "Member").replace(/[^a-zA-Z0-9_-]+/g, "-");

  return new Response(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${isDownload ? "attachment" : "inline"}; filename="SKSM-Form-${safeName}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
