import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Vehicle } from "@/prisma/client";

export default function VehcileInfo(props: Vehicle) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="">Vehicle Information</CardTitle>
      </CardHeader>
      <CardContent className="">
        <div className="flex flex-wrap items-center gap-2 w-full text-xs md:text-sm">
          <span>{props.year ?? "N/A"}</span>
          <span>{props.make ?? "N/A"}</span>
          <span>{props.model ?? "N/A"}</span>
          <span>
            {props.transmission ?? "N/A"} ({props.drive ?? "N/A"})
          </span>
        </div>
        {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Make: </span>
            <span>{props.make ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Model: </span>
            <span>{props.model ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Year: </span>
            <span>{props.year ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">VIN: </span>
            <span>{props.vin ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Tag: </span>
            <span>{props.tag ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">State: </span>
            <span>{props.state ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Engine Size: </span>
            <span>{props.engineSize ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Engine Type: </span>
            <span>{props.engineType ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Trim: </span>
            <span>{props.trim ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Transmission Type: </span>
            <span>{props.transmissionType ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Number of Speeds: </span>
            <span>{props.numberOfSpeeds ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Driven Wheels: </span>
            <span>{props.drivenWheels ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Vehicle Style: </span>
            <span>{props.vehicleStyle ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Body: </span>
            <span>{props.body ?? "N/A"}</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="font-semibold">Drivetrain: </span>
            <span>{props.drivetrain ?? "N/A"}</span>
          </div>
        </div> */}
      </CardContent>
    </Card>
  );
}
