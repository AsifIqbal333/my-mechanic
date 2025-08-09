"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Make, Service } from "@/prisma/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { addNewVehicle } from "@/lib/actions/admin";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { TransportDBData } from "@/types";

export default function AddVehicle({
  services,
  makes,
  categories,
}: {
  services: Service[];
  makes: Make[];
  categories: string[];
}) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const router = useRouter();

  const yearFrom = 1990;
  // Get the current year and add 1
  const currentYear = new Date().getFullYear() + 2;

  const years = useMemo(() => {
    return Array.from(
      { length: currentYear - yearFrom + 1 },
      (_, i) => yearFrom + i
    ).reverse();
  }, [yearFrom, currentYear]);

  const vehcile = {
    make: "",
    year: "",
    model: "",
    transmission: "",
    cylinders: "",
    drive: "",
    generation: "",
    generationCode: "",
    startYear: "",
    endYear: "",
    category: "",
  };

  const [transport, setTransport] = useState<TransportDBData>(vehcile);
  const [labourTimes, setLabourTimes] = useState([]);

  const saveVehicle = async () => {
    setLoading(true);
    const response = await addNewVehicle(transport, labourTimes);

    if (response.success) {
      // Clear the form fields
      setTransport(vehcile);
      setLabourTimes([]);

      toast.success("New vehicle added successfully.");

      router.push("/admin/vehicles");
    } else {
      // Handle errors
      toast.error(response.message);
    }

    setLoading(false);
  };

  return (
    <div className="mt-5">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="font-normal">Vehicle Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="make">Make</Label>
                <Select
                  onValueChange={(value) =>
                    setTransport((prev) => {
                      return { ...prev, make: value };
                    })
                  }
                >
                  <SelectTrigger className="">
                    <SelectValue placeholder="Select Make" />
                  </SelectTrigger>
                  <SelectContent>
                    {makes.map((make) => (
                      <SelectItem key={make.id} value={make.name}>
                        {make.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="year">Year</Label>
                <Select
                  onValueChange={(value) =>
                    setTransport((prev) => {
                      return { ...prev, year: String(value) };
                    })
                  }
                >
                  <SelectTrigger className="">
                    <SelectValue placeholder="Select Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year: any) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="model">Model</Label>
                <Input
                  id="model"
                  type="text"
                  placeholder="Model"
                  onChange={(e) =>
                    setTransport((prev) => {
                      return { ...prev, model: e.target.value };
                    })
                  }
                />
              </div>
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="cylinder">Cylinder/Engine</Label>
                <Input
                  id="cylinder"
                  type="text"
                  placeholder="Cylinder/Engine"
                  onChange={(e) =>
                    setTransport((prev) => {
                      return { ...prev, cylinders: e.target.value };
                    })
                  }
                />
              </div>
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="drive">Drivetrain</Label>
                <Input
                  id="drive"
                  type="text"
                  placeholder="Drivetrain"
                  onChange={(e) =>
                    setTransport((prev) => {
                      return { ...prev, drive: e.target.value };
                    })
                  }
                />
              </div>
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="transmission">Transmission</Label>
                <Input
                  id="transmission"
                  type="text"
                  placeholder="Transmission"
                  onChange={(e) =>
                    setTransport((prev) => {
                      return { ...prev, transmission: e.target.value };
                    })
                  }
                />
              </div>
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="generation">Generation</Label>
                <Input
                  id="generation"
                  type="text"
                  placeholder="Generation"
                  onChange={(e) =>
                    setTransport((prev) => {
                      return { ...prev, generation: e.target.value };
                    })
                  }
                />
              </div>
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="generationCode">Generation Code</Label>
                <Input
                  id="generationCode"
                  type="text"
                  placeholder="Generation Code"
                  onChange={(e) =>
                    setTransport((prev) => {
                      return { ...prev, generationCode: e.target.value };
                    })
                  }
                />
              </div>
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="startYear">Start Year</Label>
                <Input
                  id="startYear"
                  type="text"
                  placeholder="Start Year"
                  onChange={(e) =>
                    setTransport((prev) => {
                      return { ...prev, startYear: e.target.value };
                    })
                  }
                />
              </div>
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="endYear">End Year</Label>
                <Input
                  id="endYear"
                  type="text"
                  placeholder="End Year"
                  onChange={(e) =>
                    setTransport((prev) => {
                      return { ...prev, endYear: e.target.value };
                    })
                  }
                />
              </div>
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="category">Category</Label>
                <Select
                  onValueChange={(value) =>
                    setTransport((prev) => {
                      return { ...prev, category: String(value) };
                    })
                  }
                >
                  <SelectTrigger className="">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((item: string) => (
                      <SelectItem
                        key={item}
                        value={item}
                        className="capitalize"
                      >
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <hr />
            <h3 className="font-normal text-lg md:text-xl text-theme-blue leading-none tracking-tight">
              Labor Time
            </h3>
            <div className="grid grid-cols-1 gap-5">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="grid w-full items-center gap-1.5"
                >
                  <h5 className="text-sm">{service.name}</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input
                      id={`service-${service.id}-min`}
                      type="number"
                      placeholder="Minimum Labor Time (In Hours)"
                      onChange={(e) => {
                        setLabourTimes((prev: any) => ({
                          ...prev,
                          [service.id]: {
                            ...prev[service.id],
                            minHrs: e.target.value,
                          },
                        }));
                      }}
                    />
                    <Input
                      id={`service-${service.id}-max`}
                      type="number"
                      placeholder="Maximum Labor Time (In Hours)"
                      onChange={(e) => {
                        setLabourTimes((prev: any) => ({
                          ...prev,
                          [service.id]: {
                            ...prev[service.id],
                            maxHrs: e.target.value,
                          },
                        }));
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center mt-5">
            <Button
              variant="theme-blue"
              className="px-16"
              onClick={saveVehicle}
              disabled={loading}
            >
              Save
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
