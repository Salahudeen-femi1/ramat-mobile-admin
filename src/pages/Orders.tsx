import React, { useEffect } from "react";
import { LuDownload } from "react-icons/lu";
import ReusableTable from "../utility/ReusableTable";
import ActionCell from "../utility/ActionCell";
import type { orderData } from "../helper/types";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getOrders } from "../service/apiService";
import { LuCopy } from "react-icons/lu";
import { toast } from "sonner";
// import ConfirmDialog from "../modal/ConfirmDialog";

export default function Orders({ isRecent }: { isRecent: boolean }) {

  const navigate = useNavigate();

  // const [viewModal, setViewModal] = React.useState(false);
  // const [deleteModal, setDeleteModal] = React.useState(false);
  // const [confirmDialog, setConfirmDialog] = React.useState(false)
  const [, setSelectedOrder] = React.useState<any | null>(null);

  const [statusFilter, setStatusFilter] = React.useState<"all" | "recieved" | "cancelled" | "completed" | "preparing" | "ready">('all');
  const [paymentFilter, setPaymentFilter] = React.useState<"all" | "paid" | "failed" | "pending">('all');
  const [currentPage, setCurrentPage] = React.useState<number>(1); 
  const [itemsPerPage, setItemsPerPage] = React.useState(isRecent ? 10 : 8);

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Text copied successfully");
    } catch (error: any) {
      toast.error("Failed to copy text:", error);
    }
  };

  // const handleDeleteOrder = () => {
  //   if (!orders?._id) return;

  //   deleteMenuMutation.mutate(orders?._id, {
  //     onSuccess: () => {
  //       toast.success("Order deleted successfully");
  //       setConfirmDialog(false);
  //     },
  //     onError: (err: any) => {
  //       toast.error(err?.response?.data?.message || "Failed to delete Order");
  //     }
  //   })
  // }

  const columns = [
    {
      label: "ORDER NO.",
      key: "orderId",
      render: (item: any) => (
        <div className="flex gap-2">
          <span> {item?._id ? `${item._id.slice(0, 6)}...` : "-"}</span>
          <span
            className="cursor-pointer"
            title="Copy order Id"
            onClick={() => copyText(item._id)}
          >
            <LuCopy size={15} />
          </span>
        </div>
      ),
      className: "p-4 text-xs whitespace-nowrap",
    },
    {
      label: "PICKUP CODE",
      key: "pickupCode",
      render: (item: any) => item.pickupCode || "-",
      className: "p-4 text-xs whitespace-nowrap",
    },
    {
      label: "Customer",
      key: "customer",
      render: (item: any) => item.user?.first_name || "-",
      className: "p-4 text-xs whitespace-nowrap",
    },
    {
      label: "ITEM ORDERED",
      key: "item_ordered",
      render: (item: any) => {

        const items = item.items || [];
        if (!items.length)
          return "-";

        return items[0]?.name.length > 5 ?
          `${items.slice(0, 5).map((i: any) => i.name).join(", ")}...` : items.map((i: any) => i.name).join(", ");
      },
      className: "p-4 text-xs whitespace-nowrap",
    },
    {
      label: "QTY",
      key: "quantity",
      render: (item: any) => item.items.length || "-",
      className: "p-4 text-xs whitespace-nowrap",
    },
    {
      label: "AMOUNT",
      key: "totalAmount",
      render: (item: any) => (item?.totalAmount != null ? `₦${Number(item.totalAmount).toFixed(2)}` : "-"),
      className: "p-4 text-xs whitespace-nowrap",
    },
    {
      label: "STATUS",
      key: "currentStatus",
      render: (item: any) => (
        <span className={`px-3 py-1 rounded-xl font-medium ${item.orderStatus === "cancelled" ? "bg-red-100 text-red-500" : item.orderStatus === "recieved" ? "bg-blue-100 text-blue-500" : item.orderStatus === "ready" ? "bg-green-100 text-green-500" : item.orderStatus === "completed" ? "bg-gray-100 text-black" : item.orderStatus === "preparing" ? "bg-orange-100 text-orange-500" : "bg-gray-100 text-black"}`}>
          {item.orderStatus}
        </span>
      )
    },
    {
      label: "PAYMENT",
      key: "paymentStatus",
      render: (item: any) => (
        <span className={`px-3 py-1 rounded-xl font-medium ${item.paymentStatus === "failed" ? "bg-red-100 text-red-500" : item.paymentStatus === "pending" ? "bg-blue-100 text-blue-500" : item.paymentStatus === "paid" ? "bg-green-100 text-green-500" : "bg-gray-100 text-black"}`}>
          {item.paymentStatus}
        </span>
      )
    },
    {
      label: "TIME",
      key: "pickupTime",
      render: (item: any) => item.pickupTime || "-",
      className: "p-4 text-xs whitespace-nowrap",
    },
    {
      label: "Action",
      key: "action",
      render: (item: any) => (
        <ActionCell
          rowId={Number(item.id)}
          onView={() =>
            navigate(`/dashboard/order/view/${item._id}`,
              { state: { order: item } })
          }
          onEdit={() =>
            navigate(`/dashboard/order/edit/${item._id}`)
          }
          toggleAction={() => setSelectedOrder(item)}
        />
      )
    },
  ];

  const queryParams = {
    ...(statusFilter !== 'all' && { status: statusFilter }),
    ...(paymentFilter !== 'all' && { payment: paymentFilter }),
  };

  const { data: orders = [], isLoading, error: orderError } = useQuery<orderData[]>({
    queryKey: ['orders', queryParams],
    queryFn: () => getOrders(queryParams),
  });

  const filteredOrders = orders ?? [];
  const pageSize = itemsPerPage;
  const totalItems = filteredOrders.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const displayedOrder = filteredOrders.slice(
    (safeCurrentPage - 1) * pageSize,
    safeCurrentPage * pageSize,
  );

  useEffect(() => {
    if (orderError) {
      const message = (orderError as any).response?.data?.message || "An error occurred while fetching orders.";

      toast.error(message);
    }
  }, [orderError])

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-gray-900">Orders</h3>
          <p className="mt-1 text-sm text-gray-500">
            Manage and track your restaurants order flow in real-time
          </p>
        </div>
        <div className="grid w-full grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:w-auto">
          <div className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-center text-sm text-gray-600 sm:px-4">
            <LuDownload size={20} />
            <span>Print daily reports</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dashboard/notification')}
            className="flex min-h-11 items-center justify-center rounded-lg border border-gray-300 bg-white px-3 py-2 text-center text-sm text-gray-600 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary/20 sm:px-4">
            Notifications
          </button>
        </div>
      </div>

      <div className="min-w-0 rounded-2xl border border-gray-200 bg-white py-3 sm:py-4">
        <div className="flex flex-col gap-3 px-3 pb-3 sm:flex-row sm:justify-end sm:px-4">
          {/* <span className="flex gap-3 items-center mb-4 border border-gray-300 rounded-lg bg-white px-3 py-2 cursor-pointer">
            <IoFilter size={18} className="text-gray-500" />
            <input type="text" placeholder="Search orders status..." className="placeholder:text-xs outline-none text-xs" />
          </span>
          <span className="flex gap-3 items-center mb-4 border border-gray-300 rounded-lg bg-white px-3 py-2 cursor-pointer">
            <CalendarRange size={18} className="text-gray-500" />
            <input type="text" placeholder="Search status using date..." className="placeholder:text-xs outline-none text-xs" />
          </span> */}

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as any);
              setCurrentPage(1);
            }}
            className="h-11 w-full rounded-lg border border-black/10 bg-[#D3D3D3]/10 pe-3 ps-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 sm:w-auto sm:min-w-40"
          >
            <option value="all">All Status</option>
            <option value="recieved">Received</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
            <option value="preparing">Preparing</option>
            <option value="ready">Ready</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value as any);
              setCurrentPage(1);
            }}
            className="h-11 w-full rounded-lg border border-black/10 bg-[#D3D3D3]/10 pe-3 ps-3 text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 sm:w-auto sm:min-w-40"
          >
            <option value="all">All Payment Status</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="pending">Pending</option>
          </select>
        </div>
        <ReusableTable
          isLoading={isLoading}
          error={orderError}
          data={displayedOrder || []}
          columns={columns}
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          setCurrentPage={setCurrentPage}
          itemsPerPage={pageSize}
          setItemsPerPage={setItemsPerPage}
          hasSerialNo={true}
        />
      </div>
      {/* 
      {
        deleteModal && (
          <ConfirmDialog
            isOpen={true}
            title="Delete order"
            message="Are you sure you want to delete this order details"
            confirmText="Yes"
            cancelText="Back"
            onCancel={() => setConfirmDialog(false)}
            onConfirm={handleDeleteOrder}
            isLoading={false}
          />
        )
      } */}

    </div>
  )
}
