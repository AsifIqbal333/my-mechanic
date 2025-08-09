"use client";

import { User } from "@/prisma/client";
import React, { useEffect, useState } from "react";
import { AlertCircle, TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { deleteAccount } from "@/lib/actions/common";
import { ActionResponse } from "@/types";
import { useRecoilState } from "recoil";
import { loadingState } from "@/atoms/loading";
import { signOut } from "next-auth/react";
import { generateRandomWord } from "@/lib/utils";

export default function DeleteAccount({ user }: { user: User }) {
  const [wordToType] = useState(user.username ?? generateRandomWord());
  const [loading, setLoading] = useRecoilState(loadingState);
  const [isUnderstand, setIsUnderstand] = useState(false);
  const [typedWord, setTypedWord] = useState("");

  const handleDeleteAccount = async () => {
    if (typedWord !== wordToType) {
      toast.error(
        "You have write wrong word in box. Please write correct word as suggested to delete your account."
      );
      return;
    }

    setLoading(true);

    const response: ActionResponse = await deleteAccount(user.id);

    if (response.success) {
      toast.success("Account deleted successfully.");
      signOut({ redirect: true, callbackUrl: "/login" });
    } else {
      toast.error("Failed to delete account. Please try again later.");
      console.error(response.message);
    }

    setLoading(false);
  };

  console.log(typedWord !== wordToType);

  return (
    <>
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Delete your account?</AlertTitle>
        <AlertDescription>
          Once you delete your account, there is no going back. Please be
          certain.
        </AlertDescription>
      </Alert>

      <Dialog>
        <DialogTrigger asChild>
          <div className="text-center mt-4">
            <Button variant="destructive">Delete Account</Button>
          </div>
        </DialogTrigger>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Delete account</DialogTitle>
            <DialogDescription>
              This action cannot be undone. Please confirm your deletion.
            </DialogDescription>
          </DialogHeader>

          {!isUnderstand ? (
            <>
              <Alert className="bg-yellow-100">
                <TriangleAlert className="h-4 w-4" />
                <AlertDescription className="pt-1">
                  Unexpected bad things will happen if you don’t read this!
                </AlertDescription>
              </Alert>

              <p className="text-sm text-gray-900">
                This will permanently delete your account on{" "}
                <span className="font-semibold">mymechanic.com</span>. Your all
                estimates, wallet balance, transactions, working schedules,
                feedbacks, will be permanently deleted.
              </p>
              <div className="text-center mt-2">
                <Button
                  variant="secondary"
                  className="px-2 md:px-12"
                  onClick={() => setIsUnderstand(true)}
                >
                  I have read and understand these effects
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="username">
                  To confirm, type &quot;{wordToType}&quot; in the box below
                </Label>
                <Input
                  type="text"
                  id="username"
                  className="border-red-500"
                  value={typedWord}
                  onChange={(e) => setTypedWord(e.target.value)}
                />
              </div>
              <div className="text-center">
                <Button
                  variant="destructive"
                  onClick={handleDeleteAccount}
                  disabled={typedWord !== wordToType}
                >
                  Delete Account
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
