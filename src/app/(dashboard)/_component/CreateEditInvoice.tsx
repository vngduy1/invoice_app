"use client";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { InvoiceSchemaZod } from "@/lib/zodSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon, DeleteIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import z from "zod";

interface ICreateEditInvoice {
  firstName?: string | undefined;
  lastName?: string | undefined;
  email?: string | undefined | null;
  currency?: string | undefined;
  invoiceId?: String | undefined; //for edit section
}

export default function CreateEditInvoice({
  firstName,
  lastName,
  email,
  currency,
  invoiceId,
}: ICreateEditInvoice) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    getValues,
    control,
    reset,
  } = useForm<z.infer<typeof InvoiceSchemaZod>>({
    resolver: zodResolver(InvoiceSchemaZod),
    defaultValues: {
      items: [
        {
          item_name: "",
          quantity: 0,
          price: 0,
          total: 0,
        },
      ],
      from: {
        name: `${firstName} ${lastName}`,
        email: email as string,
      },
      tax_percentage: 0,
      currency: currency,
      discount: 0,
      sub_total: 0,
      total: 0,
    },
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const router = useRouter();

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/invoice?invoiceId=${invoiceId}`);
      const responseData = await response.json();
      if (response.status === 200) {
        const invoiceData = responseData.data[0];
        reset({
          ...invoiceData,
          invoice_date: new Date(invoiceData.invoice_date),
          due_date: new Date(invoiceData.due_date),
        });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  //edit component
  useEffect(() => {
    if (invoiceId) {
      fetchData();
    }
  }, [invoiceId]);

  //items
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  //total of items
  const items = watch("items");
  useEffect(() => {
    // item
    items.forEach((item, index) => {
      const quantity = parseFloat(item.quantity.toString()) || 0;
      const price = parseFloat(item.price.toString()) || 0;
      const total = quantity * price;
      setValue(`items.${index}.total`, total);
    });

    // total
    const sub_total = items.reduce((prev, curr) => prev + curr.total, 0);
    setValue("sub_total", sub_total);
  }, [JSON.stringify(items), setValue]);

  //add new item now
  const handleAddNewItemRow = (e: any) => {
    e.preventDefault();
    append({
      item_name: "",
      quantity: 0,
      price: 0,
      total: 0,
    });
  };

  //remove item row
  const handleRemoveItem = (index: number) => {
    remove(index);
  };

  const onSubmit = async (data: z.infer<typeof InvoiceSchemaZod>) => {
    setIsLoading(true);

    //for create invoice
    if (!invoiceId) {
      const response = await fetch("/api/invoice", {
        method: "POST",
        body: JSON.stringify(data),
      });
      const responseData = await response.json();
      if (response.status === 200) {
        toast.success(responseData?.message);
        router.push("/invoice");
      } else {
        toast.error("Some thing went wrong");
      }
      setIsLoading(false);
      return;
    }

    //for edit invoice
    try {
      setIsLoading(true);
      const response = await fetch("/api/invoice", {
        method: "PUT",
        body: JSON.stringify({
          invoiceId,
          ...data,
        }),
      });

      const responseData = await response.json();
      if (response.status === 200) {
        toast.success("Invoice status updated");
        router.push("/invoice");
      } else {
        toast.error("Something wrong");
      }
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  // total
  const subTotal = Number(watch("sub_total") || 0);
  const discount = Number(watch("discount") || 0);
  const finalTotal = subTotal - discount;
  const taxAmount = (finalTotal * watch("tax_percentage") || 0) / 100;
  const totalAmount = finalTotal - taxAmount;

  useEffect(() => {
    setValue("total", totalAmount);
  }, [totalAmount]);

  // total amount
  const totalAmountCurrencyFormat = new Intl.NumberFormat("en-us", {
    style: "currency",
    currency: currency || watch("currency") || "USD",
  }).format(totalAmount);

  return (
    <form className="grid py-4 " onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-2 gap-4 lg:gap-6">
        <div className="grid">
          <div className="flex items-center ">
            <div className="min-w-9 min-h-9 text-center border h-full flex justify-center items-center bg-neutral-100 rounded-l-md">
              #
            </div>
            <Input
              type="text"
              placeholder="Invoice No"
              className="rounded-l-none"
              {...register("invoice_no", { required: true })}
              disabled={isLoading}
            />
          </div>
          {errors?.invoice_no && (
            <p className="text-xs text-red-600">{errors.invoice_no.message}</p>
          )}
        </div>
        <div></div>
        {/* invoice date */}
        <div className="grid">
          <div className="flex items-center ">
            <div className="min-w-9 min-h-9 text-center border h-full flex justify-center items-center bg-neutral-100 rounded-l-md">
              <CalendarIcon className="size-4" />
            </div>
            <Popover>
              <PopoverTrigger className="w-full" asChild>
                <Button
                  type="button"
                  variant={"outline"}
                  className={cn(
                    "w-full pl-3 text-left font-normal justify-start",
                    !getValues("invoice_date") && "text-muted-foreground",
                    "flex-1 rounded-l-none font-normal"
                  )}
                  disabled={isLoading}
                >
                  {watch("invoice_date") ? (
                    format(getValues("invoice_date"), "PPP")
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent>
                <Calendar
                  mode="single"
                  selected={getValues("invoice_date")}
                  onSelect={(date) => {
                    setValue("invoice_date", date as Date, {
                      shouldValidate: true,
                    });
                  }}
                  disabled={(date) =>
                    date > new Date() || date < new Date("1900-01-01")
                  }
                />
              </PopoverContent>
            </Popover>
          </div>
          {errors?.invoice_date && (
            <p className="text-xs text-red-600">
              {errors.invoice_date.message}
            </p>
          )}
        </div>
        {/* due date */}
        <div className="grid">
          <div className="flex items-center ">
            <div className="min-w-9 min-h-9 text-center border h-full flex justify-center items-center bg-neutral-100 rounded-l-md">
              <CalendarIcon className="size-4" />
            </div>
            <Popover>
              <PopoverTrigger className="w-full" asChild>
                <Button
                  type="button"
                  variant={"outline"}
                  className={cn(
                    "w-full pl-3 text-left font-normal justify-start",
                    !watch("due_date") && "text-muted-foreground",
                    "flex-1 rounded-l-none font-normal"
                  )}
                >
                  {watch("due_date") ? (
                    format(watch("due_date"), "PPP")
                  ) : (
                    <span>Due date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent>
                <Calendar
                  mode="single"
                  selected={watch("due_date")}
                  onSelect={(date) => {
                    setValue("due_date", date as Date, {
                      shouldValidate: true,
                    });
                  }}
                  disabled={(date) =>
                    date < new Date() || date < new Date("1900-01-01")
                  }
                />
              </PopoverContent>
            </Popover>
          </div>
          {errors?.due_date && (
            <p className="text-xs text-red-600">{errors.due_date.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:gap-6 py-2">
        {/**from {current user details} */}
        <div className="grid gap-2">
          <Label>From</Label>
          {/* name */}
          <div>
            <Input
              type="text"
              placeholder="From name"
              {...register("from.name", { required: true })}
              disabled={isLoading}
            />
            {errors.from?.name && (
              <p className="text-xs text-red-500">{errors.from.name.message}</p>
            )}
          </div>
          {/* email */}
          <div>
            <Input
              type="email"
              placeholder="dvn@gmail.com"
              {...register("from.email", { required: true })}
              disabled={isLoading}
            />
            {errors.from?.email && (
              <p className="text-xs text-red-500">
                {errors.from.email.message}
              </p>
            )}
          </div>
          {/* address1 */}
          <div>
            <Input
              type="text"
              placeholder="Bldg No. / Flat No. / Shop No. / Building Name"
              {...register("from.address1", { required: true })}
              disabled={isLoading}
            />
            {errors.from?.address1 && (
              <p className="text-xs text-red-500">
                {errors.from.address1.message}
              </p>
            )}
          </div>
          {/* address2 */}
          <div>
            <Input
              type="text"
              placeholder="Street name / landmark"
              {...register("from.address2", { required: true })}
              disabled={isLoading}
            />
            {errors.from?.address2 && (
              <p className="text-xs text-red-500">
                {errors.from.address2.message}
              </p>
            )}
          </div>
          {/* address3 */}
          <div>
            <Input
              type="text"
              placeholder="City / State / Country ? Pin code"
              {...register("from.address3", { required: true })}
              disabled={isLoading}
            />
            {errors.from?.address3 && (
              <p className="text-xs text-red-500">
                {errors.from.address3.message}
              </p>
            )}
          </div>
        </div>

        {/**to {client} details */}
        <div className="grid gap-2">
          <Label>To</Label>
          {/* name */}
          <div>
            <Input
              type="text"
              placeholder="To name"
              {...register("to.name", { required: true })}
              disabled={isLoading}
            />
            {errors.to?.name && (
              <p className="text-xs text-red-500">{errors.to.name.message}</p>
            )}
          </div>
          {/* email */}
          <div>
            <Input
              type="email"
              placeholder="dvn@gmail.com"
              {...register("to.email", { required: true })}
              disabled={isLoading}
            />
            {errors.to?.email && (
              <p className="text-xs text-red-500">{errors.to.email.message}</p>
            )}
          </div>
          {/* address1 */}
          <div>
            <Input
              type="text"
              placeholder="Bldg No. / Flat No. / Shop No. / Building Name"
              {...register("to.address1", { required: true })}
              disabled={isLoading}
            />
            {errors.to?.address1 && (
              <p className="text-xs text-red-500">
                {errors.to.address1.message}
              </p>
            )}
          </div>
          {/* address2 */}
          <div>
            <Input
              type="text"
              placeholder="Street name / landmark"
              {...register("to.address2", { required: true })}
              disabled={isLoading}
            />
            {errors.to?.address2 && (
              <p className="text-xs text-red-500">
                {errors.to.address2.message}
              </p>
            )}
          </div>
          {/* address3 */}
          <div>
            <Input
              type="text"
              placeholder="City / State / Country ? Pin code"
              {...register("to.address3", { required: true })}
              disabled={isLoading}
            />
            {errors.to?.address3 && (
              <p className="text-xs text-red-500">
                {errors.to.address3.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* items details */}
      <div className="grid gap-2">
        <div className="grid grid-cols-6 bg-neutral-50 py-1 px-1 gap-2">
          <div className="col-span-3 ">Item</div>
          <div>Quantity</div>
          <div>Price</div>
          <div>Total</div>
        </div>

        {fields.map((item, index) => {
          return (
            <div className="grid grid-cols-6 gap-2" key={index}>
              {/* item name */}
              <div className="col-span-3 ">
                <Input
                  placeholder="Enter item name"
                  type="text"
                  {...register(`items.${index}.item_name`, { required: true })}
                  disabled={isLoading}
                />
                {errors?.items && errors?.items[index]?.item_name && (
                  <p className="text-xs text-red-500">
                    {errors?.items[index]?.item_name.message}{" "}
                  </p>
                )}
              </div>
              {/* quantity */}
              <div>
                <Input
                  placeholder="Enter quantity"
                  type="number"
                  {...register(`items.${index}.quantity`, {
                    required: true,
                    valueAsNumber: true,
                  })}
                  disabled={isLoading}
                />
                {errors?.items && errors?.items[index]?.quantity && (
                  <p className="text-xs text-red-500">
                    {errors?.items[index]?.quantity.message}{" "}
                  </p>
                )}
              </div>
              {/* price */}
              <div>
                <Input
                  placeholder="Enter price"
                  type="number"
                  {...register(`items.${index}.price`, {
                    required: true,
                    valueAsNumber: true,
                  })}
                  disabled={isLoading}
                />
                {errors?.items && errors?.items[index]?.price && (
                  <p className="text-xs text-red-500">
                    {errors?.items[index]?.price.message}{" "}
                  </p>
                )}
              </div>
              {/* total */}
              <div className="relative">
                <Input
                  placeholder="Enter total"
                  type="number"
                  disabled
                  {...register(`items.${index}.total`, {
                    required: true,
                    valueAsNumber: true,
                  })}
                />
                {errors?.items && errors?.items[index]?.total && (
                  <p className="text-xs text-red-500">
                    {errors?.items[index]?.total.message}{" "}
                  </p>
                )}
                {index !== 0 && (
                  <div className="absolute top-0 right-0">
                    <Button
                      type="button"
                      variant={"ghost"}
                      size={"icon"}
                      className="bg-red-50 text-red-500"
                      onClick={() => handleRemoveItem(index)}
                      disabled={isLoading}
                    >
                      <DeleteIcon />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        <Button
          type="button"
          disabled={isLoading}
          className="w-fit"
          onClick={handleAddNewItemRow}
        >
          Add Item
        </Button>
      </div>

      {/* sub total, discount, tax, total */}
      <div>
        {/* sub total */}
        <div className="max-w-sm w-full ml-auto grid gap-2">
          <div className="grid grid-cols-2">
            <Label>Sub total : </Label>
            <Input
              placeholder="Sub total "
              type="number"
              {...register("sub_total", { valueAsNumber: true })}
              disabled
            />
          </div>
          {/* discount */}
          <div className="grid grid-cols-2">
            <Label>Discount : </Label>
            <Input
              placeholder="Discount "
              type="number"
              // value={watch("discount") ?? ""}
              // onChange={(e) => {
              //   setValue("discount", Number(e.target.value));
              // }}
              {...register("discount", { valueAsNumber: true })}
              disabled={isLoading}
            />
          </div>
          {/*Sub total */}
          <div className="grid grid-cols-2">
            <Label> </Label>
            <Input
              placeholder="Sub total "
              type="number"
              value={finalTotal}
              onChange={() => {}}
              disabled={isLoading}
            />
          </div>
          {/* Tax */}
          <div className="grid grid-cols-2">
            <Label>
              Tax :{" "}
              <Input
                placeholder="%"
                type="text"
                className="min-w-14 w-14 max-w-14"
                {...register("tax_percentage", { valueAsNumber: true })}
                disabled={isLoading}
              />{" "}
              %{" "}
            </Label>
            <Input
              placeholder="Tax amount"
              disabled
              type="number"
              value={taxAmount}
              onChange={() => {}}
            />
          </div>
          {/* Total */}
          <div className="grid grid-cols-2">
            <Label>Total : </Label>
            <Input
              placeholder="Total "
              className="font-semibold"
              type="number"
              // value={totalAmount ?? ""}
              disabled
              {...register("total", { valueAsNumber: true })}
            />
          </div>
          {/* button */}
          <div className="flex items-center justify-center min-h-14 text-lg">
            {totalAmountCurrencyFormat}
          </div>
        </div>
      </div>

      {/* note */}
      <div className="grid gap-2 max-w-xl">
        <Label>Notes : </Label>
        <Textarea
          placeholder="Enter your notes"
          {...register("notes")}
          disabled={isLoading}
        />
      </div>

      <Button className="w-fit mt-2">
        {isLoading
          ? "Please wait..."
          : invoiceId
          ? "Update Invoice"
          : "Create Invoice"}
      </Button>
    </form>
  );
}
