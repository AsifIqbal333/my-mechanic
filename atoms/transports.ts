import { Vehicle } from "@/prisma/client";
import { atom } from "recoil";

export const transportsData = atom<Vehicle[]>({
  key: "transports",
  default: [],
});
