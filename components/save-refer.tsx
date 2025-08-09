"use client";

import React from "react";

export default function SaveReferral({ referral }: { referral: string }) {
  window.sessionStorage.setItem("referral", referral);
  return <></>;
}
