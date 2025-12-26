"use client";
import Loading from "@/components/Loading";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { DataTable } from "@/components/ui/DataTable";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import { IInvoice } from "@/models/invoice.model";
import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

interface IInvoiceClientPage {
  currency: string | undefined;
  userId: string | undefined;
}

export default function InvoiceClientPage({
  userId,
  currency,
}: IInvoiceClientPage) {
  const [data, setData] = useState<IInvoice[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [totalPage, setTotalPage] = useState<number>(1);
  const router = useRouter();

  const handleSendEmail = async (invoiceId: string, subject: string) => {
    try {
      toast.loading("Please wait...");
      const response = await fetch(`/api/email${invoiceId}`, {
        method: "POST",
        body: JSON.stringify({
          subject: subject,
        }),
      });

      const responseData = await response.json();

      if (response.status === 200) {
        toast.success(responseData.message);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setTimeout(() => {
        toast.dismiss();
      }, 2000);
    }
  };

  const columns: ColumnDef<IInvoice>[] = [
    // invoice no
    {
      accessorKey: "invoice_no",
      header: "Invoice No",
    },
    //invoice date
    {
      accessorKey: "invoice_date",
      header: "Date",
      cell: ({ row }) => {
        return format(row.original.invoice_date, "PP");
      },
    },
    //due date
    {
      accessorKey: "due_date",
      header: "Due",
      cell: ({ row }) => {
        return format(row.original.due_date, "PP");
      },
    },
    //name
    {
      accessorKey: "to.name",
      header: "Client Name",
    },
    //total
    {
      accessorKey: "total",
      header: "Amount",
      cell: ({ row }) => {
        // total amount
        const totalAmountCurrencyFormat = new Intl.NumberFormat("en-us", {
          style: "currency",
          currency: currency,
        }).format(row.original.total);
        return totalAmountCurrencyFormat;
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        return <Badge> {row.original.status} </Badge>;
      },
    },
    // action
    {
      accessorKey: "_id", //id not in use
      header: "Action",
      cell: ({ row }) => {
        const invoiceId = row.original._id?.toString();
        return (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {/* view */}
              <DropdownMenuItem
                onClick={() =>
                  router.push(`/api/invoice/${userId}/${invoiceId}`)
                }
              >
                View
              </DropdownMenuItem>
              {/* edit */}

              <DropdownMenuItem
                onClick={() => router.push(`/invoice/edit/${invoiceId}`)}
              >
                Edit
              </DropdownMenuItem>
              {/* paid */}
              <DropdownMenuItem
                onClick={() => router.push(`/invoice/paid/${invoiceId}`)}
              >
                Paid
              </DropdownMenuItem>
              {/* send email */}
              <DropdownMenuItem
                onClick={() =>
                  handleSendEmail(
                    invoiceId as string,
                    `Invoice from ${row.original.from.name}`
                  )
                }
              >
                Send Email
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/invoice?page=${page}`);
      const responseData = await response.json();

      if (response.status === 200) {
        setData(responseData.data || []);
        setTotalPage(responseData.totalPage || 1);
      } else {
        toast.error("Some thing went wrong");
      }
    } catch (error) {
      console.log(error);
      toast.error("Fail!!!");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  return (
    <div className="p-4">
      <div className="flex items-center justify-between gap-4 py-4">
        <h1 className="text-xl font-semibold">Invoice</h1>
        <Link
          href={"/invoice/create"}
          className={cn(buttonVariants(), "cursor-pointer")}
        >
          Create Invoice
        </Link>
      </div>

      {/* no item */}
      {/* {data && data.length === 0 && !isLoading && (
        <div className="min-h-60 h-full w-full bg-neutral-100 flex justify-center items-center rounded">
          <p className="font-semibold"> No invoice found</p>
        </div>
      )} */}

      {/* loading */}
      {isLoading ? (
        <Loading />
      ) : (
        <>
          {/* data table */}
          <DataTable columns={columns} data={data} />
          {totalPage === 1 && (
            <div className="my-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious href="#" onClick={() => setPage(1)} />
                  </PaginationItem>
                  {new Array(totalPage)
                    .fill(null)
                    .map((item, index: number) => {
                      return (
                        <PaginationItem key={index}>
                          <PaginationLink
                            href="#"
                            onClick={() => setPage(index + 1)}
                          >
                            {index + 1}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    })}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={() => setPage(totalPage)}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </>
      )}
    </div>
  );
}
