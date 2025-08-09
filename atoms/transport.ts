import { ModifiedTransport } from "@/types";
import { atom } from "recoil";

export const transportState = atom<ModifiedTransport>({
  key: "transport",
  default: {
    years: [],
    models: [],
    drives: [],
    cylinders: [],
    transmissions: [],
  },
});
