import GetEstimate from "@/components/website/pages/get-estimate";
import { fetchServices, getSettingByKey } from "@/lib/fetchers";
import { ServiceWithQuestion } from "@/types";

export default async function Page({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const service = searchParams?.service as string;
  const services: ServiceWithQuestion[] = await fetchServices(
    "estimate-service",
    true
  );
  const copyEmail = await getSettingByKey("copy-email");

  return (
    <GetEstimate
      service={service}
      services={services}
      emails={copyEmail ? copyEmail.value : ""}
    />
  );
}
