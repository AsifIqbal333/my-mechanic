import {
  getEstimatorOfMechanic,
  getMechanic,
  getMessages,
  getUploadedEstimateRequest,
  getUser,
} from "@/lib/fetchers";
import { notFound } from "next/navigation";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { UploadEstimateWithRelation } from "@/types";
import EstimateRequest from "@/components/dashboard/estimate-request";
import { Mechanic, User } from "@/prisma/client";
import { capitalize } from "@/lib/utils";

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

  const service: UploadEstimateWithRelation = await getUploadedEstimateRequest(
    params.id
  );

  if (!service) {
    notFound();
  }

  const estimator = await getEstimatorOfMechanic(service.mechanicId);
  const messages = await getMessages(service.id, "upload-estimate");
  const chatProps = {
    userId: session.user.id,
    estimateRequestId: "",
    uploadEstimateId: service.id,
    senderId: service.mechanicId,
    receiverId: estimator?.userId!,
    name: session.user.name,
    messages,
    sender: "mechanic",
  };

  const mechanic = (await getMechanic(session.user.id)) as Mechanic;

  return (
    <EstimateRequest
      service={service}
      mechanicId={session.user.id}
      chatProps={chatProps}
      role="mechanic"
      hourlyRate={mechanic.hourlyRate ? Number(mechanic.hourlyRate) : null}
    />
  );
}
