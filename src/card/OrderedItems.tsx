import { assets } from "../assets/assets";

interface Props {
    order: any;
}

export default function OrderedItems({ order }: Props) {
    return (
        <>
            <div className="flex justify-between items-center border-b border-gray-300 py-4 last:border-b-0">
                <div className="flex items-center gap-4">
                    <div className="h-16 w-16 overflow-hidden rounded-lg">
                        <img
                            src={order?.image || assets.emptybox}
                            alt={order.name}
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div>
                        <p className="font-medium">{order.items[0]?.name}</p>
                        <span className={`mt-2 inline-flex rounded-xl px-3 py-1 text-xs font-medium ${order.paymentStatus === "failed" ? "bg-red-100 text-red-500" : order.paymentStatus === "pending" ? "bg-blue-100 text-blue-500" : order.paymentStatus === "paid" ? "bg-green-100 text-green-500" : "bg-gray-100 text-black"}`}>
                            {order.paymentStatus}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <p className="font-semibold">${order.items[0]?.price}</p>
                    <span className="flex flex-col items-center gap-1 text-xs text-gray-500">
                        <p>QTY</p>
                        <p className="font-semibold text-gray-800">{order.items[0]?.quantity}</p>
                    </span>
                </div>
            </div>
        </>
    )
}