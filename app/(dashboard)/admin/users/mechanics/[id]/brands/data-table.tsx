"use client";

import { Make, MechanicMake, MechanicMakeCategory } from "@/prisma/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import Image from "next/image";
import { ActionResponse, MechanicMakeRelation } from "@/types";
import {
  upsertMechanicMake,
  upsertMechanicMakeCategory,
} from "@/lib/actions/admin";
import { toast } from "sonner";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";

export default function DataTable({
  data: makes,
  brands,
  userId,
  categories,
}: {
  data: Make[];
  brands: MechanicMakeRelation[];
  userId: string;
  categories: string[];
}) {
  const [loading, setLoading] = useRecoilState(loadingState);
  const [brandsIds, setBrandsIds] = useState<string[]>([]);
  const [brandCategories, setBrandCategories] = useState<string[]>([]);

  useEffect(() => {
    setBrandsIds(
      brands.filter((brand) => brand.status).map((brand) => brand.makeId)
    );
  }, [brands]);

  async function handleStatusChange(makeId: string, type: "add" | "delete") {
    setLoading(true);
    const mechanicMake: MechanicMake | undefined = brands.find(
      (brand) => brand.makeId === makeId
    );

    const response: ActionResponse = await upsertMechanicMake(
      userId,
      makeId,
      mechanicMake?.id
    );

    if (response.success) {
      toast.success(`Brand ${type === "add" ? "Enabled" : "Disabled"}!`);
      if (type === "add") {
        setBrandsIds([...brandsIds, makeId]);
      } else {
        setBrandsIds(brandsIds.filter((brandId) => brandId !== makeId));
      }
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  async function handleCategoryChange(
    mechanicMakeId: string,
    category: string,
    type: "add" | "delete"
  ) {
    setLoading(true);

    const response: ActionResponse = await upsertMechanicMakeCategory(
      mechanicMakeId,
      category,
      type
    );

    if (response.success) {
      toast.success(`Category ${type === "add" ? "Enabled" : "Disabled"}!`);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <div className="rounded-md border mt-5">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="font-semibold text-black">Brand</TableHead>
            <TableHead className="font-semibold text-black">Logo</TableHead>
            <TableHead className="font-semibold text-black">Enable</TableHead>
            <TableHead className="font-semibold text-black">
              Categories
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {makes.length > 0 ? (
            makes.map((make) => (
              <MakeRow
                key={make.id}
                make={make}
                brand={brands.find((brand) => brand.makeId === make.id)}
                categories={categories}
                checked={brandsIds.includes(make.id)}
                handleStatusChange={handleStatusChange}
                handleCategoryChange={handleCategoryChange}
              />
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function MakeRow({
  make,
  brand,
  categories,
  checked,
  handleStatusChange,
  handleCategoryChange,
}: {
  make: Make;
  brand: MechanicMakeRelation | undefined;
  categories: string[];
  checked: boolean;
  handleStatusChange: any;
  handleCategoryChange: any;
}) {
  const brandCategories = brand
    ? brand.categories.map((item: MechanicMakeCategory) => item.category)
    : [];

  return (
    <TableRow>
      <TableCell className="font-medium">{make.name}</TableCell>
      <TableCell>
        <div className="relative w-8 h-8">
          <Image
            src={make.logo}
            alt={make.name}
            priority={true}
            fill={true}
            className="rounded-full"
          />
        </div>
      </TableCell>
      <TableCell>
        <Switch
          checked={checked}
          onCheckedChange={(value: boolean) =>
            handleStatusChange(make.id, value ? "add" : "delete")
          }
        />
      </TableCell>
      <TableCell>
        {
          <div className="flex items-center gap-3">
            {brand && brand.status ? (
              categories.map((category: string) => (
                <Badge
                  key={category}
                  variant={
                    brandCategories.includes(category) ? "theme" : "outline"
                  }
                  className="capitalize cursor-pointer hover:bg-theme-blue hover:text-white"
                  onClick={() =>
                    handleCategoryChange(
                      brand.id,
                      category,
                      brandCategories.includes(category) ? "delete" : "add"
                    )
                  }
                >
                  {category}
                </Badge>
              ))
            ) : (
              <></>
            )}
          </div>
        }
      </TableCell>
    </TableRow>
  );
}
