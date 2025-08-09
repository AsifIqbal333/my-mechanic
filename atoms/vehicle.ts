import { atom } from "recoil";

export const vehicleState = atom({
  key: "vehicleState",
  default: {
    vehicleId: "",
    vin: "",
    tag: "",
    state: "",
    make: "",
    model: "",
    year: "",
    engineSize: "",
    engineType: "",
    trim: "",
    transmissionType: "",
    numberOfSpeeds: "",
    drivenWheels: "",
    vehicleStyle: "",
    body: "",
    drivetrain: "",
    type: "", // for updating info to know how user ad vehicle information
  },
});
