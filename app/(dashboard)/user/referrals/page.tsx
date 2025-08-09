import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import Referral from "@/components/dashboard/referral";
import { Transaction, User, Wallet } from "@/prisma/client";
import {
  getUser,
  getUserReferrals,
  getUserTransactions,
  getUserWallet,
} from "@/lib/fetchers";

export default async function Referrals({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  console.log(searchParams);

  const user = (await getUser(session.user.id)) as User;

  const referralLink =
    process.env.BASE_URL! + `/?refer=${session.user.referralCode!}`;

  const wallet: Wallet = await getUserWallet(session.user.id);
  const referrals: User[] = await getUserReferrals(session.user.id);
  const transactions: Transaction[] = await getUserTransactions(
    session.user.id
  );

  return (
    <Section>
      {/* <h2 className="text-2xl text-theme-blue mb-5">Referral</h2> */}
      <Referral
        wallet={wallet}
        referralLink={referralLink}
        referrals={referrals}
        transactions={transactions}
        hasPhoneNumber={user.phone ? true : false}
        tab={searchParams?.tab as string}
      />
    </Section>
  );
}
