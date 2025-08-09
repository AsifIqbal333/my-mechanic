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

  const messages = await getMessages(service.id, "upload-estimate");
  const chatProps = {
    userId: session.user.id,
    estimateRequestId: "",
    uploadEstimateId: service.id,
    senderId: session.user.id,
    receiverId: service.mechanicId!,
    name: session.user.name,
    messages,
    sender: "estimator",
  };

  return (
    <EstimateRequest service={service} chatProps={chatProps} role="estimator" />
  );
}
