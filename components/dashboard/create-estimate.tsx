"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  estimateFee,
  getEstimateTotal,
  importance,
  isOwnerMechanic,
  newSection,
  randomString,
  toRoman,
} from "@/lib/utils";
import { CalendarDays, CircleX, FilePenLine, Save, Send } from "lucide-react";
import { Dispatch, SetStateAction, useEffect, useMemo, useState } from "react";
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
  ActionResponse,
  APIResponse,
  EstimatePartItem,
  EstimateSection,
  SelectedSlots,
  TimeSlotData,
  UserVehicles,
} from "@/types";
import AddParts from "./add-parts";
import AddPartsItem from "./add-parts";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import {
  createEstimate,
  createUserEstimate,
  updateEstimate,
} from "@/lib/actions/mechanic";
import { toast } from "sonner";
import {
  Make,
  PartItem,
  Section as PrismaSection,
  WorkingSchedule,
} from "@/prisma/client";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import NextButton from "../next-button";
import SelectVehicle from "./select-vehicle";
import BackButton from "../back-button";
import { InfoAlert } from "./alert";
import { Checkbox } from "../ui/checkbox";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import TimeSlotSelector from "./time-slot-selector";
import SendLink from "./send-link";
import { ShowPartPrice } from "./estimate-parts";

