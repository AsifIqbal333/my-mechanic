import Account from "@/components/account";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getUserTransactions, getUserWallet } from "@/lib/fetchers";
import { User, Wallet } from "@/prisma/client";
import { TransactionWithRefferal } from "@/types";
import UserWallet from "@/components/dashboard/user-wallet";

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

  const wallet = await getUserWallet(session.user.id);

  const transactions: TransactionWithRefferal = await getUserTransactions(
    session.user.id
  );

  return (
    <>
      <UserWallet
        wallet={wallet as Wallet}
        transactions={transactions as TransactionWithRefferal}
        type="mechanic"
      />
    </>
  );
}
