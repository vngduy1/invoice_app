"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { currencyOptions } from "@/lib/utils";
import { onboardingSchema } from "@/lib/zodSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

export default function OnboardingPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof onboardingSchema>>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      currency: "USD",
    },
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const router = useRouter();
  const onSubmit = async (data: z.infer<typeof onboardingSchema>) => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/user", {
        method: "put",
        body: JSON.stringify(data),
      });
      console.log("response", response.status);
      const responseData = await response.json();

      if (response.status === 200) {
        router.push("/dashboard");
      }
    } catch (error: any) {
      console.log(error.message);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="flex justify-center items-center flex-col min-h-dvh h-dvh overflow-hidden p-4">
      <div className="absolute top-0 z-[-2] h-screen w-screen bg-white bg-[radial-gradient(100%_50%_at_50%_0%,rgba(0,163,255,0.13)_0,rgba(0,163,255,0)_50%,rgba(0,163,255,0)_100%)]"></div>
      <Card className="min-w-xs lg:min-w-sm w-full max-w-sm relative z-10">
        <CardHeader>
          <CardTitle>Welcome to Onboarding</CardTitle>
          <CardDescription>
            Get started by setting up your profile and preferences.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid gap-2">
              <Label>First Name</Label>
              <Input
                placeholder="e.g : DVN"
                type="text"
                {...register("firstName", { required: true })}
                disabled={isLoading}
              />
              {errors.firstName && (
                <span className="text-sm text-red-600">
                  {errors.firstName.message}
                </span>
              )}
            </div>
            <div className="grid gap-2">
              <Label>Last Name</Label>
              <Input
                placeholder="e.g : DVN"
                type="text"
                {...register("lastName", { required: true })}
                disabled={isLoading}
              />
              {errors.lastName && (
                <span className="text-sm text-red-600">
                  {errors.lastName.message}
                </span>
              )}
            </div>
            <div className="grid gap-2">
              <Label>Select Currency</Label>
              <Select
                defaultValue="USD"
                {...register("currency")}
                disabled={isLoading}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(currencyOptions).map((item) => {
                    return (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <Button disabled={isLoading}>
              {isLoading ? "Please wait..." : "Finish Onboarding"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
