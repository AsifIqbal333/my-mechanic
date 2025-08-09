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
import {
  ActionResponse,
  serviceType,
  TransportData,
  TransportDBData,
} from "@/types";
import { uploadToR2 } from "@/lib/utils";
import { upsertService } from "@/lib/actions/admin";
import { useRouter } from "next/navigation";
import { Service } from "@/prisma/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { serviceTypes } from "@/data";

const allowedMimes = ["png", "image/png"];

export default function UploadService({ service }: { service?: Service }) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState({
    id: service?.id ? service.id : "",
    type: service?.type ? service.type : "",
    name: service?.name ? service.name : "",
    logo: service?.logo ? service.logo : "",
    active: service?.active ? service.active : true,
    order: service?.order ? service.order : 1,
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
    const response: ActionResponse = await uploadToR2(file, "service");

    if (response.success) {
      setData({ ...data, logo: response.link! });
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  async function handleUpsertService() {
    if (!data.type || !data.name || !data.logo) {
      toast.error("Please fill all fields");
      return;
    }

    setLoading(true);

    const response: ActionResponse = await upsertService(data);

    if (response.success) {
      setData({ ...data, id: response.id! });
      router.push("/admin/services");
    } else {
      toast.error(response.message);
    }

    setLoading(false);

    toast.success(`Service ${data.id ? "updated" : "uploaded"} successfully!`);
  }
  return (
    <Section className="mt-3">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-2">
          {data.id ? "Update" : "Upload New"} Service
        </h2>
        <BackLink link={`/admin/services`} />
      </div>
      <div className="flex items-center justify-center md:h-[60vh] mt-8 md:mt-0">
        <Card className="w-full md:w-[500px]">
          <CardHeader>
            <CardTitle className="">
              {data.id ? "Update" : "Create New"} Service
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid w-full max-w-sm items-center gap-1.5 mb-5">
              <Label htmlFor="name">Service Type</Label>
              <Select
                onValueChange={(value) => setData({ ...data, type: value })}
                defaultValue={data.type}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select Service Type" />
                </SelectTrigger>
                <SelectContent>
                  {serviceTypes.map((item: serviceType) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid w-full max-w-sm items-center gap-1.5 mb-5">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                value={data.name}
                onChange={(e) => setData({ ...data, name: e.target.value })}
              />
            </div>
            <div className="grid w-full max-w-sm items-center gap-1.5 mb-5">
              <Label htmlFor="order">Order</Label>
              <Input
                id="name"
                type="number"
                value={data.order}
                onChange={(e) =>
                  setData({ ...data, order: parseInt(e.target.value) })
                }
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
                onClick={handleUpsertService}
                disabled={
                  data.type === "" || data.name === "" || data.logo === ""
                }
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
