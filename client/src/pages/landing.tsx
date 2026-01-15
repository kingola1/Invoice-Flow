import { Link } from "wouter";
import { ArrowRight, Check, FileText } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <span className="font-display font-bold text-2xl text-slate-900">Invoicely</span>
          </div>
          <div className="flex gap-4">
            <a href="/api/login" className="px-6 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900">Login</a>
            <a href="/api/login" className="px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-xl shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all">Get Started</a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 lg:pt-32 lg:pb-24">
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
            <h1 className="text-4xl tracking-tight font-extrabold text-slate-900 sm:text-5xl md:text-6xl font-display">
              <span className="block xl:inline">Beautiful invoices</span>
              <span className="block text-primary">in seconds.</span>
            </h1>
            <p className="mt-3 text-base text-slate-500 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
              Create professional invoices, manage clients, and track payments with our AI-powered invoice generator. Built for freelancers and small businesses.
            </p>
            <div className="mt-8 sm:max-w-lg sm:mx-auto sm:text-center lg:text-left lg:mx-0">
              <a href="/api/login" className="inline-flex items-center gap-2 px-8 py-4 text-base font-bold text-white bg-primary rounded-2xl shadow-xl shadow-primary/30 hover:scale-105 hover:shadow-2xl hover:shadow-primary/40 transition-all duration-300">
                Start Creating Free
                <ArrowRight className="w-5 h-5" />
              </a>
            </div>
          </div>
          <div className="mt-12 relative sm:max-w-lg sm:mx-auto lg:mt-0 lg:max-w-none lg:mx-0 lg:col-span-6 lg:flex lg:items-center">
            <div className="relative mx-auto w-full rounded-3xl shadow-2xl lg:max-w-md overflow-hidden transform rotate-2 hover:rotate-0 transition-transform duration-500">
              <img 
                src="https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800"
                alt="Dashboard Preview"
                className="w-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center">
            <h2 className="text-base text-primary font-semibold tracking-wide uppercase">Features</h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-slate-900 sm:text-4xl font-display">
              Everything you need to get paid
            </p>
          </div>

          <div className="mt-16">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: "AI Assistant", desc: "Type natural language to generate invoices instantly." },
                { title: "Client Management", desc: "Store customer details for quick invoicing." },
                { title: "Multiple Currencies", desc: "Support for USD, EUR, GBP and more." },
              ].map((feature, i) => (
                <div key={i} className="pt-6">
                  <div className="flow-root bg-white rounded-2xl px-6 pb-8 shadow-lg h-full border border-gray-100">
                    <div className="-mt-6">
                      <div className="inline-flex items-center justify-center p-3 bg-primary rounded-xl shadow-lg shadow-primary/30">
                        <Check className="h-6 w-6 text-white" aria-hidden="true" />
                      </div>
                      <h3 className="mt-8 text-lg font-medium text-slate-900 tracking-tight">{feature.title}</h3>
                      <p className="mt-5 text-base text-slate-500">{feature.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
