import { atom } from "recoil";

export const uploadEstimateState = atom({
  key: "upload-estimate",
  default: {
    estimateId: "",
    vehicleInfoCorrect: "",
    estimate: "",
    comment: "",
  },
});
