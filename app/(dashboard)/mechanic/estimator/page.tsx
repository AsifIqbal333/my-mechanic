import Section from "@/components/website/section";
import React from "react";
import { getSession } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { getEstimator } from "@/lib/fetchers";
import { Estimator } from "@/types";
import { EstimatorForm } from "@/components/forms/estimator";

export default async function page() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  // if mechanic cannot use estimator
  if (!session.user.canHaveEstimator) {
    notFound();
  }

  let estimator: Estimator = {
    id: "",
    mechanicId: session.user.id,
    name: "",
    email: "",
    phone: "",
  };

  const data = await getEstimator(session.user.id);

  if (data) {
    estimator = {
      id: data.id,
      mechanicId: data.mechanicId,
      name: data.user.name,
      email: data.user.email,
      phone: data.user.phone,
    };
  }

  return (
    <Section className="mt-3">
      <h2 className="text-2xl text-theme-blue mb-2">Estimator</h2>

      <div className="max-w-3xl">
        <EstimatorForm {...estimator} />
      </div>
    </Section>
  );
}
