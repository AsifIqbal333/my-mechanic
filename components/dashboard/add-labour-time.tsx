"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import LabourTimeDialog from "../website/labour-time-dialog";

export default function AddLabourTimeButton({
  serviceId,
}: {
  serviceId: string;
}) {
  const [openDialog, setopenDialog] = useState(false);
  return (
    <>
      <Button
        variant="theme-blue"
        size="sm"
        onClick={() => setopenDialog(true)}
        className="mt-3"
      >
        Add Labour Time
      </Button>

      {openDialog && (
        <LabourTimeDialog
          open={openDialog}
          onClose={() => setopenDialog(false)}
          serviceId={serviceId}
        />
      )}
    </>
  );
}
