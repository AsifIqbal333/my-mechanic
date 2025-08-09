import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Section from "@/components/website/section";
import BackLink from "@/components/back-link";
import { estimateFee, isOwnerMechanic } from "@/lib/utils";
import Estimate from "@/components/dashboard/estimate";
import {
  fetchMakes,
  getMechanic,
  getMechanicSchedule,
  getUser,
  getUserWallet,
} from "@/lib/fetchers";
import { Make, Mechanic, User, Wallet, WorkingSchedule } from "@/prisma/client";
import WarningAlert from "@/components/dashboard/alert";

export default async function Page() {
  const session = await getSession();
  if (!session?.user || session.user.role !== "garage") {
    redirect("/login");
  }

  const isOwner = isOwnerMechanic(session.user.id);
  const wallet = (await getUserWallet(session.user.id)) as Wallet;
  const mechanic = (await getMechanic(session.user.id)) as Mechanic;
  // const hourlyRate = mechanic.hourlyRate ? Number(mechanic.hourlyRate) : null;
  const hourlyRate = null;
  const serviceFee = estimateFee();
  const walletBalance = wallet ? Number(wallet.balance) : 0;
  // cehck mechanic has enough balance in the wallet to pay for service fee for creating estimate
  const enoughBalance = walletBalance >= serviceFee;
  const showBalanceAlert = !enoughBalance && !isOwner ? true : false;

  const makes: Make[] = await fetchMakes();

  const schedules: WorkingSchedule[] = await getMechanicSchedule(
    session.user.id
  );

  return (
    <Section className="mt-2">
      {showBalanceAlert && (
        <WarningAlert
          heading="Insufficient Balance"
          content={`You have insufficient balance in your wallet. You required $${serviceFee} to create estimate. Please topup your wallet to pay.`}
          link="/mechanic/wallet"
        />
      )}
      {!hourlyRate && (
        <WarningAlert
          heading="Hourly Rate Not Set Yet"
          content="You have not set yet your hourly rate for repair jobs. Please set your hourly rate in order to create a estimate for repair jobs."
          link="/mechanic/hourly-rate"
        />
      )}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg md:text-xl text-theme-blue">Create Estimate</h2>
        <BackLink link="/mechanic/direct-estimates" />
      </div>

      <Estimate
        type="direct"
        isMechanic={true}
        isOwner={isOwner}
        canCreateEstimate={!showBalanceAlert}
        estimate={null}
        labourTime={""}
        service={null}
        mechanicId={session.user.id}
        role={"mechanic"}
        hourlyRate={hourlyRate}
        makes={makes}
        schedules={schedules}
      />
    </Section>
  );
}
