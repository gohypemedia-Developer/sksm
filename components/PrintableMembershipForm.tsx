"use client";

import React from "react";
import { Printer, Download } from "lucide-react";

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

export default function PrintableMembershipForm({ data }: { data: FilledMembershipFormData }) {
  const handlePrint = () => {
    window.print();
  };

  const today = data.date || new Date().toLocaleDateString("en-IN");

  return (
    <div className="space-y-4">
      {/* Action Bar (hidden when printing) */}
      <div className="print:hidden flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E86F1D] hover:bg-[#D25E12] text-white font-bold text-sm uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print Filled Membership Form</span>
        </button>

        <a
          href="/sksm/SKSM-Membership-Form.pdf"
          download="SKSM-Membership-Form.pdf"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-[#FAF3EA] text-[#2B201A] border border-[#D4A359] font-bold text-sm uppercase tracking-wider transition-all"
        >
          <Download className="w-4 h-4 text-[#E86F1D]" />
          <span>Download Blank PDF</span>
        </a>
      </div>

      {/* Print-only isolation CSS */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #sksm-printable-form,
          #sksm-printable-form * {
            visibility: visible !important;
          }
          #sksm-printable-form {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 12mm !important;
            box-shadow: none !important;
            border: 2px solid #8B1E1E !important;
            background: #fff !important;
          }
        }
      `}</style>

      {/* A4 Filled Form Replica */}
      <div
        id="sksm-printable-form"
        className="mx-auto max-w-[820px] bg-white border-2 border-[#8B1E1E] p-5 sm:p-8 text-[#111827] shadow-md text-xs leading-snug"
      >
        {/* Header */}
        <div className="text-center border-b-2 border-[#8B1E1E] pb-3 mb-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#8B1E1E] tracking-wide">
            श्री कृष्ण शरणम् ममः फाउंडेशन
          </h1>
          <p className="text-[11px] font-bold text-[#111827] mt-0.5">PAN NO. ABNCS5259G</p>
          <p className="text-base sm:text-lg font-bold text-[#111827] mt-0.5">दिल्ली का संभ्रांत क्लब</p>
        </div>

        {/* Membership No & Date */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
          <div>
            <span className="font-semibold">Membership No.:</span>{" "}
            <span className="font-mono font-bold border-b border-dotted border-gray-500 px-2">
              {data.membershipNo}
            </span>
          </div>
          <div>
            <span className="font-semibold">Date:</span>{" "}
            <span className="font-bold border-b border-dotted border-gray-500 px-2">{today}</span>
          </div>
        </div>

        <h2 className="text-center text-sm sm:text-base font-extrabold underline tracking-wider mb-3">
          MEMBERSHIP FORM
        </h2>

        {/* Personal Details Table */}
        <table className="w-full border-collapse border border-gray-700 text-xs mb-2">
          <tbody>
            <tr>
              <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50 w-[18%]">Applicant Name</td>
              <td className="border border-gray-700 px-2 py-1.5 font-bold w-[32%]">{data.fullName}</td>
              <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50 w-[18%]">Spouse Name</td>
              <td className="border border-gray-700 px-2 py-1.5 w-[32%]">{data.spouseName || "—"}</td>
            </tr>
            <tr>
              <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50">Date of Birth</td>
              <td className="border border-gray-700 px-2 py-1.5">{data.dob || "—"}</td>
              <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50">Date of Marriage</td>
              <td className="border border-gray-700 px-2 py-1.5">{data.marriageDate || "—"}</td>
            </tr>
            <tr>
              <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50">Residence Address</td>
              <td className="border border-gray-700 px-2 py-1.5">{data.address || "—"}</td>
              <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50">State</td>
              <td className="border border-gray-700 px-2 py-1.5">{data.state || "—"}</td>
            </tr>
            <tr>
              <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50">City</td>
              <td className="border border-gray-700 px-2 py-1.5">{data.district || "—"}</td>
              <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50">Pin Code</td>
              <td className="border border-gray-700 px-2 py-1.5">{data.pincode || "—"}</td>
            </tr>
            <tr>
              <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50">Mobile No.</td>
              <td className="border border-gray-700 px-2 py-1.5 font-mono">{data.phone}</td>
              <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50">Telephone No.</td>
              <td className="border border-gray-700 px-2 py-1.5 font-mono">{data.telephone || "—"}</td>
            </tr>
          </tbody>
        </table>

        <p className="text-[11px] italic mb-3">
          <span className="font-semibold">Documents Required:</span> 1. Aadhaar Card Self &amp; Spouse &nbsp; 2. PAN Card / Voter Id Self &amp; Spouse
        </p>

        {/* Business / Organization Details + Photo Box */}
        <div className="flex flex-col sm:flex-row gap-3 mb-3 items-stretch">
          <div className="flex-1">
            <p className="font-bold italic text-xs mb-1">Business / Organization&apos;s Details:</p>
            <table className="w-full border-collapse border border-gray-700 text-xs">
              <tbody>
                <tr>
                  <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50 w-[34%]">Name of the Organization</td>
                  <td className="border border-gray-700 px-2 py-1.5">{data.orgName || "—"}</td>
                </tr>
                <tr>
                  <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50">Designation in the Organization</td>
                  <td className="border border-gray-700 px-2 py-1.5">{data.orgDesignation || "—"}</td>
                </tr>
                <tr>
                  <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50">Business Address</td>
                  <td className="border border-gray-700 px-2 py-1.5">
                    {data.businessAddress || "—"}
                    {(data.businessCity || data.businessState || data.businessPincode) && (
                      <div className="text-[11px] text-gray-700 mt-0.5">
                        City: {data.businessCity || "—"} | State: {data.businessState || "—"} | Pin: {data.businessPincode || "—"}
                      </div>
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50">Mobile No.</td>
                  <td className="border border-gray-700 px-2 py-1.5 font-mono">{data.businessMobile || "—"}</td>
                </tr>
                <tr>
                  <td className="border border-gray-700 px-2 py-1.5 font-semibold bg-gray-50">Nature of Business Activity</td>
                  <td className="border border-gray-700 px-2 py-1.5">{data.businessNature || "—"}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="w-[120px] h-[145px] border border-gray-700 flex items-center justify-center text-center text-[10px] text-gray-500 shrink-0 self-center sm:self-start overflow-hidden bg-gray-50">
            {data.photoPreview ? (
              <img src={data.photoPreview} alt="Applicant" className="w-full h-full object-cover" />
            ) : (
              <span>Recent Passport Size Photo</span>
            )}
          </div>
        </div>

        {/* Reference By */}
        <table className="w-full border-collapse border border-gray-700 text-xs mb-3">
          <tbody>
            <tr>
              <td className="border border-gray-700 px-2 py-1.5 font-bold bg-gray-50 w-[18%]">Reference By:</td>
              <td className="border border-gray-700 px-2 py-1.5 w-[10%] font-semibold">Name</td>
              <td className="border border-gray-700 px-2 py-1.5 w-[32%]">{data.referenceName || "—"}</td>
              <td className="border border-gray-700 px-2 py-1.5 w-[14%] font-semibold">Mobile No.</td>
              <td className="border border-gray-700 px-2 py-1.5 font-mono">{data.referenceMobile || "—"}</td>
            </tr>
          </tbody>
        </table>

        {/* Membership Type */}
        <p className="font-bold italic text-xs mb-1">Membership Type:</p>
        <table className="w-full border-collapse border border-gray-700 text-xs text-center mb-3">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-700 px-2 py-1">S. No.</th>
              <th className="border border-gray-700 px-2 py-1">Type</th>
              <th className="border border-gray-700 px-2 py-1">Duration</th>
              <th className="border border-gray-700 px-2 py-1">Amount</th>
              <th className="border border-gray-700 px-2 py-1">Required</th>
            </tr>
          </thead>
          <tbody>
            {[
              { no: 1, id: "silver", type: "Membership", amt: "Rs. 1,01,000" },
              { no: 2, id: "gold", type: "Trustee Membership", amt: "Rs. 5,01,000" },
              { no: 3, id: "platinum", type: "Sanrakshak (VVIP)", amt: "Rs. 11,00,000" },
            ].map((row) => {
              const checked = data.planId === row.id;
              return (
                <tr key={row.no} className={checked ? "bg-amber-50 font-bold" : ""}>
                  <td className="border border-gray-700 px-2 py-1">{row.no}</td>
                  <td className="border border-gray-700 px-2 py-1">{row.type}</td>
                  <td className="border border-gray-700 px-2 py-1">Lifetime</td>
                  <td className="border border-gray-700 px-2 py-1">{row.amt}</td>
                  <td className="border border-gray-700 px-2 py-1 text-base">{checked ? "☑" : "☐"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Payment Details */}
        <div className="text-xs space-y-1 mb-3">
          <p className="font-bold italic">Payment Details:</p>
          <p>
            <span className="font-semibold">Bank Name:</span> {data.bankName || "IDFC FIRST BANK / UPI"}{" "}
            &nbsp;|&nbsp; <span className="font-semibold">Branch:</span> {data.bankBranch || "—"}{" "}
            &nbsp;|&nbsp; <span className="font-semibold">UTR / Cheque / DD No.:</span>{" "}
            <span className="font-mono font-bold">{data.utr}</span>{" "}
            &nbsp;|&nbsp; <span className="font-semibold">Date:</span> {data.paymentDate || today}
          </p>
        </div>

        {/* Terms & Conditions */}
        <div className="text-[11px] space-y-0.5 mb-4">
          <p className="font-bold italic underline">Terms &amp; Conditions:</p>
          <p>1. Members can pay the Membership fee in the name of &quot;SIRI KRISHNA SHARNAM MAMAH FOUNDATION&quot; through Demand / Bank Transfer / UPI Scanner. NO CASH PAYMENT ACCEPTED.</p>
          <p>2. Lifetime members will have full voting rights &amp; transferable to any legal heirs.</p>
          <p>3. Honorary members of eminence like civil services / judiciary members / members from forces etc. will get 15 years free membership.</p>
        </div>

        {/* Bank Details + Signature */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-gray-300 pt-3">
          <div className="text-[11px] space-y-0.5">
            <p className="font-bold">BANK DETAILS:</p>
            <p className="font-bold">SHRI KRISHNA SHARNAM MAMAH FOUNDATION</p>
            <p>IDFC FIRST BANK • A/C NO. 68750508504</p>
            <p>IFSC CODE: IDFB0020107 • OKHLA BRANCH</p>
          </div>
          <div className="text-center pt-6">
            <p className="border-t border-gray-700 px-6 pt-1 font-bold text-[11px]">
              (Signature&apos;s of the Applicant)
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-2 border-t-2 border-[#8B1E1E] text-center text-[11px] font-semibold text-[#8B1E1E]">
          +91 8750508506 &nbsp;|&nbsp; D-6/1, Okhla Phase 2, New Delhi-110020 &nbsp;|&nbsp; sksmfoundation@gmail.com
        </div>
      </div>
    </div>
  );
}
