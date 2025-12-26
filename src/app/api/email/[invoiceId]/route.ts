import { InvoiceTemplate } from "@/components/template/SendInvoiceEmail";
import { auth } from "@/lib/auth";
import { sendEmail } from "@/lib/email.config";
import { currencyOptions, TCurrencyKey } from "@/lib/utils";
import InvoiceModel, { IInvoice } from "@/models/invoice.model";
import { format } from "date-fns";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ invoiceId: string; userId: string }> }
) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized access",
        },
        {
          status: 401,
        }
      );
    }

    const { invoiceId } = await params;
    const { subject } = await request.json();
    const invoiceData: IInvoice | null = await InvoiceModel.findById({
      invoiceId,
    });

    if (!invoiceData) {
      return NextResponse.json(
        {
          message: "No invoice found",
        },
        {
          status: 404,
        }
      );
    }

    const invoiceURL = `${process.env.DOMAIN}/api/invoice/${session.user.id}/${invoiceId}`;
    const emailResponse = await sendEmail(
      invoiceData?.to.email,
      subject,
      InvoiceTemplate({
        firstName: session.user.firstName,
        invoiceNo: invoiceData.invoice_no,
        dueDate: format(invoiceData.due_date, "PPP"),
        total: `${currencyOptions[invoiceData.currency as TCurrencyKey]}  ${
          invoiceData.total
        }`,
        invoiceURL: invoiceURL,
      })
    );

    return NextResponse.json({
      message: "Email send successfully",
      data: emailResponse,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        message: error || error.message || "Something went wrong",
      },
      {
        status: 500,
      }
    );
  }
}
