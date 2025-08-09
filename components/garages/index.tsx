"use client";

import React, { useMemo, useState } from "react";
import GarageList from "./garage-list";
import { Garage } from "@/prisma/client";
import GarageMap from "./garage-map";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Label } from "../ui/label";

interface PageProps {
  garages: Garage[];
  zipCodes: string[];
}
export default function Garages(props: PageProps) {
  const [search, setSearch] = useState("");
  const [zipCode, setZipCode] = useState("all");

  // Filter data based on the search query
  const filteredData = useMemo(
    () =>
      props.garages.filter((row) => {
        // First, check if the zipcode matches
        const zipCodeMatches = zipCode === "all" || row.zipCode === zipCode;

        // If zipcode doesn't match, filter out this item
        if (!zipCodeMatches) return false;

        // If there's no search text, include this item (blood group already matched)
        if (!search.trim()) return true;

        // Otherwise, check if any field matches the search text
        return Object.values(row).some((value) =>
          String(value).toLowerCase().includes(search.toLowerCase())
        );
      }),
    [search, props.garages, zipCode]
  );

  return (
    <div>
      <div className="flex items-center gap-5 w-full mb-5">
        <div className="space-y-2 w-full">
          <Label className="block text-sm font-medium text-gray-700">
            Search by name or address
          </Label>
          <Input
            name="search"
            placeholder="Search garages..."
            className="w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="space-y-2 w-full">
          <Label className="block text-sm font-medium text-gray-700">
            Filter by zip code
          </Label>
          <Select value={zipCode} onValueChange={(value) => setZipCode(value)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="All zip codes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All zip codes</SelectItem>
              {props.zipCodes.map((zip) => (
                <SelectItem key={zip} value={zip}>
                  {zip}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <GarageList garages={filteredData} />
        </div>

        {/* Right Column - Map */}
        <div className="lg:col-span-2 h-[600px] sticky top-4">
          <GarageMap garages={filteredData} />
        </div>
      </div>
    </div>
  );
}
