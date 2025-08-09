import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell } from "lucide-react";

export default function Notifications() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild className="z-50">
        <Bell size={22} className="cursor-pointer" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-32">
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <span>Notification 1</span>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <span>Notification 2</span>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <span>Notification 3</span>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <span>Notification 4</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
