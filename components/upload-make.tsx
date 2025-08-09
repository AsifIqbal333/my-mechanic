"use client";

import BackLink from "@/components/back-link";
import Section from "@/components/website/section";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRef, useState } from "react";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { toast } from "sonner";
import { ActionResponse, TransportData, TransportDBData } from "@/types";
import { uploadToR2 } from "@/lib/utils";
import { upsertMake } from "@/lib/actions/admin";
import { useRouter } from "next/navigation";
import { Make } from "@/prisma/client";

const allowedMimes = ["png", "image/png"];

export default function UploadMake({ make }: { make?: Make }) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState({
    id: make?.id ? make.id : "",
    name: make?.name ? make.name : "",
    logo: make?.logo ? make.logo : "",
    active: make?.active ? make.active : true,
  });
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function handleUploadFile(event: any) {
    const file = event.target.files[0];
    if (!file) {
      setFile(null);
      toast.error("Please select a file to upload.");
      return;
    }

    if (!allowedMimes.includes(file.type)) {
      toast.error("Invalid file type. Only PNG files are allowed.");
      return;
    }
    setLoading(true);

    // upload image to server
    const response: ActionResponse = await uploadToR2(file, "make");

    if (response.success) {
      setData({ ...data, logo: response.link! });
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  async function handleUpsertMake() {
    if (!data.name || !data.logo) {
      toast.error("Please fill all fields");
      return;
    }

    setLoading(true);

    const response: ActionResponse = await upsertMake(data);

    if (response.success) {
      setData({ ...data, id: response.id! });
      router.push("/admin/makes");
    } else {
      toast.error(response.message);
    }

    setLoading(false);

    toast.success(`Make ${data.id ? "updated" : "uploaded"} successfully!`);
  }
  return (
    <Section className="mt-3">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-2">
          {data.id ? "Update" : "Upload New"} Brand/Make
        </h2>
        <BackLink link={`/admin/makes`} />
      </div>
      <div className="flex items-center justify-center md:h-[60vh] mt-8 md:mt-0">
        <Card className="w-full md:w-[500px]">
          <CardHeader>
            <CardTitle className="">
              {data.id ? "Update" : "Create New"} Brand/Make
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid w-full max-w-sm items-center gap-1.5 mb-5">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                value={data.name}
                onChange={(e) => setData({ ...data, name: e.target.value })}
              />
            </div>
            <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="file">Logo</Label>
              <Input
                ref={fileRef}
                id="file"
                type="file"
                accept=".png,image/png"
                onChange={handleUploadFile}
              />
            </div>
            <div className="text-center mt-5">
              <Button
                variant="theme-blue"
                onClick={handleUpsertMake}
                disabled={data.name === "" || data.logo === ""}
              >
                Save
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Section>
  );
}
