"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts"

const revenueData = [
  { month: "Jan", revenue: 12000 },
  { month: "Feb", revenue: 15000 },
  { month: "Mar", revenue: 18000 },
  { month: "Apr", revenue: 22000 },
  { month: "May", revenue: 25000 },
  { month: "Jun", revenue: 28000 },
]

const productData = [
  { name: "LOKI Signature Tee", sales: 145 },
  { name: "Oversized Graphic Tee", sales: 132 },
  { name: "Vintage Wash Tee", sales: 98 },
  { name: "Baggy Sweatpants - Charcoal", sales: 87 },
  { name: "Baggy Sweatpants - Midnight", sales: 76 },
]

const categoryData = [
  { name: "Shirts", value: 375, color: "#ef4444" },
  { name: "Sweatpants", value: 163, color: "#000000" },
]

export default function AnalyticsDashboard() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`EGP${value}`, "Revenue"]} />
                <Line type="monotone" dataKey="revenue" stroke="#ef4444" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Product Sales */}
        <Card>
          <CardHeader>
            <CardTitle>Top Products</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={productData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={120} />
                <Tooltip />
                <Bar dataKey="sales" fill="#000000" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Sales by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent = 0 }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Key Performance Indicators</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">EGP45,280</div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-xs text-green-600">+12.5% vs last month</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">324</div>
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-xs text-blue-600">+8.2% vs last month</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">EGP139.75</div>
                <p className="text-sm text-gray-600">Average Order Value</p>
                <p className="text-xs text-purple-600">+4.1% vs last month</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600">3.2%</div>
                <p className="text-sm text-gray-600">Conversion Rate</p>
                <p className="text-xs text-orange-600">+0.3% vs last month</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
