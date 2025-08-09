import { mechanicsIds, vehicleMakes } from "@/data";
import { ServiceDefaultValue, ServiceWithQuestion } from "@/types";
import { Make } from "@/prisma/client";
import { atom } from "recoil";

type AtomTypes = {
  serviceId: string;
  requestIds: string[];
  address: string;
  streat: string;
  unit: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  mileage: string;
  answers: {
    [key: string]: ServiceDefaultValue;
  };
  mechanicsIds: string[];
  makes: Make[];
  // services: ServiceWithQuestion[];
};

export const serviceState = atom<AtomTypes>({
  key: "service",
  default: {
    serviceId: "", // for keeping the service id of selection
    requestIds: [], // for keeping the estimate request id
    address: "",
    streat: "",
    unit: "",
    city: "",
    state: "",
    zip: "",
    country: "",
    phone: "",
    mileage: "",
    answers: {},
    mechanicsIds: [],
    makes: [],
    // mechanicsIds: mechanicsIds,
    // makes: vehicleMakes,
    // services: [],
  },
});
