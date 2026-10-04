import { useLocation, useNavigate, useParams } from 'react-router-dom';
import OrderProgress from '../component/OrderProgress';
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
    console.log("order details:", order)

    if (!order) {
        return (
            <div className="space-y-4 rounded-lg border border-gray-300 bg-white p-6">
                <h3 className="font-semibold text-lg">Order details unavailable</h3>
                <p className="text-sm text-gray-500">
                    Open this order from the orders list to view its details.
                </p>
                <button
                    type="button"
                    onClick={() => navigate('/dashboard/order')}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                    Back to Orders
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="font-semibold text-lg">Order Details</h3>
                    <p className="text-sm text-gray-500">Viewing order: {order?._id || order_no}</p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate('/dashboard/order')}
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                    Back to Orders
                </button>
            </div>

            <div>
                <OrderProgress
                    orderId={order._id || order_no}
                    currentStatus={order.currentStatus}
                />
            </div>

            <div className='grid grid-cols-12 gap-6'>
                <div className="col-span-12 xl:col-span-8">
                    <div className="rounded-t-lg last:border-b-0 border border-gray-300 bg-white p-4  overflow-y-auto max-h-[600px] styled-scrollbar ">
                        <div className="mb-4 flex items-center justify-between border-b border-gray-300 pb-4">
                            <h3 className="font-semibold">Ordered Items</h3>
                            <span className="text-sm text-gray-500">{order?.items?.length || 0} item(s)</span>
                        </div>

                        <div>
                            <OrderedItems order={order} />
                        </div>
                    </div>
                    <div className="bg-fadedPrimary font-medium flex justify-end p-4 rounded-b-lg text-xl">
                        Total: {order.totalAmount ? `₦${order.totalAmount.toFixed(2)}` : '₦0.00'}

                    </div>
                </div>

                <div className="col-span-12 xl:col-span-4 rounded-lg border border-gray-300 bg-white p-4">
                    <CustomerCard customer={order?.user} />

                    <PaymentSummaryCard payment={order} />

                </div>
            </div>


        </div>
    );
}
