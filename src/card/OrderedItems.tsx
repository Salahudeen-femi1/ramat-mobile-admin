interface OrderedItem {
    id?: string;
    _id?: string;
    name: string;
    quantity: number;
    price: number;
    extras?: {
        id?: string;
        name: string;
        price: number;
    }[];
}

interface Props {
    order: {
        items?: OrderedItem[];
    };
}

export default function OrderedItems({ order }: Props) {
    const items = order.items ?? [];

    if (items.length === 0) {
        return (
            <p className="px-5 py-8 text-center text-sm text-gray-500">
                No items found for this order.
            </p>
        );
    }

    return (
        <div className="divide-y divide-gray-100">
            {items.map((item, index) => (
                <div
                    key={item.id ?? item._id ?? `${item.name}-${index}`}
                    className="flex items-center gap-4 px-5 py-4 sm:px-6"
                >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-base font-semibold text-gray-800 shadow-sm">
                        {item.quantity}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900">{item.name}</p>
                        {item.extras?.length ? (
                            <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1">
                                {item.extras.map((extra, extraIndex) => (
                                    <span
                                        key={extra.id ?? `${extra.name}-${extraIndex}`}
                                        className="text-xs text-gray-500"
                                    >
                                        {extra.name} · ₦{extra.price.toLocaleString()}
                                    </span>
                                ))}
                            </div>
                        ) : null}
                    </div>
                    <p className="shrink-0 text-right font-semibold text-gray-900">
                        ₦{(item.price * item.quantity).toLocaleString()}
                    </p>
                </div>
            ))}
        </div>
    );
}
