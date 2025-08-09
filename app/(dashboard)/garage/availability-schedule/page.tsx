import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { WorkingSchedule } from "@/prisma/client";
import Section from "@/components/website/section";
import WorkingScheduleManager from "@/components/dashboard/working-schedule-manager";
import { getMechanicSchedule } from "@/lib/fetchers";

export default async function MyAccount() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const userId = session.user.id;
  const schedules: WorkingSchedule[] = await getMechanicSchedule(userId);

  return (
    <Section className="mt-3">
      <div className="space-y-2">
        <h1 className="text-lg md:text-xl text-theme-blue tracking-tight">
          Availability Schedule
        </h1>
        <p className="text-muted-foreground">
          Set your weekly working schedule to manage appointment availability.
        </p>
      </div>

      <WorkingScheduleManager
        mechanicId={userId}
        initialSchedule={schedules.reduce(
          (acc: any, schedule: WorkingSchedule) => {
            if (!acc[schedule.dayOfWeek]) {
              acc[schedule.dayOfWeek] = {
                enabled: true,
                timeSlots: [],
              };
            }

            acc[schedule.dayOfWeek].timeSlots.push({
              id: schedule.id,
              startTime: schedule.startTime,
              endTime: schedule.endTime,
            });

            return acc;
          },
          {}
        )}
        isGarage={true}
      />
    </Section>
  );
}
