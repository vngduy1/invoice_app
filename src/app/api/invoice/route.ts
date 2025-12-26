import { NextRequest, NextResponse } from "next/server";
import InvoiceModel from "@/models/invoice.model";
import { connectDB } from "@/lib/connectDB";
import { auth } from "@/lib/auth";

//create api
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized access",
        },
        { status: 401 }
      );
    }

    const {
      invoice_no,
      invoice_date,
      due_date,
      currency,
      from,
      to,
      items,
      sub_total,
      discount,
      tax_percentage,
      total,
      notes,
    } = await request.json();

    const payload = {
      invoice_no,
      invoice_date,
      due_date,
      currency: currency ?? "USD",
      from,
      to,
      items,
      sub_total,
      discount,
      tax_percentage,
      total,
      notes,
      status: "UNPAID",
      userId: session.user.id,
    };

    await connectDB();
    const data = await InvoiceModel.create(payload);

    return NextResponse.json({
      message: "Invoice created successfully",
      data: data,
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

//get all invoice
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user.id;
    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized access",
        },
        { status: 401 }
      );
    }

    await connectDB();

    //search params
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");

    const invoiceId = searchParams.get("invoiceId");

    //limit count
    const limit = 10;

    //invoiceId

    const skip = (page - 1) * limit;

    const query = {
      ...(invoiceId && { _id: invoiceId }),
      userId: session?.user.id,
    };

    const [allInvoice, totalCount] = await Promise.all([
      InvoiceModel.find(query).skip(skip).limit(limit).sort({ createAt: -1 }),
      InvoiceModel.countDocuments(query),
    ]);

    const totalPage = Math.ceil(totalCount / limit);

    return NextResponse.json({
      message: "Success",
      data: allInvoice,
      totalCount,
      totalPage,
      page,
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

//update invoice
export async function PUT(request: NextRequest) {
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

    const {
      invoice_no,
      invoice_date,
      due_date,
      currency,
      from,
      to,
      items,
      sub_total,
      discount,
      tax_percentage,
      total,
      notes,
      status,
      invoiceId,
    } = await request.json();

    const payload = {
      invoice_no,
      invoice_date,
      due_date,
      currency,
      from,
      to,
      items,
      sub_total,
      discount,
      tax_percentage,
      total,
      notes,
      status,
    };

    await connectDB();

    const updateInvoice = await InvoiceModel.findByIdAndUpdate(
      invoiceId,
      payload
    );

    return NextResponse.json(
      {
        message: "Invoice updated successfully!!",
      },
      {
        status: 200,
      }
    );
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
