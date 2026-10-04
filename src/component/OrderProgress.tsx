import { useState } from "react";
import {
    Check,
    ChefHat,
    Circle,
    BadgeCheck,
    BarChart3
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateOrderTrack } from "../service/apiService";
import { toast } from "sonner";

type OrderStatus = "received" | "preparing" | "ready" | "completed";

interface OrderProgressProps {
    orderId: string;
    currentStatus?: string;
}

const steps = [
    {
        id: "received",
        title: "Received",
        icon: <Check />,
    },
    {
        id: "preparing",
        title: "Preparing",
        icon: <ChefHat />,
    },
    {
        id: "ready",
        title: "Ready",
        icon: <Circle fill="currentColor" />,
    },
    {
        id: "completed",
        title: "Completed",
        icon: <BadgeCheck />,
    },
] as const;

function normalizeStatus(status?: string): string {
    return status === "recieved" ? "received" : status ?? "";
}

export default function OrderProgress({ orderId, currentStatus }: OrderProgressProps) {
    const queryClient = useQueryClient();
    const [updatedOrderStatus, setUpdatedOrderStatus] = useState<{
        orderId: string;
        status: string;
    } | null>(null);
    const status = updatedOrderStatus?.orderId === orderId
        ? updatedOrderStatus.status
        : normalizeStatus(currentStatus);
    const currentStep = steps.findIndex((step) => step.id === status);
    const isCancelled = status === "cancelled";

    const orderMutation = useMutation({
        mutationFn: (nextStatus: OrderStatus) => updateOrderTrack(orderId, nextStatus),
        onSuccess: (_, nextStatus) => {
            setUpdatedOrderStatus({ orderId, status: nextStatus });
            toast.success("Order updated successfully");
            queryClient.invalidateQueries({ queryKey: ["orders"] });
        },
        onError: () => {
            toast.error("Failed to update order status");
        },
    });

    return (

        <div className="overflow-x-auto max-w-[1200px] styled-scrollbar styled-scroll bg-white rounded-lg border border-gray-300 p-4">

            {/* Header */}

            <div className="flex items-center gap-3 mb-10">

                <BarChart3 className="text-primary" />

                <h2 className="text-xl font-medium">
                    Order Progress
                </h2>
                {isCancelled && (
                    <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-600">
                        Cancelled
                    </span>
                )}

            </div>

            <div className="relative flex min-w-[700px] items-start justify-between gap-4 md:gap-8">

                {/* line */}

                <div className="absolute top-6 left-8 right-8 h-[3px] bg-neutral-200" />

                <div
                    className="absolute top-6 left-8 h-[3px] bg-primary transition-all duration-500"
                    style={{
                        width: currentStep <= 0
                            ? "0%"
                            : `calc((100% - 4rem) * ${currentStep / (steps.length - 1)})`
                    }}
                />

                {steps.map((step, index) => {

                    const active = currentStep >= 0 && index <= currentStep;
                    const isCurrent = index === currentStep;

                    return (

                        <div
                            key={step.id}
                            className="relative z-10 flex min-w-[150px] flex-col items-center text-center"
                        >

                            <div
                                className={`
                                    w-12 h-12 rounded-full border-4 flex items-center justify-center transition
                                    ${active
                                        ? "bg-primary border-primary text-white"
                                        : "bg-white border-neutral-300 text-neutral-300"    
                                    }
                                `}
                            >
                                {step.icon}
                            </div>

                            <h3
                                className={`
                                    mt-5 font-medium text-lg
                                    ${active
                                        ? "text-primary"
                                        : "text-neutral-400"
                                    }
                                `}
                            >
                                {step.title}
                            </h3>

                            <p className="text-neutral-500 mt-2">
                                {isCurrent ? "Current status" : active ? "Completed" : "Waiting..."}
                            </p>

                            {/* Admin Action */}

                            <button
                                disabled={active || isCancelled || orderMutation.isPending}
                                onClick={() => orderMutation.mutate(step.id)}
                                className={`
                                    mt-6 px-5 py-2 rounded-xl font-medium transition

                                    ${active || isCancelled || orderMutation.isPending
                                        ? "bg-neutral-200 text-neutral-500 cursor-not-allowed"
                                        : "bg-primary text-white hover:bg-primary/90"
                                    }
                                `}
                            >
                                {orderMutation.isPending && orderMutation.variables === step.id
                                    ? "Updating..."
                                    : `Notify ${step.title}`}
                            </button>

                        </div>

                    );

                })}

            </div>

        </div>

    );

}