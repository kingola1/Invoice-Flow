import Layout from "@/components/layout";
import { Card, CardContent, CardHeader } from "@/components/ui-card";
import { useInvoices } from "@/hooks/use-invoices";
import { StatusBadge } from "@/components/status-badge";
import { 
  DollarSign, 
  TrendingUp, 
  Clock, 
  Plus, 
  ArrowRight,
  Loader2
} from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";

export default function Dashboard() {
  const { data: invoices, isLoading } = useInvoices();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const totalRevenue = invoices?.reduce((sum, inv) => 
    inv.status === "paid" ? sum + Number(inv.total) : sum, 0
  ) || 0;

  const pendingAmount = invoices?.reduce((sum, inv) => 
    inv.status === "sent" ? sum + Number(inv.total) : sum, 0
  ) || 0;

  // Mock chart data - in real app would be aggregated from invoices
  const chartData = [
    { name: "Jan", total: 1200 },
    { name: "Feb", total: 2100 },
    { name: "Mar", total: 1800 },
    { name: "Apr", total: 2400 },
    { name: "May", total: 3200 },
    { name: "Jun", total: 2800 },
  ];

  return (
    <Layout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Overview of your business finances</p>
        </div>
        <Link href="/create-invoice">
          <button className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200">
            <Plus className="w-5 h-5" />
            Create Invoice
          </button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-primary" hover>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Total Revenue</p>
              <h3 className="text-2xl font-bold text-slate-900">${totalRevenue.toFixed(2)}</h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-primary">
              <DollarSign className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500" hover>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Pending Invoices</p>
              <h3 className="text-2xl font-bold text-slate-900">${pendingAmount.toFixed(2)}</h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-orange-50 flex items-center justify-center text-orange-500">
              <Clock className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500" hover>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 mb-1">Paid Invoices</p>
              <h3 className="text-2xl font-bold text-slate-900">
                {invoices?.filter(i => i.status === "paid").length || 0}
              </h3>
            </div>
            <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-500">
              <TrendingUp className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <h3 className="font-semibold text-lg">Revenue Trends</h3>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area 
                    type="monotone" 
                    dataKey="total" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorTotal)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Invoices */}
        <div className="lg:col-span-1">
          <Card className="h-full">
            <CardHeader className="flex items-center justify-between">
              <h3 className="font-semibold text-lg">Recent Invoices</h3>
              <Link href="/invoices" className="text-sm text-primary hover:underline">View All</Link>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {invoices?.slice(0, 5).map((invoice) => (
                  <div key={invoice.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">{invoice.customer.name}</p>
                      <p className="text-xs text-slate-500">{format(new Date(invoice.date), 'MMM dd, yyyy')}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">${Number(invoice.total).toFixed(2)}</p>
                      <StatusBadge status={invoice.status} />
                    </div>
                  </div>
                ))}
                {!invoices?.length && (
                  <div className="p-8 text-center text-slate-500">
                    No recent invoices found.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
