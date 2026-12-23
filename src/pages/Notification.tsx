import { type ReactNode, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown, Clock3, CreditCard, MapPin, Package2, Phone, Search, UserRound } from "lucide-react";
import { toast } from "sonner";
import { getOrderById, updateOrderTrack } from "../service/apiService";
import OrderedItems from "../card/OrderedItems";

type OrderStatus =
  | "confirmed"
  | "preparing"
  | "ready"
  | "picked_up"
  | "cancelled";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  extras?: {
    id: string;
    name: string;
    price: number;
  }[];
}

interface Order {
  id?: string;
  _id?: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  pickupTime: string;
  pickupOutlet: string;
  paymentStatus: "pending" | "paid" | "failed";
  status: OrderStatus;
  totalAmount: number;
  items: OrderItem[];
  createdAt: string;
}

export default function Tracking() {
  const [search, setSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [isOrderSummaryOpen, setIsOrderSummaryOpen] = useState(true);

  const queryClient = useQueryClient();

  const {
    data: order,
    isLoading,
    isError,
  } = useQuery<Order>({
    queryKey: ["order", selectedOrderId],
    queryFn: () => getOrderById(selectedOrderId),
    enabled: !!selectedOrderId,
  });

  const statusMutation = useMutation({
    mutationFn: ({
      orderId,
      status,
    }: {
      orderId: string;
      status: OrderStatus;
    }) => updateOrderTrack(orderId, status),

    onSuccess: () => {
      toast.success("Order status updated");

      queryClient.invalidateQueries({
        queryKey: ["order", selectedOrderId],
      });

      queryClient.invalidateQueries({
        queryKey: ["orders"],
      });
    },

    onError: () => {
      toast.error("Failed to update order status");
    },
  });

  const handleSearch = () => {
    if (!search.trim()) {
      toast.error("Enter an order ID");
      return;
    }

    setSelectedOrderId(search.trim());
  };

  const handleStatusChange = (status: OrderStatus) => {
    if (!order) return;

    const orderId = order._id ?? order.id;
    if (!orderId) {
      toast.error("Order ID is missing");
      return;
    }

    statusMutation.mutate({
      orderId,
      status,
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Order management
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">
            Order tracking
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Find an order to review its details and update its progress.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch();
                }
              }}
              placeholder="Enter order ID"
              aria-label="Order ID"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
            />
          </div>

          <button
            type="button"
            onClick={handleSearch}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 focus:outline-none focus:ring-4 focus:ring-primary/20"
          >
            <Search aria-hidden="true" className="size-4" />
            Find order
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-gray-200 border-t-primary" />
          <p className="mt-4 text-sm text-gray-500">Loading order details...</p>
        </div>
      )}

      {isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50/60 p-8 text-center">
          <p className="font-medium text-red-700">Order not found</p>
          <p className="mt-1 text-sm text-red-600">
            Check the order ID and try searching again.
          </p>
        </div>
      )}

      {order && !isLoading && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-5 py-5 sm:px-6">
                <button
                  type="button"
                  aria-expanded={isOrderSummaryOpen}
                  aria-label={isOrderSummaryOpen ? "Collapse order summary" : "Expand order summary"}
                  onClick={() => setIsOrderSummaryOpen((open) => !open)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Package2 aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900">Order summary</h3>
                    <p className="mt-0.5 text-sm text-gray-500">
                      #{order.orderNumber} · {order.items.length} {order.items.length === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <ChevronDown
                    aria-hidden="true"
                    className={`size-5 shrink-0 text-gray-500 transition-transform ${isOrderSummaryOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${paymentBadgeStyle(order.paymentStatus)}`}>
                  {order.paymentStatus}
                </span>
              </div>

              {isOrderSummaryOpen ? (
                <>
                  <OrderedItems order={order} />

                  <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:px-6">
                    <span className="text-sm font-medium text-gray-600">Order total</span>
                    <span className="text-lg font-semibold tracking-tight text-gray-900">
                      ₦{order.totalAmount.toLocaleString()}
                    </span>
                  </div>
                </>
              ) : null}
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
                  <UserRound aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-gray-900">Customer</h3>
                  <p className="text-sm text-gray-500">Contact information</p>
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Info label="Name" value={order.customerName} />
                <Info label="Phone" value={order.customerPhone} icon={<Phone aria-hidden="true" className="size-4" />} />
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MapPin aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold text-gray-900">Pickup details</h3>
                  <p className="text-sm text-gray-500">Collection information</p>
                </div>
              </div>
              <div className="space-y-5">
                <Info label="Pickup time" value={order.pickupTime} icon={<Clock3 aria-hidden="true" className="size-4" />} />
                <Info label="Outlet" value={order.pickupOutlet} icon={<MapPin aria-hidden="true" className="size-4" />} />
                <Info label="Payment" value={order.paymentStatus} icon={<CreditCard aria-hidden="true" className="size-4" />} />
              </div>
            </section>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Update status</h3>
                <StatusBadge status={order.status} />
              </div>
              <div className="space-y-2">
                {(
                  [
                    "confirmed",
                    "preparing",
                    "ready",
                    "picked_up",
                    "cancelled",
                  ] as OrderStatus[]

                ).map((status) => (
                  <button
                    key={status}
                    type="button"
                    disabled={
                      statusMutation.isPending ||
                      order.status === status
                    }
                    onClick={() =>
                      handleStatusChange(status)
                    }
                    className={`w-full rounded-xl px-4 py-3 text-left text-sm font-medium capitalize transition disabled:cursor-not-allowed disabled:opacity-60 ${order.status === status
                      ? "bg-primary text-white shadow-sm"
                      : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {statusMutation.isPending &&
                      order.status !== status
                      ? "Updating..."
                      : status}
                  </button>
                ))}
              </div>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}

function Info({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</p>
      <p className="mt-1.5 flex items-center gap-2 text-sm font-medium capitalize text-gray-800">
        {icon ? <span className="shrink-0 text-gray-400">{icon}</span> : null}
        <span className="truncate">{value}</span>
      </p>
    </div>
  );
}

function paymentBadgeStyle(paymentStatus: Order["paymentStatus"]) {
  switch (paymentStatus) {
    case "paid":
      return "bg-emerald-50 text-emerald-700";
    case "failed":
      return "bg-red-50 text-red-700";
    default:
      return "bg-amber-50 text-amber-700";
  }
}

function StatusBadge({
  status,
}: {
  status: OrderStatus;
}) {
  return (
    <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold capitalize text-gray-700">
      {status}
    </span>
  );
}