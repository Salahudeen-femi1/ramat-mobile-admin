import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteCustomer, deleteMeal, editMealData, getAverageRating, getCustomers, getOverview, getRating, updateMenuAvailability, updateOrderTrack } from "./apiService";
import { toast } from "sonner";
import { getPaymenntHistory } from '../service/apiService';
import type { PaymentHistoryResponse, PaymentTransaction } from "../helper/types";

interface Review {
  id: number;
  name: string;
  text: string;
  item: string;
  rating: number;
  replied: boolean;
  count: string | number;
  time: string;
  isNew: boolean;
  reply: string;
  replyTime: string;
  avatar: string;
}

export const useAvailabilityMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMenuAvailability,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["fetchedItems"],
      });

      toast.success("Availability updated");
    },

    onError: () => {
      toast.error("Failed to update availability");
    },

    //  onSettled: () => {
    //   queryClient.invalidateQueries({ queryKey: ['fetchedItems'] });
    // },
  });
};

export const useDeleteCustomerMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["customers"],
      });
      toast.success("Customer deleted successfully");
    },
  })
}

export const useDeleteMenu = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMeal,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["meal"],
      });
      toast.success("Meal deleted successfully");
    },
  })
}

export const useEditMenu = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: editMealData,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["fetchedItems"],
      });
      toast.success("Meal updated successfully");
    },
  });
};

export const useAverageRating = () => {
  return useQuery({
    queryKey: ['average'],
    queryFn: getAverageRating
  })
}

export const useRating = () => {
  return useQuery<Review[]>({
    queryKey: ['rating'],
    queryFn: getRating
  })
}

export const usePaymentHistory = () => {
  const query = useQuery<PaymentHistoryResponse>({
    queryKey: ["paymentHistory"],
    queryFn: getPaymenntHistory
  });

  const paymentRows = useMemo(
    () => query.data?.payments ?? query.data?.data ?? [],
    [query.data]
  );
  const dailyEarningTrend = useMemo(() => {
    const earningsByDay = paymentRows.reduce<Record<string, number>>(
      (totals, payment: PaymentTransaction) => {
        if (payment.status !== "success") return totals;

        const day = payment.date.slice(0, 10);
        const amount = Number(String(payment.amount).replace(/[^0-9.-]+/g, ""));

        if (!day || Number.isNaN(amount)) return totals;

        totals[day] = (totals[day] ?? 0) + amount;
        return totals;
      },
      {}
    );

    const days = Object.keys(earningsByDay).sort();
    if (days.length < 2) return null;

    const current = earningsByDay[days[days.length - 1]];
    const previous = earningsByDay[days[days.length - 2]];
    const percentage = previous === 0
      ? current === 0 ? 0 : 100
      : Math.abs(((current - previous) / previous) * 100);

    return { isIncrease: current >= previous, percentage };
  }, [paymentRows]);

  return {
    ...query,
    paymentRows,
    totalRevenue: query.data?.total_revenue ?? 0,
    dailyEarning: query.data?.daily_earning ?? 0,
    pendingSettlement: query.data?.pending_settlement ?? 0,
    refunds: query.data?.refunds ?? 0,
    dailyEarningTrend,
  };
};

export const useUpdateOrderTrack = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      orderId,
      status,
    }: {
      orderId: string;
      status: string;
    }) => updateOrderTrack(orderId, status),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["ongoing-orders"],
      });

      queryClient.invalidateQueries({
        queryKey: ["completed-orders"],
      });
    },
  });
};

export const useStats = () => {
  const statsQuery = useQuery({
    queryKey: ["overview"],
    queryFn: getOverview,
  });

  return {
    ...statsQuery,
    metrics: statsQuery.data?.metrics,
    weeklyChart: statsQuery.data?.weeklyChart ?? [],
    recentOrders: statsQuery.data?.recentOrders ?? [],
    newRegistrations: statsQuery.data?.newRegistrations ?? [],
    recentReviews: statsQuery.data?.recentReviews ?? [],
  };
};

export const useDashboard = () => {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: getCustomers,
  });
};