export default function CreateEstimate({
  type,
  id,
  mechanicId,
  labourTime,
  hourlyRate,
  isEdit,
  setIsEdit,
  isSend,
  setIsSend,
  estimate,
  transportId,
  makes,
  schedules,
}: {
  type: "request" | "upload" | "direct";
  id: string | null;
  mechanicId: string;
  labourTime: string;
  hourlyRate: number;
  isEdit: boolean;
  setIsEdit: Dispatch<SetStateAction<boolean>>;
  isSend: boolean;
  setIsSend: Dispatch<SetStateAction<boolean>>;
  estimate: any;
  transportId: string;
  makes?: Make[];
  schedules: WorkingSchedule[];
}) {
  const router = useRouter();
  const [loading, setLoading] = useRecoilState(loadingState);
  const [isCreating, setIsCreating] = useState(
    isSend || isEdit || type === "direct" ? true : false
  );

  const [section, setSection] = useState<EstimateSection>(
    newSection(hourlyRate)
  );
  const [items, setItems] = useState<EstimateSection[]>(() => {
    if (isEdit) {
      const sections = estimate.sections.map((section: any) => {
        return {
          ...section,
          method: "add",
          price: Number(section.price),
          workingHours: Number(section.workingHours),
          hourlyRate: Number(section.hourlyRate),
          parts: section.parts.map((part: PartItem) => {
            return {
              ...part,
              price: Number(part.price),
              isSubLabor: part.workingHours ? true : false,
              workingHours: part.workingHours ?? 0,
            };
          }),
        };
      });

      return sections as EstimateSection[];
    }
    return [];
  });
  const [user, setUser] = useState({
    email: estimate?.user ? estimate.user.email : "",
    phone: estimate?.user ? estimate.user.phone : "",
  });
  const [isWithVehicle, setIsWithVehicle] = useState(true);
  const [vehicleId, setVehicleId] = useState(transportId);
  const [userVehicles, setUserVehicles] = useState<UserVehicles[]>([]);
  const [estimateId, setEstimateId] = useState(isSend ? estimate.id : "");
  const [link, setLink] = useState(() => {
    if (isSend) {
      return `${process.env.NEXT_PUBLIC_BASE_URL}/estimate/${estimateId}`;
    }
    return "";
  });

  const [step, setStep] = useState<"user" | "vehicle" | "parts" | "link">(
    () => {
      // if (type === "direct") {
      //   return "user";
      // }

      if (isSend) {
        return "link";
      }
      return "parts";
    }
  );
  const [isTimeSlotOpen, setIsTimeSlotOpen] = useState(false);
  const [timeSlots, setTimeSlots] = useState<TimeSlotData[]>([]);

  useEffect(() => {
    const sessionItems = localStorage.getItem("estimateItems");
    const estimateSessionItem = sessionItems ? JSON.parse(sessionItems) : {};

    if (estimateSessionItem && estimateSessionItem.id === id) {
      setIsCreating(true);
      setItems(estimateSessionItem.items as EstimateSection[]);
    }
  }, []);

  const handleSendEstimate = async (slots: TimeSlotData[] | null) => {
    // if (
    //   type === "direct" &&
    //   !isOwnerMechanic(mechanicId) &&
    //   !confirm(
    //     `Are you sure you want to create an estimate? You will be charged for $${estimateFee()} for creating estimate.`
    //   )
    // ) {
    //   return;
    // }

    // if (type === "direct" && !user.email && !user.phone) {
    //   toast.error("Please fill in user email or phone number.");
    //   return;
    // }

    setLoading(true);

    // create estimate
    const response: ActionResponse = await createEstimate({
      mechanicId: mechanicId,
      estimateRequestId: type === "request" ? id : null,
      uploadEstimateId: type === "upload" ? id : null,
      sections: items,
      vehicleId: vehicleId !== "" ? vehicleId : null,
      user,
      timeSlots: slots,
    });

    if (response.success) {
      toast.success("Estimate has been created successfully.");
      localStorage.removeItem("estimateItems");
      if (type === "direct") {
        // setSection(newSection(hourlyRate));
        // setItems([]);
        // setUser({ email: "", phone: "" });
        // if (type === "direct") {
        //   setStep("user");
        // } else {
        //   setStep("parts");
        // }
        setLink(response.link!);
        setEstimateId(response.id!);

        setStep("link");
      } else {
        router.push(`/mechanic/direct-estimates/${response.id!}`);
      }
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  };

  const handleUpdateEstimate = async (slots: TimeSlotData[] | null) => {
    setLoading(true);

    // update estimate
    const response: ActionResponse = await updateEstimate({
      estimateId: estimate.id,
      sections: items,
      vehicleId: vehicleId !== "" ? vehicleId : null,
      user,
      timeSlots: slots,
    });
    if (response.success) {
      toast.success("Estimate has been updated successfully.");
      setIsEdit(false);
    } else {
      toast.error(response.message);
    }
    setLoading(false);
  };

  const handleSaveEstimate = async () => {
    if (
      !confirm(
        "Do you want to save estimate for future use? All items you added to list will be saved and next time visiting this page will be shown automatically in your estimate list."
      )
    ) {
      return;
    }

    setLoading(true);

    // store items into local storage
    localStorage.setItem(
      "estimateItems",
      JSON.stringify({
        id: id,
        items: items,
      })
    );
    toast.success("Estimate has been saved successfully.");

    setLoading(false);
  };

  const handleNextClick = async () => {
    if (step === "user") {
      if (!user.email && !user.phone) {
        toast.error("Please fill in user email and phone number.");
        return;
      }

      setStep("parts");

      // if (isWithVehicle) {
      //   setLoading(true);
      //   const request = await fetch(
      //     `/api/transports/user-estimate?email=${user.email}&phone=${user.phone}`
      //   );
      //   const response: APIResponse = await request.json();

      //   const allMakes = makes ? makes.map((make) => make.name) : [];
      //   const filteredMakes = response.data.filter((vehicle: UserVehicles) =>
      //     allMakes.includes(vehicle.make)
      //   );

      //   if (filteredMakes.length > 0) {
      //     setUserVehicles(filteredMakes);
      //   }

      //   setLoading(false);
      //   setStep("vehicle");
      // } else {
      //   setStep("parts");
      // }
    }
    //  else if (step === "vehicle") {
    //   if (!vehicleId) {
    //     toast.error("Please select a vehicle.");
    //     return;
    //   }
    //   setStep("parts");
    // }
  };
  const handleBackClick = () => {
    if (step === "parts") {
      if (isWithVehicle) {
        setStep("vehicle");
      } else {
        setStep("user");
      }
    } else if (step === "vehicle") {
      setStep("user");
    }
  };

  const handleSaveSlots = (selectedSlots: TimeSlotData[]) => {
    setTimeSlots(selectedSlots);
    if (isEdit) {
      handleUpdateEstimate(selectedSlots);
    } else {
      handleSendEstimate(selectedSlots);
    }
  };

  const workingHours = useMemo(
    () => items.reduce((acc, item) => item.workingHours + acc, 0),
    [items]
  );

  const estimateTotal = useMemo(() => {
    return getEstimateTotal(items);
  }, [items]);

  return (
    <>
      {type === "direct" && step === "user" && !isOwnerMechanic(mechanicId) && (
        <InfoAlert
          heading=""
          content={`Free for the first 90 days, then just $${estimateFee()} for each estimate approved by the customer.`}
        />
      )}

      {!isCreating ? (
        <div className="flex justify-center">
          <Button
            variant="theme-blue"
            size="xs"
            className="text-xs md:text-sm"
            onClick={() => setIsCreating(true)}
          >
            {isEdit ? "Update" : "Send"} Estimate
          </Button>
        </div>
      ) : (
        <Card className="w-full">
          <CardHeader className="px-4 pb-2 pt-4 md:px-6">
            {type !== "direct" && (
              <CardTitle>
                {/* <div className="flex items-center justify-between">
                  <span>{isEdit ? "Update" : "Create"} Estimate</span>
                  <span
                    title="Reset Estimate"
                    className="cursor-pointer"
                    onClick={() => setIsCreating(false)}
                  >
                    <CircleX width={18} className="text-red-500" />
                  </span>
                </div> */}
              </CardTitle>
            )}
          </CardHeader>

          <CardContent className="px-4 md:px-6">
            {type === "direct" && (
              <>
                {step === "user" && (
                  <div className="">
                    <h3 className="text-sm md:text-lg font-medium text-theme-blue">
                      User Details{" "}
                      <span className="text-xs text-blue-400">
                        (Use email to send estimate link to customer)
                        {/* or phone */}
                      </span>
                    </h3>
                    {/* md:grid-cols-2 gap-2 md:gap-4 */}
                    <div className="grid grid-cols-1 mt-2">
                      <Input
                        type="email"
                        id="email"
                        placeholder="User Email Address"
                        value={user.email}
                        onChange={(e) =>
                          setUser({ ...user, email: e.target.value })
                        }
                      />
                      {/* <Input
                        type="text"
                        id="phone"
                        placeholder="User Phone Number"
                        value={user.phone}
                        onChange={(e) =>
                          setUser({ ...user, phone: e.target.value })
                        }
                      /> */}
                      {/* <div className="flex items-center space-x-2">
                        <Checkbox
                          id="isWithVehicle"
                          checked={
                            estimate
                              ? estimate.vehicleId
                                ? false
                                : true
                              : false
                          }
                          onCheckedChange={(value) => setIsWithVehicle(!value)}
                        />
                        <label
                          htmlFor="isWithVehicle"
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          Send estimate without vehicle
                        </label>
                      </div> */}
                    </div>
                  </div>
                )}

                {step === "vehicle" && (
                  <SelectVehicle
                    makes={makes as Make[]}
                    vehicle={estimate ? estimate.vehicle : null}
                    onSelect={(vehicleId) => {
                      setVehicleId(vehicleId);
                      setStep("parts");
                    }}
                    userVehicles={userVehicles}
                    setUserVehicles={setUserVehicles}
                  />
                )}
              </>
            )}
            {step === "parts" && items.length > 0 && (
              <div className="pb-5 border-b mb-5">
                <h3 className="text-lg font-semibold mb-2 mt-3">
                  Estimate Job Items
                </h3>
                <div className="rounded-md border pb-2">
                  <Table>
                    <TableCaption>A list of parts items.</TableCaption>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="text-black">#</TableHead>
                        <TableHead className="text-black">Part</TableHead>
                        <TableHead className="text-black">Price</TableHead>
                        <TableHead className="text-black">Total</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item: EstimateSection, index: number) => (
                        <>
                          <TableRow key={item.id}>
                            <TableCell
                              colSpan={4}
                              className="text-black font-semibold text-xs md:text-sm"
                            >
                              {index + 1}: {item.type} {item.title}
                              {item.priority &&
                                `(${importance(item.priority)})`}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-x-3">
                                <span
                                  className="cursor-pointer"
                                  title="Edit Item"
                                  onClick={() => {
                                    const sectionItem = items.find(
                                      (itemSection) => itemSection.id == item.id
                                    ) as EstimateSection;

                                    setSection({
                                      ...sectionItem,
                                      method: "update",
                                    });
                                  }}
                                >
                                  <FilePenLine
                                    width={18}
                                    className="text-blue-500"
                                  />
                                </span>
                                <span
                                  className="cursor-pointer"
                                  title="Delete Item"
                                  onClick={() => {
                                    if (
                                      confirm(
                                        "Are you sure you want to delete section? This action is irreversible."
                                      )
                                    ) {
                                      setItems(
                                        items.filter(
                                          (itemSection) =>
                                            itemSection.id !== item.id
                                        )
                                      );
                                    }
                                  }}
                                >
                                  <CircleX
                                    width={18}
                                    className="text-red-500"
                                  />
                                </span>
                              </div>
                            </TableCell>
                          </TableRow>
                          <TableRow className="text-xs md:text-sm">
                            <TableCell>{toRoman(1)}</TableCell>
                            <TableCell>Labor (Required)</TableCell>
                            <TableCell>
                              {item.workingHours} x ${item.hourlyRate}
                            </TableCell>
                            <TableCell>
                              $
                              {(item.hourlyRate * item.workingHours).toFixed(2)}
                            </TableCell>
                            <TableCell></TableCell>
                          </TableRow>
                          {item.parts
                            .filter((i) => !i.parentPartId)
                            .map((part: EstimatePartItem, idx: number) => {
                              // const isSubLabor =
                              //   !part.required && part.workingHours != null;
                              const isSubLabor = part.required
                                ? false
                                : part.workingHours != 0;

                              const subParts = item.parts.filter(
                                (p) => p.parentPartId == part.id
                              );

                              const subPartsTotal = isSubLabor
                                ? subParts.reduce(
                                    (acc, subPartItem) =>
                                      acc +
                                      subPartItem.price *
                                        Number(subPartItem.quantity),
                                    0
                                  ) +
                                  item.hourlyRate * part.workingHours +
                                  part.price * Number(part.quantity)
                                : 0;

                              return (
                                <>
                                  <TableRow
                                    key={part.id}
                                    className="text-xs md:text-sm"
                                  >
                                    <TableCell>{toRoman(idx + 2)}</TableCell>
                                    <TableCell colSpan={isSubLabor ? 2 : 1}>
                                      {part.name} (
                                      {part.required
                                        ? "Required"
                                        : `Optional${
                                            isSubLabor ? " + Sub Labor" : ""
                                          }`}
                                      )
                                      {part.showLink && (
                                        <Link
                                          className="text-blue-500 block"
                                          href={part.link}
                                          target="_blank"
                                        >
                                          Order link
                                        </Link>
                                      )}
                                    </TableCell>
                                    {isSubLabor ? (
                                      <>
                                        <TableCell>
                                          ${subPartsTotal.toFixed(2)}
                                        </TableCell>
                                      </>
                                    ) : (
                                      <ShowPartPrice part={part} />
                                    )}
                                    <TableCell></TableCell>
                                  </TableRow>
                                  {subParts.length > 0 && (
                                    <>
                                      <TableRow>
                                        <TableCell></TableCell>
                                        <TableCell>1: Sub Labor</TableCell>
                                        <TableCell>
                                          {part.workingHours} x $
                                          {item.hourlyRate}
                                        </TableCell>
                                        <TableCell>
                                          $
                                          {(
                                            part.workingHours * item.hourlyRate
                                          ).toFixed(2)}
                                        </TableCell>
                                        <TableCell></TableCell>
                                      </TableRow>
                                      <TableRow>
                                        <TableCell></TableCell>
                                        <TableCell>
                                          2: {part.name}{" "}
                                          {part.showLink && (
                                            <Link
                                              className="text-blue-500 block"
                                              href={part.link}
                                              target="_blank"
                                            >
                                              Order link
                                            </Link>
                                          )}
                                        </TableCell>
                                        <ShowPartPrice part={part} />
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
                          <TableRow>
                            <TableCell></TableCell>
                            <TableCell
                              colSpan={3}
                              className="font-semibold text-xs md:text-sm"
                            >
                              Total
                            </TableCell>
                            <TableCell className="text-right font-semibold text-xs md:text-sm">
                              $
                              {(
                                item.parts.reduce(
                                  (acc, part) =>
                                    acc +
                                    part.price * Number(part.quantity) +
                                    item.hourlyRate * part.workingHours,
                                  0
                                ) +
                                item.hourlyRate * item.workingHours
                              ).toFixed(2)}
                            </TableCell>
                          </TableRow>
                        </>
                      ))}
                    </TableBody>
                    <TableFooter>
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className="font-semibold text-xs md:text-sm"
                        >
                          Estimate Total
                        </TableCell>
                        <TableCell className="text-right font-semibold text-xs md:text-sm">
                          ${estimateTotal.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  </Table>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3 mt-8">
                  <Button
                    variant="theme-blue"
                    size="xs"
                    className="flex items-center justify-center rounded-lg text-white flex-shrink-0 text-xs md:text-sm"
                    onClick={() =>
                      isEdit
                        ? handleUpdateEstimate(null)
                        : handleSendEstimate(null)
                    }
                  >
                    {isEdit ? (
                      <FilePenLine width={16} className="mr-2" />
                    ) : (
                      <Send width={16} className="mr-2" />
                    )}
                    <span>{isEdit ? "Update" : "Send"} Estimate</span>
                  </Button>
                  <Button
                    variant="theme-blue"
                    size="xs"
                    className="flex items-center justify-center rounded-lg text-white flex-shrink-0"
                    onClick={() => setIsTimeSlotOpen(true)}
                  >
                    <CalendarDays size={18} className="mr-2" />
                    <span>Attach Schedule & {isEdit ? "Update" : "Send"}</span>
                  </Button>
                  {type !== "direct" && (
                    <Button
                      variant="theme-blue"
                      size="xs"
                      className="flex items-center justify-center rounded-lg text-white flex-shrink-0 text-xs md:text-sm"
                      onClick={handleSaveEstimate}
                    >
                      <Save width={16} className="mr-2" />
                      <span>Save Estimate</span>
                    </Button>
                  )}
                </div>
              </div>
            )}
            {step === "parts" && (
              <AddPartsItem
                section={section}
                setSection={setSection}
                items={items}
                setItems={setItems}
                hourlyRate={hourlyRate}
                labourTime={labourTime}
              />
            )}

            {step === "link" && (
              <SendLink
                link={link}
                estimateId={estimateId}
                user={user}
                setUser={setUser}
                isSend={isSend}
                setIsSend={setIsSend}
                mechanicId={mechanicId}
              />
            )}

            {/* {type == "direct" && (
              <>
                <div className="flex item-center justify-center gap-5 mt-8">
                  {step !== "user" && <BackButton onClick={handleBackClick} />}

                  {step === "user" && <NextButton onClick={handleNextClick} />}
                </div>
              </>
            )} */}
          </CardContent>
        </Card>
      )}

      <TimeSlotSelector
        isOpen={isTimeSlotOpen}
        onClose={() => setIsTimeSlotOpen(false)}
        mechanicId={mechanicId!}
        jobDurationHours={workingHours}
        workingSchedules={schedules}
        onSave={handleSaveSlots}
      />
    </>
  );
}
