import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import type { WeeklyChartItem } from '../helper/types'

interface weeklyChartProps{
  data: WeeklyChartItem[]
}

const MarketerSalesPerformanceChart = ({ data }: weeklyChartProps) => {
  return (
    <div className="h-52 min-w-0 w-full sm:h-60">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="customGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="2%" stopColor="#305419" stopOpacity={1} />
              <stop offset="0%" stopColor="#D2EDC1" stopOpacity={0.6} />
              <stop offset="100%" stopColor="#FBFFF9" stopOpacity={0.6} />
            </linearGradient>
          </defs>

          <Tooltip trigger="click" content={() => null} cursor={false} shared={false} />

          <Bar
            dataKey="uv"
            stackId="a"
            fill="url(#customGradient)"
            activeBar={{ stroke: 'black', strokeWidth: 7 }}
          />
          <XAxis dataKey="name" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default MarketerSalesPerformanceChart