"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormLabel,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { ActionResponse, FormattedRentalCarRequest } from "@/types";
import { toast } from "sonner";
import { updateRentalCarRequestStatus } from "@/lib/actions/admin";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PageProps {
  open: boolean;
  onClose: () => void;
  rentalCarRequest: FormattedRentalCarRequest;
}

const formSchema = z.object({
  status: z.string().min(1, {
    message: "Please select a status",
  }),
  active: z.boolean().default(false),
});

export default function RentalCarRequestDialog({
  open,
  onClose,
  rentalCarRequest,
}: PageProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: rentalCarRequest ? rentalCarRequest.status : "",
    },
  });

  const [loading, setLoading] = useRecoilState(loadingState);

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    const response: ActionResponse = await updateRentalCarRequestStatus({
      rentalCarRequestId: rentalCarRequest.id,
      status: values.status,
    });

    if (response.success) {
      toast.success("Rental car request updated successfully");
      onClose();
    } else {
      toast.error(response.message);
    }

    setLoading(false);
  }

  return (
    <Dialog open={open}>
      <DialogContent className="gap-3">
        <DialogTitle>
          <p className="text-center text-xl">Update Rental Car Request</p>
        </DialogTitle>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Status</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status of request" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="accepted">Accepted</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      {/* <SelectItem value="cancelled">Cancelled</SelectItem> */}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-wrap items-center gap-5 justify-center !mt-8">
              <Button
                type="button"
                variant="white"
                className="h-9 px-16 text-black bg-white shadow-md"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="theme-blue"
                disabled={form.formState.isSubmitting}
                className="h-9 px-16"
              >
                Update
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
