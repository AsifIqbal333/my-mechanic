"use client";

import { importance, isPast, randomString, toRoman } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EstimatePartItem, EstimateSection } from "@/types";
import Link from "next/link";
import { Button } from "../ui/button";
import { Check, Edit, Send } from "lucide-react";
import CreateEstimate from "./create-estimate";
import { useMemo, useState } from "react";
import { Make, WorkingSchedule } from "@/prisma/client";
import { ShowPartPrice } from "./estimate-parts";
import CompleteEstimateDialog from "../website/complete-estimate";

interface PageProps {
  isMechanic: boolean;
  isOwner: boolean;
  canCreateEstimate: boolean;
  estimate: any;
  labourTime: string | undefined;
  service: any | null;
  mechanicId: string | undefined;
  role: "mechanic" | "estimator" | "admin" | "customer";
  hourlyRate?: number | null;
  type: "request" | "upload" | "direct";
  makes?: Make[];
  schedules: WorkingSchedule[];
}

export default function Estimate({
  isMechanic,
  estimate,
  isOwner,
  canCreateEstimate,
  labourTime,
  service,
  mechanicId,
  role,
  hourlyRate,
  type,
  makes,
  schedules,
}: PageProps) {
  const statusClass = (status: string) => {
    switch (status) {
      case "pending":
        return "text-gray-700";
      case "accepted":
        return "text-green-500";
      case "rejected":
        return "text-red-500";
      case "expired":
        return "text-red-500";
      default:
        return "";
    }
  };

  const [isEdit, setIsEdit] = useState(false);
  const [isSend, setIsSend] = useState(false);
  const [openCompleteDialog, setOpenCompleteDialog] = useState(false);

  const acceptedSlot = useMemo(
    () => (estimate?.timeSlots?.length > 0 ? estimate.timeSlots[0] : null),
    [estimate?.timeSlots]
  );

  return (
    <>
      {/* if roles are mechanic or estimator then show already created estimate or create estimate option */}
      {isMechanic && (
        <>
          {estimate && !isEdit && !isSend ? (
            <div>
              <h3 className="text-base md:text-xl text-theme-blue font-semibold leading-none tracking-tight">
                Estimate Details
              </h3>
              <div className="flex items-center justify-between pt-3 gap-2">
                <h5 className="text-sm font-medium">
                  Price: ${estimate.price}
                </h5>
                {estimate.status === "accepted" && isOwner && (
                  <h5 className="text-sm font-medium">
                    Paid At:{" "}
                    <span className="text-xs md:text-sm">
                      {estimate.paidAt
                        ? new Date(estimate.paidAt).toLocaleString("en-US", {
                            year: "numeric",
                            month: "numeric",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Not paid yet"}
                    </span>
                  </h5>
                )}
                <h5 className="text-sm font-medium">
                  Status:{" "}
                  <span
                    className={`capitalize ${statusClass(
                      estimate.status === "pending" &&
                        isPast(estimate.expiredAt)
                        ? "expired"
                        : estimate.status
                    )}`}
                  >
                    {estimate.status === "pending" && isPast(estimate.expiredAt)
                      ? "expired"
                      : estimate.status}
                  </span>
                </h5>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1 pb-4 pt-1 md:pt-2">
                <h5 className="text-sm font-medium">
                  Send On:{" "}
                  <span className="text-xs md:text-sm">
                    {new Date(estimate.createdAt).toLocaleString("en-US", {
                      year: "numeric",
                      month: "numeric",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </h5>

                {estimate.viewedAt && (
                  <h5 className="text-sm font-medium">
                    Viewed At:{" "}
                    <span className="text-xs md:text-sm">
                      {new Date(estimate.viewedAt).toLocaleString("en-US", {
                        year: "numeric",
                        month: "numeric",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </h5>
                )}

                {estimate.status === "pending" &&
                  isPast(estimate.expiredAt) && (
                    <h5 className="text-sm font-medium">
                      Expired At:{" "}
                      <span className="text-xs md:text-sm text-red-500">
                        {new Date(estimate.expiredAt).toLocaleString("en-US", {
                          year: "numeric",
                          month: "numeric",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </h5>
                  )}

                {acceptedSlot && (
                  <h5 className="text-sm font-medium text-theme-blue">
                    Appointment On:{" "}
                    <span className="text-xs md:text-sm">
                      {new Date(acceptedSlot.startTime).toLocaleString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "numeric",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </span>
                  </h5>
                )}
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead className="text-black">#</TableHead>
                      <TableHead className="text-black">Part</TableHead>
                      <TableHead className="text-black">Price</TableHead>
                      <TableHead className="text-black">Total</TableHead>
                      <TableHead className="text-black">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {estimate.sections.map(
                      (section: EstimateSection, index: number) => (
                        <>
                          <TableRow key={`${section.id}-${randomString(5)}`}>
                            <TableCell
                              colSpan={4}
                              className="text-black text-xs md:text-sm font-semibold"
                            >
                              {index + 1}: {section.title}{" "}
                              {section.priority &&
                                `(
                              ${importance(section.priority)})`}
                            </TableCell>
                            <TableCell className="text-right text-xs md:text-sm font-semibold">
                              ${section.price}
                            </TableCell>
                          </TableRow>
                          <TableRow
                            key={section.id}
                            className="text-xs md:text-sm"
                          >
                            <TableCell>{toRoman(1)}</TableCell>
                            <TableCell>Labor (Required)</TableCell>
                            <TableCell>
                              {section.workingHours} x ${section.hourlyRate}
                            </TableCell>
                            <TableCell>
                              $
                              {(
                                section.hourlyRate * section.workingHours
                              ).toFixed(2)}
                            </TableCell>
                            <TableCell
                              className={`capitalize ${statusClass(
                                estimate.status === "pending" &&
                                  isPast(estimate.expiredAt)
                                  ? "expired"
                                  : section.status
                              )}`}
                            >
                              {estimate.status === "pending" &&
                              isPast(estimate.expiredAt)
                                ? "Expired"
                                : section.status}
                            </TableCell>
                          </TableRow>
                          {section.parts
                            .filter((i) => !i.parentPartId)
                            .map((item: EstimatePartItem, idx: number) => {
                              const isSubLabor =
                                !item.required && item.workingHours != null;

                              const subParts = section.parts.filter(
                                (p) => p.parentPartId == item.id
                              );

                              const subPartsTotal = isSubLabor
                                ? subParts.reduce(
                                    (acc, subPartItem) =>
                                      acc +
                                      subPartItem.price *
                                        Number(subPartItem.quantity),
                                    0
                                  ) +
                                  section.hourlyRate * item.workingHours +
                                  item.price * Number(item.quantity)
                                : 0;

                              return (
                                <>
                                  <TableRow
                                    key={item.id}
                                    className="text-xs md:text-sm"
                                  >
                                    <TableCell>{toRoman(idx + 2)}</TableCell>
                                    <TableCell>
                                      {item.name} (
                                      {item.required
                                        ? "Required"
                                        : `Optional${
                                            isSubLabor ? " + Sub Labor" : ""
                                          }`}
                                      )
                                      {item.showLink && (
                                        <Link
                                          className="text-blue-500 block"
                                          href={item.link}
                                          target="_blank"
                                        >
                                          Order link
                                        </Link>
                                      )}
                                    </TableCell>
                                    {isSubLabor ? (
                                      <>
                                        <TableCell></TableCell>
                                        <TableCell className="font-semibold">
                                          ${subPartsTotal.toFixed(2)}
                                        </TableCell>
                                      </>
                                    ) : (
                                      <ShowPartPrice part={item} />
                                    )}
                                    <TableCell
                                      className={`capitalize ${statusClass(
                                        estimate.status === "pending" &&
                                          isPast(estimate.expiredAt)
                                          ? "expired"
                                          : item.status
                                      )}`}
                                    >
                                      {estimate.status === "pending" &&
                                      isPast(estimate.expiredAt)
                                        ? "Expired"
                                        : item.status}
                                    </TableCell>
                                  </TableRow>

                                  {subParts.length > 0 && (
                                    <>
                                      <TableRow>
                                        <TableCell></TableCell>
                                        <TableCell>1: Sub Labor</TableCell>
                                        <TableCell>
                                          {item.workingHours} x $
                                          {section.hourlyRate}
                                        </TableCell>
                                        <TableCell>
                                          $
                                          {(
                                            item.workingHours *
                                            section.hourlyRate
                                          ).toFixed(2)}
                                        </TableCell>
                                        <TableCell></TableCell>
                                      </TableRow>
                                      <TableRow>
                                        <TableCell></TableCell>
                                        <TableCell>
                                          2: {item.name}
                                          {item.showLink && (
                                            <Link
                                              className="text-blue-500 block"
                                              href={item.link}
                                              target="_blank"
                                            >
                                              Order link
                                            </Link>
                                          )}
                                        </TableCell>
                                        <ShowPartPrice part={item} />
                                        <TableCell></TableCell>
                                      </TableRow>
                                      {subParts.map((subPart, index) => (
                                        <TableRow
                                          className="text-xs md:text-sm"
                                          key={subPart.id}
                                        >
                                          <TableCell></TableCell>
                                          <TableCell>
                                            {`${index + 3}: ${subPart.name}`}
                                            {subPart.showLink && (
                                              <Link
                                                className="text-blue-500 block"
                                                href={subPart.link}
                                                target="_blank"
                                              >
                                                Order link
                                              </Link>
                                            )}
                                          </TableCell>
                                          <ShowPartPrice part={subPart} />
                                          <TableCell></TableCell>
                                        </TableRow>
                                      ))}
                                    </>
                                  )}
                                </>
                              );
                            })}
                        </>
                      )
                    )}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="font-semibold text-xs md:text-sm"
                      >
                        {estimate.status === "accepted" && "Accepted"} Total
                      </TableCell>
                      <TableCell className="text-right font-semibold text-xs md:text-sm">
                        ${estimate.acceptedPrice}
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>
              {estimate.status === "pending" && !isPast(estimate.expiredAt) && (
                <div className="flex justify-center gap-5 flex-wrap mt-5">
                  <Button
                    variant="theme-blue"
                    size="xs"
                    className="flex items-center justify-center rounded-lg text-white flex-shrink-0"
                    onClick={() => setIsEdit(true)}
                  >
                    <Edit size={18} className="mr-2" />
                    <span>Edit Estimate</span>
                  </Button>
                  <Button
                    variant="theme-blue"
                    size="xs"
                    className="flex items-center justify-center rounded-lg text-white flex-shrink-0"
                    onClick={() => setIsSend(true)}
                  >
                    <Send size={18} className="mr-2" />
                    <span>Send Estimate</span>
                  </Button>
                </div>
              )}

              {estimate.status === "accepted" && (
                <div className="flex justify-center mt-5">
                  <Button
                    variant="theme-blue"
                    size="xs"
                    className="flex items-center justify-center rounded-lg text-white flex-shrink-0"
                    onClick={() => setOpenCompleteDialog(true)}
                  >
                    <Check size={18} className="mr-2" />
                    <span>Complete Job</span>
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <>
              {((hourlyRate && canCreateEstimate) || isEdit || isSend) && (
                <CreateEstimate
                  type={type}
                  id={service ? service.id : null}
                  labourTime={labourTime!}
                  mechanicId={mechanicId!}
                  hourlyRate={hourlyRate as number}
                  isEdit={isEdit}
                  setIsEdit={setIsEdit}
                  isSend={isSend}
                  setIsSend={setIsSend}
                  estimate={estimate}
                  transportId={
                    type === "direct"
                      ? estimate
                        ? estimate.vehicleId
                        : ""
                      : service
                      ? service.vehicleId
                      : ""
                  }
                  makes={makes}
                  schedules={schedules}
                />
              )}
            </>
          )}
        </>
      )}

      {/* if roles are admin or user then show estimates */}
      {(role === "admin" || role === "customer") &&
        service &&
        service.estimates.length > 0 && (
          <div>
            <h3 className="text-lg md:text-xl text-theme-blue font-semibold leading-none tracking-tight">
              Estimates
            </h3>
            <div className="rounded-md border mt-3">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="text-black">#</TableHead>
                    <TableHead className="text-black">Mechanic</TableHead>
                    <TableHead className="text-black">Price</TableHead>
                    <TableHead className="text-black">Accepted Price</TableHead>
                    <TableHead className="text-black">Status</TableHead>
                    <TableHead className="text-black">Created On</TableHead>
                    <TableHead className="text-black">Viewed At</TableHead>
                    <TableHead className="text-black">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {service.estimates.map((item: any, index: number) => (
                    <TableRow key={item.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{item.mechanic?.name}</TableCell>
                      <TableCell>${item.price}</TableCell>
                      <TableCell>${item.accepted_price ?? 0}</TableCell>
                      <TableCell
                        className={`capitalize ${statusClass(
                          item.status === "pending" && isPast(item.expiredAt)
                            ? "expired"
                            : item.status
                        )}`}
                      >
                        {item.status === "pending" && isPast(item.expiredAt)
                          ? "expired"
                          : item.status}
                      </TableCell>
                      <TableCell>
                        {item.createdAt.toLocaleString("en-US", {
                          year: "numeric",
                          month: "numeric",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </TableCell>
                      <TableCell>
                        {item.viewedAt
                          ? item.viewedAt.toLocaleString("en-US", {
                              year: "numeric",
                              month: "numeric",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <Link href={`/estimate/${item.id}`}>View</Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

      {openCompleteDialog && (
        <CompleteEstimateDialog
          open={openCompleteDialog}
          onClose={() => setOpenCompleteDialog(false)}
          data={{
            estimateId: estimate.id,
            acceptedTotal: estimate.acceptedPrice,
          }}
        />
      )}
    </>
  );
}
