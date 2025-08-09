import {
  getEstimatorOfMechanic,
  getMessages,
  getUploadedEstimateRequest,
} from "@/lib/fetchers";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { EstimateWithRelation } from "@/types";
import EstimateRequest from "@/components/dashboard/estimate-request";

export default async function page({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const service: EstimateWithRelation = await getUploadedEstimateRequest(
    params.id
  );

  if (!service) {
    notFound();
  }

  return <EstimateRequest service={service} showChat={false} role="customer" />;
}
