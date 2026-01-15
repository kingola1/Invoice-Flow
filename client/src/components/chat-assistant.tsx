import { useState } from "react";
import { useAIParseInvoice } from "@/hooks/use-ai";
import { Send, Sparkles, Loader2, X } from "lucide-react";
import { clsx } from "clsx";
import { motion, AnimatePresence } from "framer-motion";

interface ChatAssistantProps {
  onParsed: (data: any) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function ChatAssistant({ onParsed, isOpen, onClose }: ChatAssistantProps) {
  const [prompt, setPrompt] = useState("");
  const { mutate: parse, isPending } = useAIParseInvoice();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    
    parse(prompt, {
      onSuccess: (data) => {
        onParsed(data);
        setPrompt("");
        // Optional: Keep open or close?
      }
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-6 right-6 z-50 w-full max-w-sm"
        >
          <div className="bg-white rounded-2xl shadow-2xl border border-primary/20 overflow-hidden">
            <div className="bg-gradient-to-r from-primary to-primary/80 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <Sparkles className="w-5 h-5" />
                <h3 className="font-semibold">AI Assistant</h3>
              </div>
              <button 
                onClick={onClose}
                className="text-white/80 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-4 bg-slate-50 min-h-[120px] max-h-[300px] overflow-y-auto text-sm text-slate-600">
              <p className="mb-2">Try saying:</p>
              <button 
                type="button"
                onClick={() => setPrompt("Create an invoice for John Doe for Web Design $500")}
                className="w-full text-left p-2 bg-white border border-gray-200 rounded-lg hover:border-primary/30 transition-colors mb-2 text-xs"
              >
                "Create an invoice for John Doe for Web Design $500"
              </button>
              <button 
                type="button"
                onClick={() => setPrompt("Bill Acme Corp for 5 hours of consulting at $100/hr")}
                className="w-full text-left p-2 bg-white border border-gray-200 rounded-lg hover:border-primary/30 transition-colors text-xs"
              >
                "Bill Acme Corp for 5 hours of consulting at $100/hr"
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-gray-100 flex gap-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Type your request..."
                className="flex-1 px-3 py-2 bg-gray-50 border-0 rounded-lg focus:ring-2 focus:ring-primary/20 text-sm"
                disabled={isPending}
              />
              <button
                type="submit"
                disabled={isPending || !prompt.trim()}
                className={clsx(
                  "p-2 rounded-lg bg-primary text-white shadow-md hover:bg-primary/90 transition-all",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                {isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
