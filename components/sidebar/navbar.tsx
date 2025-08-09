"use client";

import { DropdownMenuCheckboxItemProps } from "@radix-ui/react-dropdown-menu";

import { Button } from "@/components/ui/button";
import Notifications from "./notifications";
import User from "./user";

type Checked = DropdownMenuCheckboxItemProps["checked"];

export default function Navar() {
  return (
    // <div className="fixed -top-1 right-3 md:static md:top-0">
    <div className="flex items-center justify-end gap-8 ml-8 mr-8 sm:mr-4 xl:mr-[3.75rem] mt-5">
      {/* <Notifications /> */}
      <User />
    </div>
    // </div>
  );
}
