import z, { email } from "zod";

export const onboardingSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .max(50, "First name is too long"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .max(50, "Last name is too long"),
  currency: z.string({ message: "Currency is required" }).optional(),
});

export const InvoiceSchemaZod = z.object({
  invoice_no: z.string().min(1, { message: "Invoice no. required" }),
  invoice_date: z.date({ message: "Invoice date is required" }),
  due_date: z.date({ message: "Due date is required" }),
  currency: z.string().min(1, { message: "Currency is required" }).optional(),
  from: z.object({
    name: z.string().min(3).max(100, { message: "Sender name is too long" }),
    email: z.string().email({ message: "Email is required" }),
    address1: z.string().min(1, { message: "Address is required" }),
    address2: z.string().optional(),
    address3: z.string().optional(),
  }),
  to: z.object({
    name: z.string().min(3).max(100, { message: "Recipient name is too long" }),
    email: z.string().email({ message: "Email is required" }),
    address1: z.string().min(1, { message: "Address is required" }),
    address2: z.string().optional(),
    address3: z.string().optional(),
  }),
  items: z.array(
    z.object({
      item_name: z
        .string()
        .min(3, { message: "item name is required" })
        .max(100, { message: "Item name is too long" }),
      quantity: z.number().min(0, { message: "Quantity can't be negative" }),
      price: z.number().min(0, { message: "Price can't be negative" }),
      total: z.number().min(0, { message: "Total can't be negative" }),
    })
  ),

  sub_total: z.number(),
  discount: z.number(),

  tax_percentage: z.number(),
  total: z.number(),

  notes: z.string().optional(),
  // status: z.enum(["PAID", "UNPAID", "CANCEL"]),
});
