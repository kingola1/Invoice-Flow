import Layout from "@/components/layout";
import { Card, CardContent } from "@/components/ui-card";
import { useInvoices } from "@/hooks/use-invoices";
import { StatusBadge } from "@/components/status-badge";
import { Plus, Search, Filter, Loader2, FileText } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { useState } from "react";
import { clsx } from "clsx";

export default function Invoices() {
  const { data: invoices, isLoading } = useInvoices();
  const [search, setSearch] = useState("");

  const filteredInvoices = invoices?.filter(inv => 
    inv.customer.name.toLowerCase().includes(search.toLowerCase()) ||
    inv.invoiceNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Invoices</h1>
          <p className="text-slate-500 mt-1">Manage and track your invoices</p>
        </div>
        <Link href="/create-invoice">
          <button className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200">
            <Plus className="w-5 h-5" />
            New Invoice
          </button>
        </Link>
      </div>

      <Card>
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by client or invoice #..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div>

        {isLoading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50/50 text-slate-500 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 font-medium">Invoice #</th>
                  <th className="px-6 py-4 font-medium">Client</th>
                  <th className="px-6 py-4 font-medium">Date Issued</th>
                  <th className="px-6 py-4 font-medium">Due Date</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredInvoices?.map((invoice) => (
                  <tr key={invoice.id} className="group hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      <Link href={`/invoices/${invoice.id}`} className="hover:text-primary transition-colors">
                        {invoice.invoiceNumber}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{invoice.customer.name}</td>
                    <td className="px-6 py-4 text-slate-500">{format(new Date(invoice.date), 'MMM dd, yyyy')}</td>
                    <td className="px-6 py-4 text-slate-500">{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">${Number(invoice.total).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={invoice.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/invoices/${invoice.id}`}>
                        <button className="text-primary hover:text-primary/80 font-medium text-xs border border-primary/20 px-3 py-1.5 rounded-lg hover:bg-primary/5 transition-colors">
                          View
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredInvoices?.length === 0 && (
              <div className="p-12 text-center flex flex-col items-center text-slate-500">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-slate-900 mb-1">No invoices found</h3>
                <p>Create a new invoice to get started.</p>
              </div>
            )}
          </div>
        )}
      </Card>
    </Layout>
  );
}
