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
import { ActionResponse, UserMechanic } from "@/types";
import { toast } from "sonner";
import { createMechanic, updateMechanic } from "@/lib/actions/admin";
import { DollarSign, Key, Mail, User as UserIcon } from "lucide-react";
import { Checkbox } from "../ui/checkbox";
import { completeEstimate } from "@/lib/actions/mechanic";

interface PageProps {
  open: boolean;
  onClose: () => void;
  data: {
    estimateId: string;
    acceptedTotal: number;
  };
}

const formSchema = z.object({
  price: z.string(),
});

export default function CompleteEstimateDialog({
  open,
  onClose,
  data,
}: PageProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      price: String(data ? data.acceptedTotal : 0),
    },
  });

  const [loading, setLoading] = useRecoilState(loadingState);

  // 2. Define a submit handler.
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);

    const response: ActionResponse = await completeEstimate({
      estimateId: data.estimateId,
      price: Number(values.price),
    });
    if (response.success) {
      toast.success("Estimate completed successfully!");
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
          <p className="text-center text-xl">Complete Estimate</p>
        </DialogTitle>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Final Estimate Price</FormLabel>
                  <FormControl>
                    <div className="flex items-center border rounded bg-white">
                      <DollarSign width={20} className="text-gray-300 ml-3" />
                      <Input
                        type="number"
                        placeholder="Final Estimate Price"
                        {...field}
                        className="ring-0 ring-offset-0 outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0  bg-transparent shadow-none ring-offset-transparent"
                      />
                    </div>
                  </FormControl>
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
                Complete
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
