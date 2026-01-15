import Layout from "@/components/layout";
import { Card } from "@/components/ui-card";
import { useCustomers, useCreateCustomer } from "@/hooks/use-customers";
import { Plus, Search, Loader2, User, Phone, Mail, MapPin } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Customers() {
  const { data: customers, isLoading } = useCustomers();
  const { mutate: createCustomer, isPending } = useCreateCustomer();
  const [isOpen, setIsOpen] = useState(false);

  // Form
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCustomer({ name, email, phone, address }, {
      onSuccess: () => {
        setIsOpen(false);
        setName("");
        setEmail("");
        setPhone("");
        setAddress("");
      }
    });
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Customers</h1>
          <p className="text-slate-500 mt-1">Manage your client relationships</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200">
              <Plus className="w-5 h-5" />
              Add Customer
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-2xl">
            <DialogHeader>
              <DialogTitle>Add New Customer</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Full Name</label>
                <input required value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="John Doe" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="john@example.com" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Phone</label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="+1 (555) 000-0000" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Address</label>
                <textarea value={address} onChange={e => setAddress(e.target.value)} className="w-full px-3 py-2 border rounded-lg" placeholder="123 Main St, City, Country" />
              </div>
              <button 
                type="submit" 
                disabled={isPending}
                className="w-full py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {isPending ? "Creating..." : "Create Customer"}
              </button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading && <Loader2 className="animate-spin text-primary" />}
        {customers?.map(customer => (
          <Card key={customer.id} hover>
            <div className="p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-lg">
                  {customer.name[0]}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{customer.name}</h3>
                  <p className="text-xs text-slate-500">Added recently</p>
                </div>
              </div>
              <div className="space-y-3 text-sm text-slate-600">
                {customer.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span>{customer.email}</span>
                  </div>
                )}
                {customer.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <span>{customer.phone}</span>
                  </div>
                )}
                {customer.address && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                    <span>{customer.address}</span>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </Layout>
  );
}
