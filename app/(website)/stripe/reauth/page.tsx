import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { Stripe } from "@/prisma/client";
// import { createAccountLink, generateLoginLink } from "@/lib/actions/stripe";
import { createAccountLink } from "@/lib/actions/stripe";
import { ActionResponse } from "@/types";

const StripeReAuthorize = async () => {
  const session = await getSession();
  if (!session?.user) {
    redirect("/");
  }

  // Get user stripe account information from db
  const stripe = await prisma.stripe.findUnique({
    where: {
      userId: session.user.id,
    },
  });

  if (!stripe) {
    redirect("/");
  }

  // If user is already onboarded, redirect to login link
  // if (stripe.onBoarding) {
  //   const response: ActionResponse = await generateLoginLink(stripe.accountId);

  //   if (response.success) {
  //     redirect(response.link!);
  //   } else {
  //     redirect("/");
  //   }
  // } else {
  //   // If user is not onboarded, create account link
  //   const accountLink = await createAccountLink(stripe.accountId);

  //   redirect(accountLink.url);
  // }
  const accountLink = await createAccountLink(stripe.accountId);

  redirect(accountLink.url);

  return;
};

export default StripeReAuthorize;
