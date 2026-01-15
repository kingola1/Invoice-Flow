import Layout from "@/components/layout";
import { Card, CardContent, CardHeader } from "@/components/ui-card";
import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import { Loader2, Save } from "lucide-react";
import { useState, useEffect } from "react";

export default function Settings() {
  const { data: settings, isLoading } = useSettings();
  const { mutate: updateSettings, isPending } = useUpdateSettings();
  
  const [defaultCurrency, setDefaultCurrency] = useState("USD");
  const [defaultVatRate, setDefaultVatRate] = useState("0");

  useEffect(() => {
    if (settings) {
      setDefaultCurrency(settings.defaultCurrency || "USD");
      setDefaultVatRate(settings.defaultVatRate || "0");
    }
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ defaultCurrency, defaultVatRate });
  };

  if (isLoading) return <Layout><Loader2 className="animate-spin" /></Layout>;

  return (
    <Layout>
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500 mt-1">Configure your invoice preferences</p>
      </div>

      <div className="max-w-2xl mt-6">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">General Preferences</h2>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Default Currency</label>
                <select 
                  value={defaultCurrency}
                  onChange={(e) => setDefaultCurrency(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
                <p className="text-xs text-slate-500 mt-1">This currency will be selected by default for new invoices.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Default Tax/VAT Rate (%)</label>
                <input 
                  type="number" 
                  value={defaultVatRate}
                  onChange={(e) => setDefaultVatRate(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <button 
                  type="submit" 
                  disabled={isPending}
                  className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                  Save Changes
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
