"use client";

import { useRecoilState } from "recoil";
import { Button } from "../ui/button";
import { loadingState } from "@/atoms/loading";
import WarningAlert from "./alert";

export default function DownloadVCard({
  hasPhoneNumber,
}: {
  hasPhoneNumber: boolean;
}) {
  const [loading, setLoading] = useRecoilState(loadingState);

  const downloadVCard = () => {
    setLoading(true);

    const link = document.createElement("a");
    link.href = "/api/vcard"; // This triggers the API route
    link.download = "contact.vcf";
    link.click();

    setLoading(false);
  };
  return (
    <div className="max-w-3xl mx-auto">
      {!hasPhoneNumber && (
        <WarningAlert
          heading="Phone Number Required"
          content="Phone number is required to generate your vCard."
          link="/user/my-account"
        />
      )}

      <div className="bg-theme-light-blue rounded p-5">
        <h2 className="text-xl text-theme-blue mt-3 text-center">
          Download Your Referral Contact Card (vCard)
        </h2>
        <p className="text-sm font-medium mt-3">
          This digital contact card includes your name, phone number, and a
          unique referral link tied to your account. You can save it to your
          phone’s contacts and easily share it with others via text, WhatsApp,
          email, or any messaging app.
        </p>
        <p className="text-sm font-medium mt-3">
          When someone saves your contact or clicks your link to make a
          purchase, you’ll earn referral credit or commissions—automatically
          tracked and linked back to you. It’s a quick and professional way to
          promote products you love, earn rewards, and grow your network—whether
          online or in person.
        </p>
        <p className="text-sm font-medium mt-3">
          Keep your vCard handy and start sharing today!
        </p>
        <div className="text-center mb-5 mt-5">
          {hasPhoneNumber && (
            <Button
              variant="theme-blue"
              size="sm"
              onClick={downloadVCard}
              disabled={loading}
            >
              Download My vCard
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
