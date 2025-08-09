import { sendEstimateCreatedEmail } from "@/lib/actions/emails";
import React from "react";

export default async function page() {
  //   await sendEstimateCreatedEmail(
  //     "usmanlatif603@gmail.com",
  //     `${process.env.BASE_URL!}/estimate/123456789`,
  //     "created",
  //     "direct"
  //   );
  return (
    <div>
      <p>
        Lorem ipsum dolor sit amet consectetur, adipisicing elit. Aperiam sequi
        reiciendis maxime qui nihil commodi, amet iure officiis corrupti
        accusamus beatae iusto obcaecati eligendi ex modi alias et porro? Eos.
      </p>
    </div>
  );
}
