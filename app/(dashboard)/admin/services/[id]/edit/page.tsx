import UploadService from "@/components/upload-service";
import { getService } from "@/lib/fetchers";
import { notFound } from "next/navigation";

export default async function EditService({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const service = await getService(params.id);

  if (!service) {
    notFound();
  }
  return <UploadService service={service} />;
}
