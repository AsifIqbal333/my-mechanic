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
import * as XLSX from "xlsx";
import { TransportData, TransportDBData } from "@/types";
import { capitalize, chunk } from "@/lib/utils";
import { addVehicles, truncateTransportDatabase } from "@/lib/actions/common";

const allowedMimes = [
  "csv",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "vnd.ms-excel",
  "xls",
  "xlsx",
  "text/csv",
  "application/csv",
  "text/comma-separated-values",
  "application/excel",
  "application/vnd.msexcel",
  "application/vnd.ms-excel",
];

export default function UploadFile() {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<TransportData[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleChange(event: any) {
    const file = event.target.files[0];
    if (!file) {
      setFile(null);
      toast.error("Please select a file to upload.");
      return;
    }

    if (!allowedMimes.includes(file.type)) {
      toast.error("Invalid file type. Only CSV and Excel files are allowed.");
      return;
    }
    setFile(file);

    setLoading(true);
    await new Promise((resolve, reject) => {
      const fileReader = new FileReader();
      fileReader.readAsArrayBuffer(file);
      fileReader.onload = (e: any) => {
        const bufferArray = e.target.result;
        const wb = XLSX.read(bufferArray, {
          type: "buffer",
        });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data: TransportData[] = XLSX.utils.sheet_to_json(ws);
        setData(data);
        resolve(data);
      };
      fileReader.onerror = (error) => {
        reject(error);
      };
    });

    setLoading(false);
  }

  async function handleFileUpload() {
    if (data.length == 0) {
      toast.error("No data found in the file.");
      return;
    }

    setLoading(true);

    // await truncateTransportDatabase();

    const chunkSize = 1000;
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.slice(i, i + chunkSize);
      // map current chunk to transformed data
      const vehciles: TransportDBData[] = chunk.map((item: TransportData) => {
        return {
          make: capitalize(item.make),
          model: String(item.model),
          year: String(item.year),
          cylinders: item.engine,
          drive: item.drivetrain,
          transmission: item.transmission,
          generation: item.generation,
          generationCode: item.generation_code,
          startYear: String(item.start_year),
          endYear: String(item.end_year),
          category: item.category,
        };
      });

      // Upload the current chunk to the server
      const response = await addVehicles(vehciles);
      if (!response.success) {
        console.error("error for chuck:");
        // console.log(shadeSizes);
        console.error(response.message);
      }
    }

    setLoading(false);

    if (fileRef.current) {
      fileRef.current.value = "";
    }

    toast.success("File uploaded successfully!");
  }
  return (
    <Section className="mt-3">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <h2 className="text-2xl text-theme-blue mb-2">
          Upload New Vehcile File
        </h2>
        <BackLink link={`/admin/vehicles`} />
      </div>
      <div className="flex items-center justify-center md:h-[60vh] mt-8 md:mt-0">
        <Card className="w-full md:w-[500px]">
          <CardHeader>
            <CardTitle className="">Upload Excel/CSV File</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="file">File</Label>
              <Input
                ref={fileRef}
                id="file"
                type="file"
                accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                onChange={handleChange}
              />
            </div>
            <div className="text-center mt-5">
              <Button
                variant="theme-blue"
                onClick={handleFileUpload}
                disabled={data.length == 0}
              >
                Upload
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Section>
  );
}
