import UploadMake from "@/components/upload-make";
import { getMake } from "@/lib/fetchers";
import { notFound } from "next/navigation";

export default async function Page({
  params,
}: {
  params: {
    id: string;
  };
}) {
  const make = await getMake(params.id);

  if (!make) {
    notFound();
  }
  return <UploadMake make={make} />;
}
