"use client";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  cn,
  formatAmount,
  importanceColor,
  importanceTypes,
  isOwnerMechanic,
  isPast,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  ActionResponse,
  EstimatePartItem,
  EstimateSection,
  EstimateWithSection,
  KeyValue,
} from "@/types";
import { useMemo, useState } from "react";
import { TimeSlot } from "@/prisma/client";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { toast } from "sonner";
import { changeEstimateStatus, estimatePayout } from "@/lib/actions/service";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PaymentDialog from "./payment-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import SlotSelection from "../slot-selection";
import { ShowPartPrice } from "../dashboard/estimate-parts";

interface PageProps {
  estimate: EstimateWithSection;
  isAdmin: boolean;
  walletBalance: number | null;
  userId: string | null;
}
export default function Estimate({
  estimate,
  isAdmin,
  walletBalance,
  userId,
}: PageProps) {
  const isOwner = isOwnerMechanic(estimate.mechanicId);
  const [loading, setLoading] = useRecoilState(loadingState);
  const [openPaymentDialog, setOpenPaymentDialog] = useState(false);
  const [openSlotDialog, setOpenSlotDialog] = useState(false);
  const [sections, setSections] = useState<EstimateSection[]>(
    estimate.sections
  );

  const router = useRouter();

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

  const handleStatusChange = (
    id: string,
    type: "section" | "part",
    status: "accepted" | "rejected"
  ) => {
    // if status update is for a section
    if (type === "section") {
      const updatedSections = sections.map((section: EstimateSection) => {
        if (section.id === id) {
          // if section is required then updated every part items status of that section
          return {
            ...section,
            status,
            parts: section.parts.map((part) => {
              return {
                ...part,
                status:
                  status === "rejected"
                    ? status
                    : // : part.status === "pending"
                    // ? status
                    part.required
                    ? status
                    : part.status, // is status is rejected then rejected all parts, if parts is pending then update status
                // status === "rejected"
                // ? status
                // : part.status === "pending"
                // ? status
                // : part.status,
              };
            }),
          };
        }

        return section;
      });

      setSections(updatedSections);
    } else {
      // if status update is for a part
      const updatedSections = sections.map((section: EstimateSection) => {
        return {
          ...section,
          parts: section.parts.map((part: EstimatePartItem) => {
            if (part.id === id || part.parentPartId === id) {
              return { ...part, status };
            }
            return part;
          }),
        };
      });

      // @ts-ignore
      setSections(updatedSections);
    }
  };

  const handleSubmit = async (status: "all" | "accepted" | "rejected") => {
    // conform from user about selection
    if (status === "all") {
      if (
        !confirm(
          `Are you sure you want to accept all this estimate? All the estimates items will be marked as accepted.`
        )
      ) {
        return;
      }
    } else if (status === "accepted") {
      if (
        !confirm(
          `Are you sure you want to accept this estimate? Only the accepted items will be marked as accepted and all the pending items will be marked as rejected.`
        )
      ) {
        return;
      }
    } else {
      if (!confirm(`Are you sure you want to reject this estimate?`)) {
        return;
      }
    }

    setLoading(true);

    const updatedSections = sections.map((section: EstimateSection) => {
      return {
        ...section,
        status:
          status === "all"
            ? "accepted"
            : section.status === "pending" || section.status === "rejected"
            ? "rejected"
            : "accepted",
        isResponded: true,
        parts: section.parts.map((part) => {
          return {
            ...part,
            status:
              status === "all"
                ? "accepted"
                : part.status === "pending" || part.status === "rejected"
                ? "rejected"
                : "accepted",
            isResponded: true,
          };
        }),
      };
    });

    // // update status in the database
    const response: ActionResponse = await changeEstimateStatus(
      estimate.id,
      status,
      updatedSections,
      acceptedPrice
    );

    setLoading(false);

    if (response.success) {
      toast.success(response.message);

      // update sections state in the component
      setSections(updatedSections);

      // if status is accepted and mechanic is owner itself then open payment model
      if (
        isOwner &&
        userId &&
        walletBalance &&
        (status === "accepted" || status === "all")
      ) {
        setOpenPaymentDialog(true);
      }

      if (estimate.timeSlots.length > 0) {
        setOpenSlotDialog(true);
      }

      router.refresh();
    } else {
      toast.error(response.message);
    }
  };

  const acceptedPrice = useMemo(
    () =>
      sections.reduce((total: number, section: EstimateSection) => {
        if (section.status === "accepted") {
          total += section.workingHours * section.hourlyRate;
        }
        total += section.parts.reduce(
          (partTotal: number, part: EstimatePartItem) => {
            if (part.status === "accepted") {
              partTotal +=
                Number(part.price) * Number(part.quantity) +
                (part.workingHours
                  ? part.workingHours * section.hourlyRate
                  : 0);
            }
            return partTotal;
          },
          0
        );
        return Number(formatAmount(total));
      }, 0),
    [sections]
  );

  const importanceColor = (key: string) => {
    const importance = importanceTypes().find(
      (type: KeyValue) => type.key === key
    );

    if (importance) {
      switch (importance.key) {
        case "NOW":
          return "bg-red-400";

        case "REC":
          return "bg-orange-200";

        case "FUT":
          return "bg-yellow-100";

        default:
          return "";
      }
    }

    return "";
  };

  const bgStatus = (status: string) => {
    switch (status) {
      case "accepted":
        return "bg-green-100";

      case "rejected":
        return "bg-red-100";

      default:
        return "";
    }
  };

  const isTimeSlotSelected: boolean = useMemo(
    () =>
      estimate.timeSlots.some((slot: TimeSlot) => slot.status === "accepted"),
    [estimate.timeSlots]
  );

  const isAnySectionAccepted: boolean = useMemo(
    () =>
      sections.some(
        (section: EstimateSection) => section.status === "accepted"
      ),
    [sections]
  );

  return (
    <>
      <div className="mt-5 mb-6">
        <h3 className="bg-[#FFC638] p-1.5 text-base font-medium w-full">
          Estimate Details
        </h3>
        <div className="rounded-md border mt-4">
          <Table>
            {/* <TableHeader className="bg-[#FFC638]">
              <TableRow>
                <TableHead className="text-black"></TableHead>
                <TableHead className="text-black">Part</TableHead>
                <TableHead className="text-black">Price</TableHead>
                <TableHead className="text-black">Total</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader> */}
            <TableBody>
              {sections.map((section: EstimateSection, index: number) => (
                <>
                  <TableRow
                    key={section.id}
                    className={`${importanceColor(
                      section.priority
                    )} hover:${importanceColor(section.priority)}`}
                  >
                    <TableCell
                      colSpan={3}
                      className="text-black font-semibold p-2.5"
                    >
                      {/* {index + 1}: */}
                      <div className="flex items-center gap-5">
                        {!section.isResponded ? (
                          <div className="flex flex-col gap-2">
                            <ShowStatus status={section.status} />

                            <div className="flex items-center space-x-2">
                              {!isAdmin && (
                                <Checkbox
                                  id={section.id}
                                  onCheckedChange={(status: boolean) =>
                                    handleStatusChange(
                                      section.id,
                                      "section",
                                      status ? "accepted" : "rejected"
                                    )
                                  }
                                />
                              )}
                              <label
                                htmlFor={section.id}
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                              >
                                {section.type} {section.title}
                              </label>
                            </div>
                          </div>
                        ) : (
                          <>
                            {section.type} {section.title}
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-semibold p-2.5">
                      $
                      {formatAmount(
                        (section.status === "accepted"
                          ? section.workingHours * section.hourlyRate
                          : 0) +
                          section.parts.reduce(
                            (partTotal: number, part: EstimatePartItem) => {
                              if (part.status === "accepted") {
                                partTotal +=
                                  Number(part.price) * Number(part.quantity) +
                                  section.hourlyRate * (part.workingHours ?? 0);
                              }
                              return partTotal;
                            },
                            0
                          )
                      )}
                    </TableCell>
                    <TableCell className="p-2.5"></TableCell>
                  </TableRow>
                  <TableRow
                    className={`${bgStatus(section.status)} hover:${bgStatus(
                      section.status
                    )}`}
                  >
                    <TableCell className="p-2.5"></TableCell>
                    <TableCell className="flex items-center gap-3 p-2.5">
                      Labor cost
                    </TableCell>
                    <TableCell className="p-2.5">
                      {section.workingHours} x ${section.hourlyRate}
                    </TableCell>
                    <TableCell className="p-2.5">
                      $
                      {(
                        section.workingHours * Number(section.hourlyRate)
                      ).toFixed(2)}
                    </TableCell>
                    <TableCell className="p-2.5"></TableCell>
                  </TableRow>
                  {section.parts
                    .filter((i) => !i.parentPartId)
                    .map((item: EstimatePartItem, idx: number) => {
                      // const isSubLabor = item.workingHours ? true : false;
                      const isSubLabor = item.workingHours != null;
                      const subParts = section.parts.filter(
                        (p) => p.parentPartId == item.id
                      );

                      const subPartsTotal = isSubLabor
                        ? subParts.reduce(
                            (acc, subPartItem) =>
                              acc +
                              subPartItem.price * Number(subPartItem.quantity),
                            0
                          ) +
                          section.hourlyRate * item.workingHours +
                          item.price * Number(item.quantity)
                        : 0;

                      return (
                        <>
                          <TableRow
                            key={item.id}
                            className={`${
                              item.required
                                ? bgStatus(section.status)
                                : bgStatus(item.status)
                            } hover:${bgStatus(item.status)}`}
                          >
                            {!item.required && !item.isResponded ? (
                              <TableCell className="p-2.5">
                                <div className="flex flex-col gap-2">
                                  {section.status === "accepted" && (
                                    <>
                                      {/* <ShowStatus status={item.status} /> */}
                                      <div className="flex items-center space-x-3">
                                        {!isAdmin && (
                                          <Checkbox
                                            id={item.id}
                                            onCheckedChange={(
                                              status: boolean
                                            ) =>
                                              handleStatusChange(
                                                item.id,
                                                "part",
                                                status ? "accepted" : "rejected"
                                              )
                                            }
                                            checked={item.status === "accepted"}
                                          />
                                        )}
                                      </div>
                                    </>
                                  )}
                                </div>
                              </TableCell>
                            ) : (
                              <TableCell className="p-2.5"></TableCell>
                            )}
                            <TableCell className="p-2.5">
                              {item.name}
                              {item.link && (
                                <Link
                                  href={item.link}
                                  className="text-blue-500 block"
                                  target="_blank"
                                >
                                  Order here
                                </Link>
                              )}
                            </TableCell>
                            {isSubLabor ? (
                              <>
                                <TableCell className="p-2.5"></TableCell>
                                <TableCell className="p-2.5 font-semibold">
                                  ${subPartsTotal}
                                </TableCell>
                              </>
                            ) : (
                              <>
                                <ShowPartPrice part={item} className="p-2.5" />
                              </>
                            )}
                            <TableCell className="p-2.5"></TableCell>
                          </TableRow>
                          {subParts.length > 0 && (
                            <>
                              <TableRow
                                className={`${
                                  item.required
                                    ? bgStatus(section.status)
                                    : bgStatus(item.status)
                                } hover:${bgStatus(item.status)}`}
                              >
                                <TableCell className="p-2.5"></TableCell>
                                <TableCell className="p-2.5">
                                  1: Sub Labor
                                </TableCell>
                                <TableCell className="p-2.5">
                                  {item.workingHours} x ${section.hourlyRate}
                                </TableCell>
                                <TableCell className="p-2.5">
                                  $
                                  {(
                                    item.workingHours * section.hourlyRate
                                  ).toFixed(2)}
                                </TableCell>
                                <TableCell className="p-2.5"></TableCell>
                              </TableRow>
                              <TableRow
                                className={`${
                                  item.required
                                    ? bgStatus(section.status)
                                    : bgStatus(item.status)
                                } hover:${bgStatus(item.status)}`}
                              >
                                <TableCell className="p-2.5"></TableCell>
                                <TableCell className="p-2.5">
                                  2: {item.name} (Part)
                                  {item.link && (
                                    <Link
                                      href={item.link}
                                      className="text-blue-500 block"
                                      target="_blank"
                                    >
                                      Order here
                                    </Link>
                                  )}
                                </TableCell>
                                <ShowPartPrice part={item} className="p-2.5" />
                                <TableCell className="p-2.5"></TableCell>
                              </TableRow>
                              {subParts.map((subPart, index) => (
                                <TableRow
                                  className={`text-xs md:text-sm ${
                                    item.required
                                      ? bgStatus(section.status)
                                      : bgStatus(item.status)
                                  } hover:${bgStatus(item.status)}`}
                                  key={subPart.id}
                                >
                                  <TableCell className="p-2.5"></TableCell>
                                  <TableCell className="p-2.5">
                                    {`${index + 3}: ${subPart.name}`}
                                    {subPart.link && (
                                      <Link
                                        href={subPart.link}
                                        className="text-blue-500 block"
                                        target="_blank"
                                      >
                                        Order here
                                      </Link>
                                    )}
                                  </TableCell>
                                  <ShowPartPrice
                                    part={subPart}
                                    className="p-2.5"
                                  />
                                  <TableCell className="p-2.5"></TableCell>
                                </TableRow>
                              ))}
                            </>
                          )}
                        </>
                      );
                    })}
                </>
              ))}
              <TableRow>
                <TableCell colSpan={5} className="p-2.5"></TableCell>
              </TableRow>
              {estimate.status === "pending" && acceptedPrice != 0 && (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="font-semibold text-base p-2.5"
                  >
                    Estimate Total
                  </TableCell>
                  <TableCell className="text-right font-semibold text-base p-2.5">
                    ${estimate.price}
                  </TableCell>
                  <TableCell className="p-2.5"></TableCell>
                </TableRow>
              )}

              {/* {estimate.status === "pending" && acceptedPrice != 0 && ()} */}
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="font-semibold text-base p-2.5"
                >
                  Accepted Total
                </TableCell>
                <TableCell className="text-right font-semibold text-base p-2.5">
                  ${acceptedPrice}
                </TableCell>
                <TableCell className="p-2.5"></TableCell>
              </TableRow>
            </TableBody>

            {/* <TableFooter> */}

            {/* </TableFooter> */}
          </Table>
        </div>
      </div>

      {/* <hr className="h-0.5 bg-gray-500" /> */}

      {/* md:grid-cols-2 */}
      {/* <div className="grid grid-cols-1 gap-5 mt-5 mb-6">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Estimate Details</h3>
          <div className="flex items-center justify-between">
            <p className="font-semibold text-base">Quoted Price: </p>
            <p className="text-sm font-medium">${estimate.price}</p>
          </div>
          {estimate.status === "accepted" && (
            <div className="flex items-center justify-between">
              <p className="font-semibold text-base">Accepted Price: </p>
              <p className="text-sm font-medium">${acceptedPrice}</p>
            </div>
          )}
          <div className="flex items-center justify-between">
            <p className="font-semibold text-base">Status: </p>
            <p
              className={`text-sm capitalize font-medium ${statusClass(
                isPast(estimate.expiredAt) && estimate.status !== "accepted"
                  ? "expired"
                  : estimate.status
              )}`}
            >
              {isPast(estimate.expiredAt) && estimate.status !== "accepted"
                ? "Expired"
                : estimate.status}
            </p>
          </div>
          {estimate.paidAt && (
            <div className="flex items-center justify-between">
              <p className="font-semibold text-base">Paid at: </p>
              <p className="text-sm font-medium text-blue-500">
                {estimate.paidAt.toLocaleString("en-US", {
                  year: "numeric",
                  month: "numeric",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between">
            <p className="font-semibold text-base">Created on: </p>
            <p className="text-sm font-medium">
              {estimate.createdAt.toLocaleString("en-US", {
                year: "numeric",
                month: "numeric",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <div className="flex items-center justify-between">
            <p className="font-semibold text-base">Expire on: </p>
            <p className="text-sm font-medium text-red-500">
              {estimate.expiredAt?.toLocaleString("en-US", {
                year: "numeric",
                month: "numeric",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Additional Notes</h3>
          <p>
            Estimate based on current damage assessment. Costs may vary due to
            part avaiability and repair complexity. Valid for 30 days. Taxes and
            fees not included; added to the final invoice.
          </p>
        </div>
      </div> */}

      {/* <hr className="h-0.5 bg-gray-500" />

      <div className="mt-5 mb-6">
        <h3 className="text-lg font-semibold mb-2">Terms and Conditions</h3>
        <p>
          By signing below, the customer agrees to the repair estimate and
          authorizes &quot;My Mechanic&quot; to proceed with the repair,
          understanding that additional costs may apply and will be discussed.
        </p>
      </div> */}

      {/* <hr className="h-3 bg-[#FFC638]" /> */}

      {!isAdmin &&
        !isPast(estimate.expiredAt) &&
        estimate.status === "pending" && (
          <div className="flex items-center justify-center gap-3 mt-5">
            <Button
              variant="destructive"
              className="px-6"
              onClick={() => handleSubmit("rejected")}
            >
              Reject
            </Button>
            <Button
              variant="theme-blue"
              className="px-6"
              onClick={() => handleSubmit("accepted")}
              disabled={!isAnySectionAccepted}
            >
              Confirm
            </Button>
            {/* <Button
              variant="theme-blue"
              className="px-6"
              onClick={() => handleSubmit("all")}
            >
              Accept All
            </Button> */}
          </div>
        )}

      <div className="flex flex-wrap items-center justify-center gap-3">
        {!isAdmin &&
          estimate.status === "accepted" &&
          !estimate.paidAt &&
          isOwner && (
            <div className="mt-5">
              <Button
                variant="theme-blue"
                className="px-6"
                onClick={() => setOpenPaymentDialog(true)}
              >
                Payout ${acceptedPrice}
              </Button>
            </div>
          )}

        {!isAdmin && estimate.status === "accepted" && !isTimeSlotSelected && (
          <div className="mt-5">
            <Button
              variant="theme-blue"
              className="px-6"
              onClick={() => setOpenSlotDialog(true)}
            >
              Select Schedule
            </Button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center mt-5">
        <div className="flex items-center gap-3">
          <p className="font-semibold text-base">Status: </p>
          <p
            className={`text-sm capitalize font-medium ${statusClass(
              isPast(estimate.expiredAt) && estimate.status !== "accepted"
                ? "expired"
                : estimate.status
            )}`}
          >
            {isPast(estimate.expiredAt) && estimate.status !== "accepted"
              ? "Expired"
              : estimate.status}
          </p>
        </div>
      </div>

      {userId && walletBalance && (
        <PaymentDialog
          open={openPaymentDialog}
          onClose={() => setOpenPaymentDialog(false)}
          acceptedPrice={acceptedPrice}
          walletBalance={walletBalance}
          estimateId={estimate.id}
          userId={userId}
        />
      )}

      <SlotSelection
        isOpen={openSlotDialog}
        onClose={() => setOpenSlotDialog(false)}
        timeSlots={estimate.timeSlots}
      />
    </>
  );
}

function ShowStatus({ status }: { status: string }) {
  const statusClass =
    status === "accepted"
      ? "border-green-500 text-green-500"
      : status === "rejected"
      ? "border-red-500 text-red-500"
      : "";

  return (
    (status === "accepted" || status === "rejected") && (
      <div
        className={`text-xs md:text-sm w-16 md:w-24 text-center border-[1.5px] md:border-2 p-0.5 rounded capitalize ${statusClass}`}
      >
        {status}
      </div>
    )
  );
}
