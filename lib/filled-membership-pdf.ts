import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface FilledMembershipFormData {
  membershipNo: string;
  date: string;
  planId: string;
  utr: string;
  fullName: string;
  spouseName: string;
  dob: string;
  marriageDate: string;
  address: string;
  district: string;
  state: string;
  pincode: string;
  phone: string;
  telephone: string;
  email: string;
  photoPreview: string;
  orgName: string;
  orgDesignation: string;
  businessAddress: string;
  businessCity: string;
  businessState: string;
  businessPincode: string;
  businessMobile: string;
  businessNature: string;
  referenceName: string;
  referenceMobile: string;
  bankName: string;
  bankBranch: string;
  paymentDate: string;
}

function decodeBase64Bytes(base64: string): Uint8Array {
  if (typeof Buffer !== "undefined") {
    return Uint8Array.from(Buffer.from(base64, "base64"));
  }
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

export async function fillMembershipPdfBytes(
  templateBytes: ArrayBuffer | Uint8Array,
  data: FilledMembershipFormData
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(templateBytes);
  const page = doc.getPage(0);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const draw = (text: string | undefined, x: number, y: number, size = 9, isBold = false) => {
    const clean = (text ?? "").trim();
    if (!clean) return;
    page.drawText(clean.slice(0, 48), {
      x,
      y,
      size,
      font: isBold ? bold : font,
      color: rgb(0.08, 0.08, 0.12),
    });
  };

  const today = data.date || new Date().toLocaleDateString("en-IN");

  // Membership No & Date (above dotted lines)
  draw(data.membershipNo, 130, 723, 8.5, true);
  draw(today, 484, 723, 8.5, true);

  // Personal Details
  draw(data.fullName, 150, 674, 9, true);
  draw(data.spouseName, 428, 674, 9);
  draw(data.dob, 150, 655, 9);
  draw(data.marriageDate, 428, 655, 9);
  draw(data.address, 150, 636, 8);
  draw(data.state, 428, 636, 9);
  draw(data.district, 150, 617, 9);
  draw(data.pincode, 428, 617, 9);
  draw(data.phone, 150, 598, 9);
  draw(data.telephone, 428, 598, 9);

  // Passport Photo aligned flush inside "Recent Passport Size Photo" box
  if (data.photoPreview && data.photoPreview.startsWith("data:image/")) {
    try {
      const base64 = data.photoPreview.split(",")[1];
      const imgBytes = decodeBase64Bytes(base64);
      const embedded = data.photoPreview.includes("image/png")
        ? await doc.embedPng(imgBytes)
        : await doc.embedJpg(imgBytes);
      page.drawImage(embedded, {
        x: 466.5,
        y: 495.5,
        width: 73,
        height: 87,
      });
    } catch {
      // ignore unsupported photo format
    }
  }

  // Business / Organization Details
  draw(data.orgName, 208, 522, 9, true);
  draw(data.orgDesignation, 208, 503, 9);
  draw(data.businessAddress, 208, 485, 8);
  draw(data.businessCity, 252, 463, 8.5);
  draw(data.businessState, 368, 463, 8.5);
  draw(data.businessPincode, 477, 463, 8.5);
  draw(data.businessMobile, 208, 442, 9);
  draw(data.businessNature, 208, 422, 9);

  // Reference By
  draw(data.referenceName, 195, 395, 9);
  draw(data.referenceMobile, 438, 395, 9);

  // Membership Type Vector Checkmark (✓) centered inside the square box
  const boxCenterY = data.planId === "silver" ? 336 : data.planId === "gold" ? 318 : 300;
  const cx = 449;
  page.drawLine({
    start: { x: cx - 3.2, y: boxCenterY + 0.1 },
    end: { x: cx - 0.5, y: boxCenterY - 3.0 },
    thickness: 2.0,
    color: rgb(0.08, 0.45, 0.18),
  });
  page.drawLine({
    start: { x: cx - 0.5, y: boxCenterY - 3.0 },
    end: { x: cx + 3.8, y: boxCenterY + 3.2 },
    thickness: 2.0,
    color: rgb(0.08, 0.45, 0.18),
  });

  // Payment Details (sitting cleanly above the dotted lines)
  draw(data.bankName || "IDFC / UPI", 112, 254, 8);
  draw(data.bankBranch || "-", 226, 254, 8);
  draw(data.utr, 378, 254, 8.5, true);
  draw(data.paymentDate || today, 486, 254, 8);

  return doc.save();
}
