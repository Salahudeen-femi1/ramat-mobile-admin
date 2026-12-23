import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import OrderedItems from '../card/OrderedItems';
import CustomerCard from '../card/CustomerCard';
import PaymentSummaryCard from '../card/PaymentSummaryCard';

// interface orderDetails {
//     _id: string;
//     pickupCode?: string;
//     pickupTime?: string;
//     currentStatus?: string;
//     paymentStatus?: string;
//     paymentMethod?: string;
//     paymentReference?: string;
//     totalAmount?: number;
//     user?: {
//         first_name?: string;
//         last_name?: string;
//         email?: string;
//         phone?: string;
//         image?: string;
//     };
//     items?: OrderItem[];
// }

export default function ViewMenu() {
    const navigate = useNavigate();
    const { order_no } = useParams();
    const { state } = useLocation();
    const order = state?.order;
    const [isOrderSummaryOpen, setIsOrderSummaryOpen] = useState(true);

    if (!order) {
        return (
            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
                <h3 className="text-lg font-semibold">Order details unavailable</h3>
                <p className="text-sm text-gray-500">
                    Open this order from the orders list to view its details.
                </p>
                <button
                    type="button"
                    onClick={() => navigate('/dashboard/order')}
                    className="min-h-11 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 sm:w-auto"
                >
                    Back to Orders
                </button>
            </div>
        );
    }

    return (
        <div className="min-w-0 space-y-5 sm:space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900">Order details</h3>
                    <p className="mt-1 break-all text-sm text-gray-500">
                        Viewing order: {order?._id || order_no}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate('/dashboard/order')}
                    className="min-h-11 w-full shrink-0 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-50 sm:w-auto"
                >
                    Back to Orders
                </button>
            </div>

            {/* <div>
                <OrderProgress
                    orderId={order._id || order_no}
                    currentStatus={order.currentStatus}
                />
            </div> */}

            <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
                <div className="min-w-0 space-y-3 lg:col-span-8">
                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <button
                            type="button"
                            aria-expanded={isOrderSummaryOpen}
                            aria-label={isOrderSummaryOpen ? "Collapse order summary" : "Expand order summary"}
                            onClick={() => setIsOrderSummaryOpen((open) => !open)}
                            className="flex min-h-16 w-full items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 text-left sm:px-6 sm:py-5"
                        >
                            <span className="min-w-0">
                                <span className="block font-semibold text-gray-900">Order summary</span>
                                <span className="mt-1 block text-sm text-gray-500">
                                    {order?.items?.length || 0} item(s)
                                </span>
                            </span>
                            <ChevronDown
                                aria-hidden="true"
                                className={`size-5 shrink-0 text-gray-500 transition-transform ${isOrderSummaryOpen ? "rotate-180" : ""}`}
                            />
                        </button>

                        {isOrderSummaryOpen ? (
                            <div className="max-h-[min(65vh,600px)] overflow-y-auto styled-scrollbar">
                                <OrderedItems order={order} />
                            </div>
                        ) : null}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-fadedPrimary px-4 py-3 text-base font-semibold sm:px-5 sm:py-4 sm:text-lg">
                        <span>Total</span>
                        <span className="whitespace-nowrap">
                            {order.totalAmount ? `₦${order.totalAmount.toFixed(2)}` : '₦0.00'}
                        </span>
                    </div>
                </div>

                <div className="min-w-0 space-y-4 lg:col-span-4">
                    <CustomerCard customer={order?.user} />

                    <PaymentSummaryCard payment={order} />

                </div>
            </div>


        </div>
    );
}
