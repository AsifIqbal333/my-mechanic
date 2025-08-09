"use client";
import React from "react";
import { Button } from "../ui/button";
import { toast } from "sonner";
import DownloadVCard from "./download-vcard";
import { Copy } from "lucide-react";

export default function Refer({
  referralLink,
  hasPhoneNumber,
}: {
  referralLink: string;
  hasPhoneNumber: boolean;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center bg-theme-light-blue rounded max-w-3xl mx-auto">
        <h2 className="text-xl text-theme-blue mt-10">
          Refer Your Friend(s) & Earn!
        </h2>
        <p className="text-base font-medium mt-3">
          Whenever any customer join, you will get 10% whenever he ordered.
        </p>
        <div className="w-[80%] mx-auto bg-white rounded mb-10 mt-10">
          <div className="flex items-center">
            <div className="pl-3 font-medium text-base flex-1">
              {referralLink}
            </div>
            <Button
              // variant="theme-blue"
              // className="px-12"
              variant="outline"
              className="border-0 hover:bg-white"
              onClick={() => {
                navigator?.clipboard?.writeText(referralLink);
                toast.success("Referral code copied to clipboard!");
              }}
            >
              {/* Copy */}
              <Copy />
            </Button>
          </div>
        </div>
      </div>

      <DownloadVCard hasPhoneNumber={hasPhoneNumber} />
    </div>
  );
}
