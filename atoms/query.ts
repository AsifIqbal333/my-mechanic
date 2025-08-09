import { atom } from "recoil";

export const queryState = atom({
  key: "query",
  // default: {
  //   queryId: "cm1fy0zsb001z7p7dhkkjcdtl",
  //   email: "pexikika@mailinator.com",
  //   phone: "+1 (428) 926-6807",
  //   address: "",
  //   zipCode: "19020",
  // },
  default: {
    queryId: "",
    email: "",
    phone: "",
    address: "",
    zipCode: "",
  },
});
