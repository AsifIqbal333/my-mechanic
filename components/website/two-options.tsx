"use client";

import { Button } from "../ui/button";
import Heading from "./heading";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface PageProps {
  title: string;
  firstOption?: string;
  firstOptionAction?: () => void;
  secondOption?: string;
  secondOptionAction?: () => void;
  action?: (values: string) => void;
  value?: string;
}
export default function TwoOptions({
  title,
  firstOption,
  secondOption,
  action,
  value,
}: PageProps) {
  return (
    <div className="flex flex-col items-center">
      <Heading
        title={title}
        className="text-black text-base sm:text-base md:text-base lg:text-base mt-4 "
      />
      {/* <div className="flex items-center justify-center flex-wrap gap-5 mt-5 mb-8">
        <Button
          variant={firstOption === value ? "theme-blue" : "white"}
          className="px-10 whitespace-normal h-auto"
          // onClick={firstOptionAction}
          onClick={() => action && action(firstOption as string)}
        >
          {firstOption}
        </Button>
        {secondOption && (
          <Button
            variant={secondOption === value ? "theme-blue" : "white"}
            className="px-10 whitespace-normal h-auto"
            // onClick={secondOptionAction}
            onClick={() => action && action(secondOption as string)}
          >
            {secondOption}
          </Button>
        )}
      </div> */}

      <div className="mt-5">
        <RadioGroup
          defaultValue={value}
          className="flex flex-col gap-4"
          onValueChange={(value) => action && action(value as string)}
        >
          <div className="flex items-center space-x-2">
            <div className="">
              <RadioGroupItem value={firstOption!} id="r1" />
            </div>

            <Label htmlFor="r1">{firstOption}</Label>
          </div>
          <div className="flex items-center space-x-2">
            <div className="">
              <RadioGroupItem value={secondOption!} id="r2" />
            </div>
            <Label htmlFor="r2">{secondOption}</Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  );
}
