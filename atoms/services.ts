import { ServiceWithQuestion } from "@/types";
import { atom } from "recoil";

export const servicesState = atom<ServiceWithQuestion>({
  key: "servicesAtom",
  default: [],
});
