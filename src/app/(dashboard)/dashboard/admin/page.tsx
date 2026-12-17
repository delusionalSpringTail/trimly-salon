import Link from "next/link";
import {
  DollarSign,
  CalendarRange,
  Users,
  Scissors,
  Plus,
} from "lucide-react";

// Sample placeholder data — replace with MongoDB queries
const stats = [
  { label: "Total Revenue", value: "$12,480", note: "This month", icon: DollarSign, tone: "bg-emerald-100/70 text-emerald-700" },
  { label: "Appointments", value: "184", note: "24 scheduled today", icon: CalendarRange, tone: "bg-fuchsia-100/70 text-fuchsia-700" },
  { label: "Active Users", value: "642", note: "Customers & staff", icon: Users, tone: "bg-purple-100/70 text-purple-700" },
  { label: "Live Services", value: "28", note: "Across 6 categories", icon: Scissors, tone: "bg-neutral-100 text-neutral-800" },
];

const recentTransactions = [
  { id: "TX-1042", customer: "Sarah Jenkins", service: "Balayage & Blowout", amount: "$160", status: "Paid" },
  { id: "TX-1041", customer: "Daniel Kim", service: "Classic Skin Fade", amount: "$35", status: "Paid" },
  { id: "TX-1040", customer: "Ayesha Malik", service: "Gel Manicure", amount: "$50", status: "Pending" },
];

export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-2xs sm:flex-row sm:items-center sm:p-7">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-950">
            Admin Overview
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Monitor services, appointments, users, and payments in one place.
          </p>
        </div>
        <Link
          href="/dashboard/admin/services/manage"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          <Plus className="h-4 w-4" />
          <span>Add service</span>
        </Link>
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-neutral-500">
                  {stat.label}
                </span>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.tone}`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-neutral-950">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-neutral-500">{stat.note}</p>
            </div>
          );
        })}
      </section>

      {/* Recent Transactions Table */}
      <section className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
          <h3 className="text-base font-semibold text-neutral-950">
            Recent Transactions
          </h3>
          <Link
            href="/dashboard/admin/transactions"
            className="text-xs font-semibold text-neutral-600 underline-offset-4 hover:text-neutral-950 hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-neutral-50/80 text-xs font-medium text-neutral-500">
              <tr>
                <th className="px-6 py-3">Transaction</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Service</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {recentTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-neutral-50/50">
                  <td className="px-6 py-3.5 font-medium text-neutral-950">
                    {tx.id}
                  </td>
                  <td className="px-6 py-3.5 text-neutral-700">{tx.customer}</td>
                  <td className="px-6 py-3.5 text-neutral-600">{tx.service}</td>
                  <td className="px-6 py-3.5 font-semibold text-neutral-950">
                    {tx.amount}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        tx.status === "Paid"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
