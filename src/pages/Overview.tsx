
import { useEffect } from 'react'
import StatCard from '../card/StatCard'
import RecentOrders from '../component/RecentOrders'
import RecentReviews from '../component/RecentReviews'
import RevenueChart from '../component/RevenueChart'
import { useStats } from '../service/helper'
import { toast } from 'sonner'

export default function Overview() {

  const { metrics, weeklyChart, isLoading, isError: metricsError, } = useStats()

  useEffect(() => {
    if (metricsError) {
      const message = (metricsError as any).response?.data?.message || "An error occurred while fetching customers.";

      toast.error(message);
    }
  }, [metricsError])

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-gray-500 text-sm">Loading metrics...</p>
      </div>
    )
  }

  return (
    <>
      <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        <StatCard title='Orders Today'>
          <div className="mt-1 break-words text-lg font-bold sm:text-xl">
            {metrics?.ordersToday ?? 0}
          </div>
        </StatCard>
        <StatCard title='Active Orders'>
          <div className="mt-1 break-words text-lg font-bold sm:text-xl">
            {metrics?.activeOrders ?? 0}
          </div>
        </StatCard>
        <StatCard title='Ready for Pickup'>
          <div className="mt-1 break-words text-lg font-bold sm:text-xl">
            {metrics?.readyForPickup ?? 0}
          </div>
        </StatCard>
        <StatCard title='Completed Orders'>
          <div className="mt-1 break-words text-lg font-bold sm:text-xl">
            {metrics?.completedOrders ?? 0}
          </div>
        </StatCard>
        <StatCard title='Revenue Today'>
          <div className="mt-1 break-words text-lg font-bold sm:text-xl">
            {metrics?.revenueTodayFormatted ?? "₦0"}
          </div>
        </StatCard>
        <StatCard title='Monthly Revenue'>
          <div className="mt-1 break-words text-lg font-bold sm:text-xl">
            {metrics?.monthlyRevenueFormatted ?? "₦0"}
          </div>
        </StatCard>
        <StatCard title='Total Customers'>
          <div className="mt-1 break-words text-lg font-bold sm:text-xl">
            {metrics?.totalCustomers ?? 0}
          </div>
        </StatCard>
      </div>

      <div className="mt-6 grid min-w-0 grid-cols-1 gap-5 sm:mt-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-5 lg:col-span-8">
          <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm sm:p-5">
            <h2 className="mb-3 text-base font-semibold text-gray-900 sm:mb-4 sm:text-lg">
              Weekly performance
            </h2>
            <RevenueChart data={weeklyChart} />
          </section>

          <div className="min-w-0">
            <RecentReviews />
          </div>
        </div>

        <div className="min-w-0 lg:col-span-4">
          <RecentOrders />
        </div>
      </div>
    </>
  )
}
