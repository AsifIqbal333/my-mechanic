"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { toast } from "sonner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useRouter } from "next/navigation";
import { ActionResponse } from "@/types";
import { useState } from "react";
import { estimatePayout } from "@/lib/actions/service";

interface PageProps {
  open: boolean;
  onClose: () => void;
  acceptedPrice: number;
  walletBalance: number;
  estimateId: string;
  userId: string;
}

export default function PaymentDialog({
  open,
  onClose,
  acceptedPrice,
  walletBalance,
  estimateId,
  userId,
}: PageProps) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [paymentMethod, setpaymentMethod] = useState("");
  const router = useRouter();

  // 2. Define a submit handler.
  async function onSubmit() {
    if (!paymentMethod) {
      return toast.error("Please select a payment method");
    }

    setLoading(true);

    const response: ActionResponse = await estimatePayout(
      estimateId,
      paymentMethod as "wallet" | "both" | "card",
      userId
    );

    setLoading(false);

    if (response.success) {
      toast.success(response.message);

      if (paymentMethod !== "wallet") {
        router.replace(response.link!);
      }
    } else {
      toast.error(response.message);
    }

    onClose();
  }

  return (
    <Dialog open={open}>
      <DialogContent className="gap-3 max-w-xl">
        <DialogTitle>
          <p className="text-center text-x capitalize">Choose Payment Method</p>
        </DialogTitle>
        <div className="space-y-3">
          <ToggleGroup
            type="single"
            variant="outline"
            className="flex flex-col gap-2"
          >
            <ToggleGroupItem
              value="bold"
              aria-label="Toggle Wallet"
              disabled={walletBalance < acceptedPrice}
              onClick={() => setpaymentMethod("wallet")}
            >
              Wallet Balance: ${walletBalance}
            </ToggleGroupItem>
            <ToggleGroupItem
              value="italic"
              aria-label="Toggle Both"
              disabled={walletBalance == 0}
              onClick={() => setpaymentMethod("both")}
            >
              Wallet and Card Payment
            </ToggleGroupItem>
            <ToggleGroupItem
              value="strikethrough"
              aria-label="Toggle Card Payment"
              onClick={() => setpaymentMethod("card")}
            >
              Card Payment
            </ToggleGroupItem>
          </ToggleGroup>
          <div className="flex flex-wrap items-center gap-5 justify-center !mt-8">
            <Button
              type="button"
              variant="white"
              className="h-9 px-16 text-black bg-white shadow-md"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="theme-blue"
              className="h-9 px-16"
              onClick={onSubmit}
            >
              Confirm Payment
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
