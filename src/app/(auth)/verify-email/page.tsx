"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertCircle, ArrowLeft, MailIcon } from "lucide-react";
import { useRouter } from "next/navigation";

export default function VerifyEmail() {
  const router = useRouter();
  return (
    <Card className="min-w-xs lg:min-w-sm">
      <CardHeader className="flex flex-col items-center text-center space-y-1">
        <div className="bg-purple-100 text-purple-600 p-4 rounded-full w-fit mx-auto">
          <MailIcon className="size-12"></MailIcon>
        </div>
        <CardTitle className="text-xl font-semibold">
          Check your email
        </CardTitle>
        <CardDescription>
          We have send a verification link to your email address
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div
          className="flex items-center gap-2 p-4 bg-yellow-50 text-yellow-600
        rounded-lg"
        >
          <AlertCircle className="size-6 mx-auto text-muted-foreground" />
          <span>
            Check your spam folder if you don't see the email in your inbox.
          </span>
        </div>
        <Button
          className="w-full mt-4"
          variant="outline"
          onClick={() => router.back()}
        >
          <ArrowLeft className="size-4" />
          Back to Login
        </Button>
      </CardContent>
    </Card>
  );
}
