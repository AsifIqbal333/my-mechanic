"use client";

import { AppsToShare } from "@/prisma/client";
import React, { Dispatch, SetStateAction, useEffect, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SetterOrUpdater } from "recoil";
import { updateAppsToShare } from "@/lib/actions/mechanic";
import { ActionResponse } from "@/types";
import { toast } from "sonner";
import { Button } from "../ui/button";

interface PageProps {
  openCustomizer: boolean;
  setOpenCustomizer: Dispatch<SetStateAction<boolean>>;
  appsToShare: AppsToShare[];
  setAppsToShare: Dispatch<SetStateAction<AppsToShare[]>>;
  setLoading: SetterOrUpdater<boolean>;
}

export default function AppCustomizer({
  openCustomizer,
  setOpenCustomizer,
  appsToShare,
  setAppsToShare,
  setLoading,
}: PageProps) {
  const [apps, setApps] = useState<AppsToShare[]>(appsToShare);

  const handleCustomizer = async () => {
    setLoading(true);

    const response: ActionResponse = await updateAppsToShare(apps);

    if (response.success) {
      toast.success(response.message);
      setAppsToShare(apps);
      setOpenCustomizer(false);
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  };

  return (
    <AlertDialog open={openCustomizer} onOpenChange={setOpenCustomizer}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Customize Share Apps</AlertDialogTitle>
          <AlertDialogDescription>
            Customize the apps you want to use for sharing estimate link with
            your customers.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {apps.map((app) => (
          <div className="flex items-center justify-between" key={app.id}>
            <Label htmlFor={app.id} className="text-black">
              {app.appName}
            </Label>
            <Switch
              id={app.id}
              checked={app.status}
              onCheckedChange={(value) =>
                setApps(
                  apps.map((item) => {
                    if (item.id === app.id) {
                      return { ...item, status: value };
                    }
                    return item;
                  })
                )
              }
            />
          </div>
        ))}
        <AlertDialogFooter className="mt-5">
          <AlertDialogCancel onClick={() => setOpenCustomizer(false)}>
            Cancel
          </AlertDialogCancel>
          <Button variant="theme-blue" onClick={handleCustomizer}>
            Customize
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
