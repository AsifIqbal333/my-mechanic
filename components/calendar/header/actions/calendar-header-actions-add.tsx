import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useCalendarContext } from "../../calendar-context";

export default function CalendarHeaderActionsAdd() {
  const { setNewEventDialogOpen } = useCalendarContext();
  return (
    <Button
      variant="theme-blue"
      className="flex items-center gap-1 text-background"
      onClick={() => setNewEventDialogOpen(true)}
    >
      <Plus />
      Event
    </Button>
  );
}
