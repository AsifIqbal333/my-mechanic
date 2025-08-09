"use client";

import { Button } from "@/components/ui/button";
import { CircleHelp, CirclePlus, CircleX, Info, Trash } from "lucide-react";
import { Dispatch, FormEvent, SetStateAction, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { EstimatePartItem, EstimateSection, KeyValue } from "@/types";
import { cn, importanceTypes, newSection, randomString } from "@/lib/utils";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface PageProps {
  section: EstimateSection;
  setSection: Dispatch<SetStateAction<EstimateSection>>;
  items: EstimateSection[];
  setItems: Dispatch<SetStateAction<EstimateSection[]>>;
  hourlyRate: number;
  labourTime: string;
}

export default function AddPartsItem({
  section,
  setSection,
  items,
  setItems,
  hourlyRate,
  labourTime,
}: PageProps) {
  const addPartItem = (
    required: boolean,
    isSubLabor?: boolean,
    partId?: string
  ) => {
    setSection({
      ...section,
      parts: [
        ...section.parts,
        {
          id: randomString(),
          name: "",
          quantity: 1,
          price: 0,
          link: "",
          showLink: false,
          isResponded: false,
          status: "pending",
          required,
          isSubLabor: isSubLabor ?? false,
          workingHours: 0,
          parentPartId: partId ?? null,
        },
      ],
    });
  };

  const addNewSection = () => {
    // !section.priority  ||
    if (!section.title) {
      toast.error("Title is required");
      return;
    }
    if (section.workingHours === 0) {
      toast.error("Labor time should be greater than 0");
      return;
    }

    // setItems((state) => [...state, section]);
    // check if the section is already in items list then update else added
    const existingSection = items.find((item) => item.id === section.id);
    if (existingSection) {
      setItems(
        items.map((item) => {
          return item.id === section.id
            ? {
                ...section,
                parts: section.parts.map((item) => {
                  return {
                    ...item,
                    price: item.showLink ? 0 : item.price,
                  };
                }),
                price:
                  section.parts.reduce(
                    (acc, item) =>
                      acc +
                      (item.showLink
                        ? item.isSubLabor
                          ? item.workingHours * section.hourlyRate
                          : 0
                        : item.price * Number(item.quantity)),
                    0
                  ) +
                  section.workingHours * hourlyRate,
              }
            : item;
        })
      );
    } else {
      setItems((state) => [
        ...state,
        {
          ...section,
          parts: section.parts.map((item) => {
            return {
              ...item,
              price: item.showLink ? 0 : item.price,
            };
          }),
          price:
            section.parts.reduce(
              (acc, item) =>
                acc +
                (item.showLink
                  ? item.isSubLabor
                    ? item.workingHours * section.hourlyRate
                    : 0
                  : item.price * Number(item.quantity)),
              0
            ) +
            section.workingHours * hourlyRate,
        },
      ]);
    }

    // set section to default value
    setSection(newSection(hourlyRate));
  };

  const removePartItem = (partId: string) => {
    setSection({
      ...section,
      parts: section.parts.filter((item) => item.id !== partId),
    });
  };

  const jobTypes = ["R&R", "R"];
  const priorities = [
    {
      title: "Now",
      value: "NOW",
      class: "border-red-600",
      active: "bg-red-600 text-white",
    },
    {
      title: "Rec",
      value: "REC",
      class: "border-orange-400",
      active: "bg-orange-400 text-white",
    },
    {
      title: "Soon",
      value: "FUT",
      class: "border-yellow-200",
      active: "bg-yellow-200 text-white",
    },
  ];

  return (
    <>
      <div className="flex items-center gap-3 mb-3">
        <h3 className="text-lg font-semibold">Job Details</h3>
        <Dialog>
          <DialogTrigger asChild>
            <CircleHelp width={18} className="cursor-pointer text-blue-500" />
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl md:max-w-2xl overflow-scroll max-h-[96vh] scrollbar-hide">
            <DialogHeader>
              <DialogTitle>Key Term Explain</DialogTitle>
              <DialogDescription>
                Here are details for each key term used on &quot;Part
                Details&quot; section.
              </DialogDescription>
            </DialogHeader>
            <p className="text-sm font-normal">
              <b className="text-blue-500">Priority (Optional): </b>There are
              three type of priorities you can use for a section..
            </p>
            <div className="">
              <h4 className="text-base font-semibold mb-1">
                Recommended Now (NOW)
              </h4>
              <p className="text-sm font-normal">
                Indicates urgent repairs that require immediate attention.
              </p>
            </div>
            <div className="">
              <h4 className="text-base font-semibold mb-1">
                Additional Recommendation (Rec)
              </h4>
              <p className="text-sm font-normal">
                Suggess additional repairs or services to enhance the
                vehicle&apos;s performance or prevent future issues.
              </p>
            </div>
            <div className="">
              <h4 className="text-base font-semibold mb-1">
                Recommended in Near Future (Soon)
              </h4>
              <p className="text-sm font-normal">
                Highlights repairs that will likely to be needed soon but are
                not urgent now.
              </p>
            </div>
            <p className="text-sm font-normal">
              <b className="text-blue-500">Job Title (Required): </b>Job title
              refers a section or groups related repair tasks or parts into a
              single unit. Each job title represents a specific repair area or
              task (e.g., &quot;Front Brake Replacement&quot;).
            </p>
            <div className="">
              <h4 className="text-base font-semibold mb-1">
                R&R (Remove and Replace)
              </h4>
              <p className="text-sm font-normal">
                This type of job involves removing damaged or worn-out parts
                from the vehicle and replacing them with new or functional
                parts. It is typically used for repairs that require
                disassembling, removing, and installing new components. There
                are two types of jobs for reference explained below which are
                optional to choose.
              </p>
            </div>
            <div className="">
              <h4 className="text-base font-semibold mb-1">R (Repair Only)</h4>
              <p className="text-sm font-normal">
                This type of job involves repairing existing parts without
                removing and replacing them. It is used when the component is
                repairable and does not require full replacement.
              </p>
            </div>
            <p className="text-sm font-normal">
              <b className="text-blue-500">Labor Time (Required): </b>Labour
              time refers to the estimated amount of time required to complete a
              specific job or repair task. This includes the time a you will
              spends diagnosing, removing, repairing, replacing, and testing the
              affected parts of a vehicle. Accurately estimating labour time is
              essential for providing clear and transparent job estimates to
              customers.
            </p>
            <p className="text-sm font-normal">
              <b className="text-blue-500">Required Part: </b>This button when
              on click will add a required job part to job section meaning this
              job part item must be accepted by the customer.
            </p>
            <p className="text-sm font-normal">
              <b className="text-blue-500">Optional Part: </b>This button when
              on click will add a optional job part to job section meaning
              customer can accept or decline this job part item.
            </p>
            <p className="text-sm font-normal">
              <b className="text-blue-500">Part Name (Required): </b>The name of
              part item.
            </p>
            <p className="text-sm font-normal">
              <b className="text-blue-500">Quantity (Required): </b>The number
              of part item required for the job.
            </p>
            <p className="text-sm font-normal">
              <b className="text-blue-500">Unit Price (Required): </b>The price
              of each part item.
            </p>
            <p className="text-sm font-normal">
              <b className="text-blue-500">Link (Optional): </b>The link of part
              item on specific store if you are purchasing it online. This is
              only for reference for your future use if you want to buy the part
              in future in case customer accept your estimate then you can see
              the purchasing link.
            </p>
            <p className="text-sm font-normal">
              <b className="text-blue-500">
                Show purchasing link to customer (Optional):{" "}
              </b>
              If you select it then the customer will see this link when they
              view the estimate.
            </p>
            <p className="text-sm font-normal">
              <b className="text-blue-500">Save & Add Job: </b>
              Add this job section to list and add new section if required.
            </p>
          </DialogContent>
        </Dialog>
      </div>
      <div className="w-full border-b pb-3">
        {/* <h3 className="text-lg font-semibold mb-2">Job Details</h3> */}
        <div className="flex items-center gap-4 sm:gap-5 md:gap-8 mb-4">
          <Label className="">Priority</Label>
          <div className="flex items-center gap-4 sm:gap-5 cursor-pointer">
            {priorities.map((priority) => (
              <div
                key={priority.title}
                className={`border-2 ${priority.class} rounded px-1.5 ${
                  section.priority === priority.value ? priority.active : ""
                }`}
                onClick={() =>
                  setSection({ ...section, priority: priority.value })
                }
              >
                {priority.title}
              </div>
            ))}
          </div>
        </div>

        <div className="grid items-center gap-2">
          <Label htmlFor="sectionTitle" className="flex items-center gap-2">
            <span>Job Title</span>
          </Label>
          <div className="flex items-center gap-3">
            <div className="flex flex-col gap-2">
              {jobTypes.map((type) => (
                <div key={type} className="flex items-center space-x-2">
                  <Checkbox
                    id={type}
                    // value={section.type}
                    checked={section.type === type}
                    onCheckedChange={() => setSection({ ...section, type })}
                  />
                  <label
                    htmlFor={type}
                    className="text-xs md:text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    {type}
                  </label>
                </div>
              ))}
            </div>
            <Input
              type="text"
              id="sectionTitle"
              placeholder="Enter job section title"
              value={section.title}
              onChange={(e) =>
                setSection({ ...section, title: e.target.value })
              }
            />
          </div>
        </div>

        <div className="mt-5">
          <div className="flex md:flex-col items-center gap-2">
            <Label className="w-3/4 md:w-full">
              Labor Time{" "}
              {labourTime && (
                <small className="font-normal text-red-500 text-xs block md:inline-block">
                  (Est. {labourTime})
                </small>
              )}
            </Label>
            <div className="flex items-center gap-2 border rounded w-full">
              <Input
                type="number"
                id="workingHours"
                placeholder="Labor hours"
                value={section.workingHours == 0 ? "" : section.workingHours}
                onChange={(e) =>
                  setSection({
                    ...section,
                    workingHours: Number(e.target.value),
                  })
                }
                className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
              />
              <span className="pr-2">hrs</span>
            </div>
          </div>
          {/* <small className="text-red-500 md:hidden">
            Est. working hours: {labourTime}
          </small> */}
        </div>

        {/* part items start */}
        <div className="px-4">
          {section.parts.length > 0 && (
            <h3 className="text-lg font-semibold mb-2 mt-3">Part Items</h3>
          )}

          {section.parts
            .filter((item) => !item.parentPartId)
            .map((part: EstimatePartItem, partIndex: number) => {
              const subParts = section.parts.filter(
                (item) => item.parentPartId == part.id
              );

              return (
                <div
                  key={part.id}
                  className={`space-y-0 md:space-y-3 !mt-3 !pb-3 border-t`}
                >
                  <div className="flex items-center justify-between mt-2 mb-1 md:mb-0">
                    <p>
                      Type:{" "}
                      {part.required
                        ? "Required"
                        : `Optional ${part.isSubLabor ? " + Sub Labor" : ""}`}
                    </p>
                    <div
                      className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-red-100 flex items-center justify-center cursor-pointer"
                      onClick={() => removePartItem(part.id)}
                    >
                      <Trash size={16} className="text-red-500" />
                    </div>
                  </div>
                  {!part.required && part.isSubLabor && (
                    <div className="flex items-center gap-2 border rounded w-full">
                      <Input
                        type="number"
                        id="workingHours"
                        placeholder="Labor hours"
                        value={part.workingHours == 0 ? "" : part.workingHours}
                        onChange={(e) => {
                          setSection({
                            ...section,
                            parts: section.parts.map((i) => {
                              if (i.id === part.id) {
                                return {
                                  ...i,
                                  workingHours: Number(e.target.value),
                                };
                              }
                              return i;
                            }),
                          });
                        }}
                        className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                      <span className="pr-2">hrs</span>
                    </div>
                  )}

                  <div className="grid w-full items-center gap-1.5">
                    <Label htmlFor="partName">Part Name</Label>
                    <Input
                      type="text"
                      id="partName"
                      placeholder="Enter part name"
                      value={part.name}
                      onChange={(e) => {
                        setSection({
                          ...section,
                          parts: section.parts.map((i) => {
                            if (i.id === part.id) {
                              return { ...i, name: e.target.value };
                            }
                            return i;
                          }),
                        });
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 md:pt-0">
                    <div className="flex md:grid md:w-full items-center gap-4 md:gap-1.5">
                      <Label htmlFor="quantity" className="w-[60%] md:w-full">
                        Quantity
                      </Label>
                      <Input
                        type="number"
                        id="quantity"
                        placeholder="Enter quantity"
                        value={part.quantity}
                        onChange={(e) => {
                          setSection({
                            ...section,
                            parts: section.parts.map((i) => {
                              if (i.id === part.id) {
                                return { ...i, quantity: e.target.value };
                              }
                              return i;
                            }),
                          });
                        }}
                      />
                    </div>
                    <div className="flex md:grid md:w-full items-center gap-4 md:gap-1.5">
                      <Label htmlFor="partPrice" className="w-[60%] md:w-full">
                        Unit Price
                      </Label>
                      <Input
                        type="number"
                        id="partPrice"
                        placeholder="Unit Price (Dollars)"
                        value={part.price === 0 ? "" : part.price}
                        onChange={(e) => {
                          setSection({
                            ...section,
                            parts: section.parts.map((i) => {
                              if (i.id === part.id) {
                                return { ...i, price: Number(e.target.value) };
                              }
                              return i;
                            }),
                          });
                        }}
                        disabled={part.showLink}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 md:pt-0">
                    <div className="grid w-full items-center gap-1.5">
                      <Label htmlFor="partLink" className="hidden md:block">
                        Link
                      </Label>
                      <Input
                        type="text"
                        id="partLink"
                        placeholder="Purchasing link of part for reference"
                        value={part.link}
                        onChange={(e) => {
                          setSection({
                            ...section,
                            parts: section.parts.map((i) => {
                              if (i.id === part.id) {
                                return { ...i, link: e.target.value };
                              }
                              return i;
                            }),
                          });
                        }}
                      />
                    </div>
                    <div className="flex items-center space-x-2 pt-0 md:pt-4">
                      <Checkbox
                        id={`showLink${part.id}`}
                        checked={part.showLink}
                        onCheckedChange={(value: boolean) => {
                          setSection({
                            ...section,
                            parts: section.parts.map((i) => {
                              if (i.id === part.id) {
                                return {
                                  ...i,
                                  showLink: value,
                                  // price: value ? Number(0) : i.price,
                                };
                              }
                              return i;
                            }),
                          });
                        }}
                        // Number(e.target.value)
                      />
                      <label
                        htmlFor={`showLink${part.id}`}
                        className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Show purchasing link to customer
                      </label>
                    </div>
                  </div>
                  {subParts.map((subPart, index) => (
                    <div key={subPart.id}>
                      <hr className="w-[50%] mx-auto border-t" />
                      <div className="space-y-3">
                        <div className="grid w-full items-center gap-1.5 pt-3">
                          <Label htmlFor="partName">Part Name</Label>
                          <Input
                            type="text"
                            id="partName"
                            placeholder="Enter part name"
                            value={subPart.name}
                            onChange={(e) => {
                              setSection({
                                ...section,
                                parts: section.parts.map((i) => {
                                  if (i.id === subPart.id) {
                                    return { ...i, name: e.target.value };
                                  }
                                  return i;
                                }),
                              });
                            }}
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 md:pt-0">
                          <div className="flex md:grid md:w-full items-center gap-4 md:gap-1.5">
                            <Label
                              htmlFor="quantity"
                              className="w-[60%] md:w-full"
                            >
                              Quantity
                            </Label>
                            <Input
                              type="number"
                              id="quantity"
                              placeholder="Enter quantity"
                              value={subPart.quantity}
                              onChange={(e) => {
                                setSection({
                                  ...section,
                                  parts: section.parts.map((i) => {
                                    if (i.id === subPart.id) {
                                      return { ...i, quantity: e.target.value };
                                    }
                                    return i;
                                  }),
                                });
                              }}
                            />
                          </div>
                          <div className="flex md:grid md:w-full items-center gap-4 md:gap-1.5">
                            <Label
                              htmlFor="partPrice"
                              className="w-[60%] md:w-full"
                            >
                              Unit Price
                            </Label>
                            <Input
                              type="number"
                              id="partPrice"
                              placeholder="Unit Price (Dollars)"
                              value={subPart.price === 0 ? "" : subPart.price}
                              onChange={(e) => {
                                setSection({
                                  ...section,
                                  parts: section.parts.map((i) => {
                                    if (i.id === subPart.id) {
                                      return {
                                        ...i,
                                        price: Number(e.target.value),
                                      };
                                    }
                                    return i;
                                  }),
                                });
                              }}
                              disabled={subPart.showLink}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 md:pt-0">
                          <div className="grid w-full items-center gap-1.5">
                            <Label
                              htmlFor="partLink"
                              className="hidden md:block"
                            >
                              Link
                            </Label>
                            <Input
                              type="text"
                              id="partLink"
                              placeholder="Purchasing link of part for reference"
                              value={subPart.link}
                              onChange={(e) => {
                                setSection({
                                  ...section,
                                  parts: section.parts.map((i) => {
                                    if (i.id === subPart.id) {
                                      return { ...i, link: e.target.value };
                                    }
                                    return i;
                                  }),
                                });
                              }}
                            />
                          </div>
                          <div className="flex items-center space-x-2 pt-0 md:pt-4">
                            <Checkbox
                              id={`showLink${subPart.id}`}
                              checked={subPart.showLink}
                              onCheckedChange={(value: boolean) => {
                                setSection({
                                  ...section,
                                  parts: section.parts.map((i) => {
                                    if (i.id === subPart.id) {
                                      return {
                                        ...i,
                                        showLink: value,
                                      };
                                    }
                                    return i;
                                  }),
                                });
                              }}
                            />
                            <label
                              htmlFor={`showLink${subPart.id}`}
                              className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              Show purchasing link to customer
                            </label>
                          </div>
                          <div className="flex items-center justify-center md:justify-end md:pt-5 pb-3 md:pb-0">
                            <div
                              className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-red-100 flex items-center justify-center cursor-pointer"
                              onClick={() => removePartItem(subPart.id)}
                            >
                              <Trash size={16} className="text-red-500" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {part.isSubLabor && (
                    <div className="grid w-full justify-center pt-3 md:pt-0">
                      <Button
                        variant="theme-blue"
                        size="xs"
                        className="flex items-center justify-center rounded-lg text-white flex-shrink-0 text-xs md:text-sm"
                        onClick={() => addPartItem(false, true, part.id)}
                      >
                        <CirclePlus width={18} className="mr-2" />
                        <span>Add Part</span>
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
        {/* part items end */}

        <div className="flex items-center justify-center gap-2 !mt-5">
          <Button
            type="submit"
            variant="theme-blue"
            size="xs"
            className="flex items-center justify-center rounded-lg text-white flex-shrink-0 text-xs md:text-sm"
            onClick={() => addPartItem(true)}
            title="Will add a new required part item to current job section."
          >
            <CirclePlus width={18} className="mr-2" />
            <span>Required Part</span>
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="submit"
                variant="theme-blue"
                size="xs"
                className="flex items-center justify-center rounded-lg text-white flex-shrink-0 text-xs md:text-sm"
              >
                <CirclePlus width={18} className="mr-2" />
                <span>Optional Part</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="max-w-48">
              <div className="flex flex-col gap-2">
                <Button
                  type="submit"
                  variant="outline"
                  size="xs"
                  className="flex items-center justify-center rounded-lg flex-shrink-0 text-xs md:text-sm"
                  onClick={() => addPartItem(false)}
                  title="Will add a new optional part item to current job section."
                >
                  <span>Part Only</span>
                </Button>
                <Button
                  type="submit"
                  variant="outline"
                  size="xs"
                  className="flex items-center justify-center rounded-lg flex-shrink-0 text-xs md:text-sm"
                  onClick={() => addPartItem(false, true)}
                  title="Will add a new optional part item to current job section with sub labor."
                >
                  <span>Part + Sub Labor</span>
                </Button>
              </div>
            </PopoverContent>
          </Popover>
          {/* <Button
            type="submit"
            variant="theme-blue"
            size="xs"
            className="flex items-center justify-center rounded-lg text-white flex-shrink-0 text-xs md:text-sm"
            onClick={() => addPartItem(false)}
            title="Will add a new optional part item to current job section."
          >
            <CirclePlus width={18} className="mr-2" />
            <span>Optional Part</span>
          </Button> */}
        </div>
      </div>

      <div className="flex justify-center !mt-5">
        <Button
          type="submit"
          variant="theme-blue"
          size="xs"
          className="flex items-center justify-center rounded-lg text-white flex-shrink-0 text-xs md:text-sm"
          onClick={addNewSection}
          title="Will add a new job section."
        >
          {section.method === "add" ? (
            <>
              {" "}
              <CirclePlus width={18} className="mr-2" />
              <span>Save & Add Job</span>
            </>
          ) : (
            <span>Update Job</span>
          )}
        </Button>
      </div>
    </>
  );
}
