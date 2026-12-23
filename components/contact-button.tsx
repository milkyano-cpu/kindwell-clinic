"use client";
import { useState } from "react";
import { Mail, Phone } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const PHONE_DISPLAY = "03 9989 6930";
const PHONE_TEL = "tel:0399896930";
const EMAIL = "clinic@kindwell.com.au";

// Klein (16 Dec call): phones dial straight away; desktop shows the number and email instead
export function ContactButton({ className, children }: { className?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  const onClick = (e: React.MouseEvent) => {
    if (window.matchMedia("(pointer: coarse)").matches) return; // touch device: let the tel: link dial
    e.preventDefault();
    setOpen(true);
  };

  return (
    <>
      <a href={PHONE_TEL} onClick={onClick} className={className}>
        {children}
      </a>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Speak to our team</DialogTitle>
            <DialogDescription>Call or email Kindwell Clinic.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <a
              href={PHONE_TEL}
              className="flex items-center gap-3 rounded-xl border border-[#6E78FF]/30 px-4 py-3 text-lg text-[#1F2937] transition-colors hover:bg-[#6E78FF]/10"
            >
              <Phone className="h-5 w-5 text-[#6E78FF]" />
              {PHONE_DISPLAY}
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="flex items-center gap-3 rounded-xl border border-[#6E78FF]/30 px-4 py-3 text-lg text-[#1F2937] transition-colors hover:bg-[#6E78FF]/10"
            >
              <Mail className="h-5 w-5 text-[#6E78FF]" />
              {EMAIL}
            </a>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
