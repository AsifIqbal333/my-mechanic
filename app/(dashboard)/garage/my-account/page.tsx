import Account from "@/components/account";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { User } from "@/prisma/client";

export default async function MyAccount() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const user = (await prisma.user.findFirst({
    where: {
      id: session.user.id,
    },
  })) as User;

  return (
    <>
      <Account user={user} />
    </>
  );
}
