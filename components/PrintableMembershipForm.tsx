"use client";

import React, { useEffect, useState } from "react";
import { Printer, Download, Loader2 } from "lucide-react";
import {
  fillMembershipPdfBytes,
  type FilledMembershipFormData,
} from "@/lib/filled-membership-pdf";

export type { FilledMembershipFormData };

async function buildFilledPdfUrl(data: FilledMembershipFormData): Promise<string> {
  const res = await fetch("/sksm/SKSM-Membership-Form.pdf");
  const existingPdfBytes = await res.arrayBuffer();
  const pdfBytes = await fillMembershipPdfBytes(existingPdfBytes, data);
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
  return URL.createObjectURL(blob);
}

export default function PrintableMembershipForm({ data }: { data: FilledMembershipFormData }) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let url: string | null = null;
    let active = true;

    buildFilledPdfUrl(data)
      .then((generatedUrl) => {
        if (!active) {
          URL.revokeObjectURL(generatedUrl);
          return;
        }
        url = generatedUrl;
        setPdfUrl(generatedUrl);
      })
      .catch(() => {
        if (active) setError("Could not render filled PDF preview.");
      });

    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [data]);

  const handlePrint = () => {
    if (!pdfUrl) return;
    const win = window.open(pdfUrl, "_blank");
    if (win) {
      win.addEventListener("load", () => {
        win.focus();
        win.print();
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handlePrint}
          disabled={!pdfUrl}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E86F1D] hover:bg-[#D25E12] disabled:opacity-60 text-white font-bold text-sm uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print Filled Membership Form</span>
        </button>

        {pdfUrl && (
          <a
            href={pdfUrl}
            download={`SKSM-Membership-${data.fullName.replace(/\s+/g, "-") || "Form"}.pdf`}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2B201A] hover:bg-[#1a130f] text-white font-bold text-sm uppercase tracking-wider shadow-sm transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download Filled PDF</span>
          </a>
        )}

        <a
          href="/sksm/SKSM-Membership-Form.pdf"
          download="SKSM-Membership-Form.pdf"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-[#FAF3EA] text-[#2B201A] border border-[#D4A359] font-bold text-sm uppercase tracking-wider transition-all"
        >
          <Download className="w-4 h-4 text-[#E86F1D]" />
          <span>Download Blank PDF</span>
        </a>
      </div>

      {/* Exact PDF Preview */}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-center text-sm text-red-700">
          {error}
        </div>
      )}

      {!pdfUrl && !error && (
        <div className="flex items-center justify-center gap-2 py-16 text-sm font-semibold text-[#6B7280]">
          <Loader2 className="w-5 h-5 animate-spin text-[#E86F1D]" />
          <span>Generating your exact SKSM PDF Form...</span>
        </div>
      )}

      {pdfUrl && (
        <div className="mx-auto max-w-[820px] w-full aspect-[595/842] rounded-2xl overflow-hidden border border-[#E7D8C8] shadow-lg bg-white">
          <iframe
            src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=0&view=Fit`}
            title="Filled SKSM Membership Form PDF"
            className="w-full h-full border-0 bg-white scale-[1.025] origin-center"
          />
        </div>
      )}
    </div>
  );
}
