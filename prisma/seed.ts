import prisma from "@/lib/prisma";
import { hash } from "bcrypt";

async function main() {
  // creating admin user
  const hashedPassword = await hash("12345678", 10);
  const users = await prisma.user.createMany({
    data: [
      {
        // id: "cm28va3tw000diu7f967vrfb8",
        role: "admin",
        name: "Usman Latif",
        email: "usmanlatif603@gmail.com",
        password: hashedPassword,
        phone: "+1 (453) 477-6933",
        emailVerifiedAt: new Date(Date.now()),
      },
      {
        // id: "cm0ul7ruz0000kd5tg1fbthwd",
        role: "admin",
        name: "Admin",
        email: "admin@test.com",
        password: hashedPassword,
        phone: "+1 (453) 477-6933",
        emailVerifiedAt: new Date(Date.now()),
      },
      {
        // id: "cm0ul7ruz0001kd5tkjzaexhx",
        role: "mechanic",
        name: "Mechanic",
        email: "mechanic@test.com",
        password: hashedPassword,
        phone: "+1 (453) 477-6933",
        emailVerifiedAt: new Date(Date.now()),
      },
    ],
    skipDuplicates: true,
  });

  console.log({ users });
}
main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
