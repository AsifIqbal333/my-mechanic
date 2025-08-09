"use client";

import React, { useState } from "react";
import { Wallet } from "@/prisma/client";
import { CreditCard } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Label } from "../ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "../ui/input";
import { toast } from "sonner";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { useRouter } from "next/navigation";
import { ActionResponse } from "@/types";
import { createCheckoutSession } from "@/lib/actions/service";

export default function WalletBalance({ wallet }: { wallet: Wallet }) {
  const [openDialog, setOpenDialog] = useState(false);
  const [amount, setAmount] = useState(0);
  const [loading, setLoading] = useRecoilState(loadingState);
  const router = useRouter();

  const handleSubmit = async () => {
    if (amount < 10) {
      toast.error("Amount should be at least $10");
      return;
    }
    setLoading(true);

    const response: ActionResponse = await createCheckoutSession({
      amount,
      name: "Topup Wallet",
      description: `$${amount} payment for the topup wallet.`,
      type: "topup",
      userId: wallet.userId,
    });

    setLoading(false);

    if (!response.success) {
      toast.error(response.message);
      return;
    }

    setOpenDialog(false);

    toast.success(response.message);
    router.replace(response.link!);
  };

  return (
    <>
      <div className="p-6 rounded-2xl bg-gradient-to-br from-theme-blue to-[#154c85] shadow-xl transition-all duration-500 hover:shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <CreditCard className="w-6 h-6 text-white" />
            <span className="text-white font-medium">Main Wallet </span>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-white/80 text-sm mb-1">Available Balance</p>
          <div className="flex items-baseline space-x-2">
            <span
              className={`text-4xl font-bold text-white transition-all duration-500 scale-100`}
            >
              $
              {Number(wallet.balance).toLocaleString("en-US", {
                minimumFractionDigits: 2,
              })}
            </span>
            {/* <span className="text-sky-300 flex items-center text-sm">
          <ArrowUpRight className="w-4 h-4" />
          2.4%
        </span> */}
          </div>
        </div>

        {/* <div className="grid grid-cols-2 gap-3">
          <button
            className="p-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all duration-300 text-sm font-medium transform hover:-translate-y-1"
            onClick={() => setOpenDialog(true)}
          >
            Add Money
          </button>
        </div> */}
      </div>

      <Dialog open={openDialog}>
        <DialogContent className="gap-3 max-w-xl">
          <DialogTitle>
            <p className="text-center text-x capitalize">Topup Wallet</p>
          </DialogTitle>
          <div className="space-y-3">
            <div className="grid w-full gap-1.5">
              <Label id="amount">Topup Amount (Minimum $10)</Label>
              <Input
                type="number"
                id="amount"
                placeholder="Topup Amount"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                min={10}
              />
            </div>
            <div className="flex flex-wrap items-center gap-5 justify-center !mt-8">
              <Button
                type="button"
                variant="white"
                className="h-9 px-16 text-black bg-white shadow-md"
                onClick={() => setOpenDialog(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="theme-blue"
                className="h-9 px-16"
                onClick={handleSubmit}
              >
                Topup
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
