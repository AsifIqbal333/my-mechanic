import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { retreiveAccount } from "@/lib/actions/stripe";
import { revalidateTag } from "next/cache";

const StripeOnBoarded = async () => {
  const session = await getSession();
  if (!session?.user) {
    redirect("/");
  }

  // Get stripe account information from db
  const stripe = await prisma.stripe.findUnique({
    where: {
      userId: session.user.id,
    },
  });

  if (!stripe) {
    redirect("/");
  }

  // If user is already onboarded, redirect to login link
  if (stripe.onBoarding) {
    redirect("/mechanic/estimate-requests");
  }

  try {
    // Retrieve the user's Stripe account and check if they have finished onboarding
    const account = await retreiveAccount(stripe.accountId);

    // User has successfully completed onboarding and connected bank account, update user record in databse
    if (account.details_submitted && account.charges_enabled) {
      await prisma.stripe.update({
        where: {
          userId: session.user.id,
        },
        data: {
          onBoarding: true,
        },
      });

      revalidateTag(`${session.user.id}-stripe`);
    }
  } catch (error: any) {
    console.log("Error retrieving account details from stripe");

    // unable to find user record through account id from stripe
    redirect("/");
  }

  redirect("/mechanic/estimate-requests");

  return;
};

export default StripeOnBoarded;
