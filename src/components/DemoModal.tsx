import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DemoModal: React.FC<DemoModalProps> = ({ isOpen, onClose }) => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    interest: 'auto_analytics',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-lg bg-white rounded-2xl p-6 sm:p-8 shadow-2xl border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-[#191919] transition-colors text-xl font-light"
          aria-label="Close modal"
        >
          ✕
        </button>

        {!submitted ? (
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#191919]/50 font-medium mb-1">
              REQUEST ACCESS
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl text-[#191919] font-normal tracking-tight">
              Book a live demo
            </h3>
            <p className="mt-2 text-sm text-[#191919]/70 leading-relaxed">
              Explore conversational intelligence, live market valuation, and auto analytics comparison tools tailored for your workflow.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#191919]/70 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Alex Mercer"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#F4F3F3] border border-transparent rounded-lg text-sm text-[#191919] focus:bg-white focus:border-gray-300 focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#191919]/70 uppercase tracking-wider mb-1.5">
                  Business Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="alex@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#F4F3F3] border border-transparent rounded-lg text-sm text-[#191919] focus:bg-white focus:border-gray-300 focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#191919]/70 uppercase tracking-wider mb-1.5">
                  Focus Area
                </label>
                <select
                  value={formData.interest}
                  onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#F4F3F3] border border-transparent rounded-lg text-sm text-[#191919] focus:bg-white focus:border-gray-300 focus:outline-none transition-all"
                >
                  <option value="auto_analytics">Automotive Analytics & av.by Price Intelligence</option>
                  <option value="conversational_ai">Conversational AI & Customer Workflows</option>
                  <option value="enterprise">Full Enterprise Suite</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 px-5 bg-[#191919] text-white text-sm font-medium rounded-lg hover:bg-[#191919]/90 transition-colors flex items-center justify-center gap-2 group"
              >
                <span>Confirm Demo Request</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </form>
          </div>
        ) : (
          <div className="py-8 text-center">
            <div className="w-12 h-12 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl">
              ✓
            </div>
            <h4 className="font-serif text-2xl text-[#191919]">Demo Reserved</h4>
            <p className="mt-2 text-sm text-[#191919]/70">
              Our specialist will connect with you within 1 business hour.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
