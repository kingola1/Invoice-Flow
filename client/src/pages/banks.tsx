import Layout from "@/components/layout";
import { Card } from "@/components/ui-card";
import { useBanks, useCreateBank, useDeleteBank } from "@/hooks/use-banks";
import { Plus, Loader2, Landmark, Trash2, CreditCard } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Banks() {
  const { data: banks, isLoading } = useBanks();
  const { mutate: createBank, isPending } = useCreateBank();
  const { mutate: deleteBank } = useDeleteBank();
  const [isOpen, setIsOpen] = useState(false);

  // Form
  const [bankName, setBankName] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [currency, setCurrency] = useState("USD");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createBank({ bankName, accountName, accountNumber, currency }, {
      onSuccess: () => {
        setIsOpen(false);
        setBankName("");
        setAccountName("");
        setAccountNumber("");
      }
    });
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Bank Accounts</h1>
          <p className="text-slate-500 mt-1">Manage payment methods for your invoices</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200">
              <Plus className="w-5 h-5" />
              Add Bank
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-2xl">
            <DialogHeader>
              <DialogTitle>Add Bank Account</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Bank Name</label>
                <input required value={bankName} onChange={e => setBankName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="Chase Bank" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Account Name</label>
                <input required value={accountName} onChange={e => setAccountName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="Business LLC" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Account Number / IBAN</label>
                <input required value={accountNumber} onChange={e => setAccountNumber(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="1234567890" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Currency</label>
                <select value={currency} onChange={e => setCurrency(e.target.value)} className="w-full px-3 py-2 border rounded-lg">
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
              <button 
                type="submit" 
                disabled={isPending}
                className="w-full py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {isPending ? "Adding..." : "Add Account"}
              </button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading && <Loader2 className="animate-spin text-primary" />}
        {banks?.map(bank => (
          <Card key={bank.id} className="relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => deleteBank(bank.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white">
              <div className="flex items-center justify-between mb-8">
                <Landmark className="w-8 h-8 opacity-80" />
                <span className="text-xs font-mono opacity-60 uppercase">{bank.currency}</span>
              </div>
              <div className="space-y-1 mb-4">
                <p className="text-xs opacity-60 uppercase tracking-wider">Account Number</p>
                <p className="font-mono text-lg tracking-widest">**** {bank.accountNumber.slice(-4)}</p>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs opacity-60 uppercase tracking-wider">Account Holder</p>
                  <p className="font-medium">{bank.accountName}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{bank.bankName}</p>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
