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

  const estimator = await getEstimatorOfMechanic(service.mechanicId);
  const messages = await getMessages(service.id, "upload-estimate");
  const chatProps = {
    userId: service.mechanicId,
    estimateRequestId: "",
    uploadEstimateId: service.id,
    senderId: service.mechanicId,
    receiverId: estimator?.userId!,
    name: session.user.name,
    messages,
    isAdmin: true,
    sender: "",
  };

  return (
    <EstimateRequest service={service} chatProps={chatProps} role="admin" />
  );
}
