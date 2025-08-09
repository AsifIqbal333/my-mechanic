import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import MechanicScheduleCalendar from "@/components/dashboard/schedule-calendar";
import { WorkingSchedule } from "@/prisma/client";
import { getMechanicSchedule } from "@/lib/fetchers";

export default async function SchedulePage() {
  const session = await getSession();
  if (!session?.user) {
    redirect("/login");
  }

  const schedules: WorkingSchedule[] = await getMechanicSchedule(
    session.user.id
  );

  // console.log(schedules);

  // const minStartTime = schedules.reduce((min, record) => {
  //   return record.startTime < min ? record.startTime : min;
  // }, schedules[0].startTime);

  // const maxEndTime = schedules.reduce((max, record) => {
  //   return record.endTime > max ? record.endTime : max;
  // }, schedules[0].endTime);

  // const startTime = minStartTime.split(":");
  // const endTime = maxEndTime.split(":");
  // let endingInterval = (Number(endTime[0]) - Number(startTime[0])) * 2 + 1;

  // const data = {
  //   startHours: Number(startTime[0]),
  //   startMinutes: Number(startTime[1]),
  //   endingInterval: endingInterval + (Number(endTime[1]) == 0 ? 0 : 1),
  // };

  // console.log(new Date("2025-02-25T08:29:22.605Z"));

  return (
    <div className="min-h-screen bg-gray-100 py-12">
      <div className="max-w-7xl mx-auto">
        {/* <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">
            Mechanic Booking Platform
          </h1
          <p className="mt-3 max-w-2xl mx-auto text-xl text-gray-500 sm:mt-4">
            Select your preferred time slots for mechanical repair jobs
          </p>
        </div> */}

        <MechanicScheduleCalendar
          jobDurationHours={2}
          workingSchedules={schedules}
          mechanicId={session.user.id}
        />

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>
            Click once for 1st priority, twice for 2nd priority, and a third
            time to deselect.
          </p>
          <p className="mt-2">
            Yellow slots are pending approval. Red slots are already booked.
          </p>
        </div>
      </div>
    </div>
  );
}
