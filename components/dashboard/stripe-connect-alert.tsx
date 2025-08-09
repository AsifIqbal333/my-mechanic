"use client";

import { loadingState } from "@/atoms/loading";
import { generateOnboardingLink } from "@/lib/actions/mechanic";
import { ActionResponse } from "@/types";
import { ExternalLink, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRecoilState } from "recoil";
import { toast } from "sonner";

export default function StripeConnectAlert({
  mechanicId,
}: {
  mechanicId: string;
}) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const router = useRouter();

  const handleStripeConnect = async () => {
    setLoading(true);

    const response: ActionResponse = await generateOnboardingLink(mechanicId);

    setLoading(false);

    if (!response.success) {
      toast.error(response.message);
      return;
    }

    toast.success(response.message);
    router.replace(response.link!);
  };

  return (
    <div
      className="bg-yellow-50 border border-yellow-200 text-sm text-yellow-800 rounded-lg p-4 dark:bg-yellow-800/10 dark:border-yellow-900 dark:text-yellow-500 mb-3"
      role="alert"
      aria-labelledby="hs-with-description-label"
    >
      <div className="flex items-center justify-between">
        <div className="flex">
          <TriangleAlert className="shrink-0 size-4 mt-0.5" />
          <div className="ms-4">
            <h3
              id="hs-with-description-label"
              className="text-sm font-semibold"
            >
              Not connected with Stripe
            </h3>
            <div className="mt-1 text-sm text-yellow-700">
              You are not still connected your bank account with Stripe yet. You
              would not be able to recieve repairs requests unless you have
              connected your bank account.
            </div>
          </div>
        </div>

        <ExternalLink
          className="shrink-0 size-5 mt-0.5 cursor-pointer"
          onClick={handleStripeConnect}
        />
      </div>
    </div>
  );
}
