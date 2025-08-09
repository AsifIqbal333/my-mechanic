import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";

export async function getMechanicStripe(mechanicId: string) {
  return await unstable_cache(
    async () => {
      return await prisma.stripe.findUnique({
        where: {
          userId: mechanicId,
        },
      });
    },
    [`${mechanicId}-stripe`],
    {
      revalidate: 86000,
      tags: [`${mechanicId}-stripe`],
    }
  )();
}
