import React from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  FolderTree,
  IndianRupee,
  Package,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { MONTHLY_SALES_SERIES } from '../../data/cmsData';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const AdminDashboardPage: React.FC = () => {
  const { products, categories, orders, users } = useStoreData();

  const liveOrderRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const historicalBase = MONTHLY_SALES_SERIES.reduce((sum, m) => sum + m.revenue, 0);
  const totalRevenue = historicalBase + liveOrderRevenue;

  const customerUsers = users.filter((u) => u.role === 'customer');
  const bestSelling = products.filter((p) => p.bestSeller).slice(0, 5);

  const metrics = [
    {
      label: 'Total Revenue',
      value: formatCurrency(totalRevenue),
      sub: '6-month rolling + live orders',
      icon: IndianRupee,
    },
    {
      label: 'Total Orders',
      value: String(orders.length),
      sub: `${orders.filter((o) => o.orderStatus !== 'Delivered').length} active fulfillment`,
      icon: ShoppingCart,
    },
    {
      label: 'Total Products',
      value: String(products.length),
      sub: `${products.filter((p) => p.stock <= 15).length} low stock items`,
      icon: Package,
    },
    {
      label: 'Honey Categories',
      value: String(categories.length),
      sub: `${categories.filter((c) => c.isActive).length} active on storefront`,
      icon: FolderTree,
    },
    {
      label: 'Registered Users',
      value: String(customerUsers.length),
      sub: `${customerUsers.filter((u) => u.status === 'Active').length} active accounts`,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C58917] mb-1">Executive Overview</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
            The Natural Store Operations Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/products"
            className="px-4 py-2 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors whitespace-nowrap"
          >
            Manage Products
          </Link>
          <Link
            to="/admin/orders"
            className="px-4 py-2 rounded-lg text-xs font-medium border border-[#2E5126]/20 bg-white text-[#2E5126] hover:border-[#C58917] transition-colors whitespace-nowrap"
          >
            View All Orders
          </Link>
        </div>
      </div>

      {/* 5 KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="bg-white border border-[#2E5126]/10 rounded-xl p-5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between text-[#53654D] mb-3">
                <span className="text-xs font-medium">{m.label}</span>
                <Icon className="w-4 h-4 text-[#C58917]" />
              </div>
              <p className="font-mono-tabular text-2xl font-semibold text-[#2E5126]">{m.value}</p>
              <p className="text-[11px] text-[#53654D] mt-1">{m.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Sales Overview Chart + Best Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 bg-white border border-[#2E5126]/10 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#2E5126]">
                Sales Overview
              </h2>
              <p className="text-xs text-[#53654D]">Monthly honey storefront revenue (INR)</p>
            </div>
            <span className="text-xs font-mono-tabular text-[#4F773E] font-medium">
              Jul – Dec 2026
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_SALES_SERIES} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="honeyRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E6A817" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#E6A817" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(46, 81, 38,0.08)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#53654D' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#53654D' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `₹${Math.round(val / 1000)}k`}
                />
                <Tooltip
                  formatter={(value) => [formatCurrency(Number(value ?? 0)), 'Revenue']}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid rgba(46, 81, 38,0.12)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#C58917"
                  strokeWidth={2.5}
                  fill="url(#honeyRevenueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-4 bg-white border border-[#2E5126]/10 rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-semibold text-[#2E5126]">
              Best Selling Products
            </h2>
            <Link to="/admin/products" className="text-xs text-[#C58917] hover:underline">
              All
            </Link>
          </div>
          <ul className="divide-y divide-[#2E5126]/8 flex-1">
            {bestSelling.map((prod) => (
              <li key={prod.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#2E5126] truncate">{prod.name}</p>
                  <p className="text-xs text-[#53654D]">
                    {prod.weight} · Stock: <span className="font-mono-tabular">{prod.stock}</span>
                  </p>
                </div>
                <span className="font-mono-tabular text-sm font-semibold text-[#2E5126] shrink-0">
                  {formatCurrency(prod.sellingPrice)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Recent Orders & Recent Registrations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#2E5126]/10 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#2E5126]/10 flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#2E5126]">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-medium text-[#C58917] hover:underline">
              Manage Orders →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F5F0] text-[#53654D] border-b border-[#2E5126]/10">
                <tr>
                  <th className="px-5 py-3 font-medium">Order ID</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium text-right">Amount</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E5126]/8">
                {orders.slice(0, 5).map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F7F9F4]/40">
                    <td className="px-5 py-3 font-mono-tabular font-semibold text-[#2E5126]">
                      {ord.id}
                    </td>
                    <td className="px-5 py-3 text-[#2E5126]">{ord.customerName}</td>
                    <td className="px-5 py-3 text-right font-mono-tabular font-medium">
                      {formatCurrency(ord.totalAmount)}
                    </td>
                    <td className="px-5 py-3 font-medium text-[#4F773E]">{ord.orderStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-[#2E5126]/10 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#2E5126]/10 flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#2E5126]">
              Recent Registrations
            </h2>
            <Link to="/admin/users" className="text-xs font-medium text-[#C58917] hover:underline">
              All Users →
            </Link>
          </div>
          <ul className="divide-y divide-[#2E5126]/8">
            {customerUsers.slice(0, 5).map((u) => (
              <li key={u.id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#2E5126] truncate">{u.fullName}</p>
                  <p className="text-xs text-[#53654D] truncate">{u.email}</p>
                </div>
                <span className="text-xs font-mono-tabular text-[#53654D] shrink-0">
                  {formatDate(u.joinedDate)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
