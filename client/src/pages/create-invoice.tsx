import Layout from "@/components/layout";
import { Card, CardContent } from "@/components/ui-card";
import { useCreateInvoice } from "@/hooks/use-invoices";
import { useCustomers } from "@/hooks/use-customers";
import { useBanks } from "@/hooks/use-banks";
import { ChatAssistant } from "@/components/chat-assistant";
import { 
  Plus, 
  Trash2, 
  Save, 
  Loader2, 
  Sparkles, 
  ChevronLeft 
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { clsx } from "clsx";

export default function CreateInvoice() {
  const [location, setLocation] = useLocation();
  const { mutate: createInvoice, isPending } = useCreateInvoice();
  const { data: customers } = useCustomers();
  const { data: banks } = useBanks();
  
  const query = new URLSearchParams(window.location.search);
  const [showAI, setShowAI] = useState(query.get("ai") === "true");

  // Form State
  const [customerId, setCustomerId] = useState<number | "">("");
  const [bankId, setBankId] = useState<number | "">("");
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${Date.now().toString().slice(-6)}`);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);
  const [currency, setCurrency] = useState("USD");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([{ description: "", quantity: 1, price: 0 }]);

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const taxRate = 0; // Keeping simple for now
  const taxTotal = subtotal * (taxRate / 100);
  const total = subtotal + taxTotal;

  const handleAddItem = () => {
    setItems([...items, { description: "", quantity: 1, price: 0 }]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !bankId) return;

    createInvoice({
      customerId: Number(customerId),
      bankId: Number(bankId),
      invoiceNumber,
      date: new Date(date).toISOString(),
      dueDate: new Date(dueDate).toISOString(),
      currency,
      subtotal: subtotal.toString(),
      taxTotal: taxTotal.toString(),
      total: total.toString(),
      status: "draft",
      notes,
      items: items.map(i => ({
        description: i.description,
        quantity: i.quantity.toString(),
        price: i.price.toString()
      }))
    }, {
      onSuccess: () => setLocation("/invoices")
    });
  };

  const handleAIParsed = (data: any) => {
    if (data.customerName) {
      // Fuzzy find customer
      const found = customers?.find(c => c.name.toLowerCase().includes(data.customerName.toLowerCase()));
      if (found) setCustomerId(found.id);
    }
    
    if (data.items && Array.isArray(data.items)) {
      setItems(data.items);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/invoices" className="p-2 hover:bg-white rounded-lg transition-colors text-slate-500">
              <ChevronLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-display font-bold text-slate-900">New Invoice</h1>
              <p className="text-slate-500 text-sm">Create a new invoice for your customer</p>
            </div>
          </div>
          <button 
            onClick={() => setShowAI(true)}
            className="flex items-center gap-2 text-primary hover:bg-primary/5 px-4 py-2 rounded-lg transition-colors font-medium text-sm"
          >
            <Sparkles className="w-4 h-4" />
            Ask AI Assistant
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardContent className="space-y-6 pt-6">
              {/* Header Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Customer</label>
                  <select 
                    required
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value ? Number(e.target.value) : "")}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  >
                    <option value="">Select Customer</option>
                    {customers?.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Bank Details</label>
                  <select 
                    required
                    value={bankId}
                    onChange={(e) => setBankId(e.target.value ? Number(e.target.value) : "")}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  >
                    <option value="">Select Bank Account</option>
                    {banks?.map(b => (
                      <option key={b.id} value={b.id}>{b.bankName} - {b.accountNumber}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Invoice Number</label>
                  <input 
                    type="text"
                    required
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Issue Date</label>
                  <input 
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Due Date</label>
                  <input 
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="mt-8">
                <h3 className="font-semibold text-lg mb-4">Items</h3>
                <div className="space-y-3">
                  {items.map((item, index) => (
                    <div key={index} className="flex gap-4 items-start animate-in fade-in slide-in-from-top-2">
                      <div className="flex-1">
                        <input 
                          type="text"
                          placeholder="Description"
                          required
                          value={item.description}
                          onChange={(e) => handleItemChange(index, "description", e.target.value)}
                          className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        />
                      </div>
                      <div className="w-24">
                        <input 
                          type="number"
                          placeholder="Qty"
                          min="1"
                          required
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, "quantity", Number(e.target.value))}
                          className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        />
                      </div>
                      <div className="w-32">
                        <input 
                          type="number"
                          placeholder="Price"
                          min="0"
                          step="0.01"
                          required
                          value={item.price}
                          onChange={(e) => handleItemChange(index, "price", Number(e.target.value))}
                          className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                        />
                      </div>
                      <button 
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        className="p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                </div>
                
                <button 
                  type="button"
                  onClick={handleAddItem}
                  className="mt-4 flex items-center gap-2 text-primary font-medium hover:bg-primary/5 px-4 py-2 rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Item
                </button>
              </div>

              {/* Totals */}
              <div className="border-t border-gray-100 pt-6 flex justify-end">
                <div className="w-64 space-y-3">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Tax (0%)</span>
                    <span>${taxTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg text-slate-900 pt-3 border-t border-gray-100">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                <textarea 
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Payment terms, thank you notes, etc."
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none"
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-4 pt-4">
                <Link href="/invoices">
                  <button type="button" className="px-6 py-2.5 border border-gray-200 rounded-xl text-slate-600 hover:bg-gray-50 font-medium transition-colors">
                    Cancel
                  </button>
                </Link>
                <button 
                  type="submit" 
                  disabled={isPending}
                  className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl font-medium shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all disabled:opacity-50"
                >
                  {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                  Save Invoice
                </button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>

      <ChatAssistant 
        isOpen={showAI} 
        onClose={() => setShowAI(false)} 
        onParsed={handleAIParsed}
      />
    </Layout>
  );
}
