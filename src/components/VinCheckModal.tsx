import { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, Gauge, History, Car } from 'lucide-react';
import { checkVin } from '../lib/autora/serverCalls';
import { isFirebaseConfigured } from '../lib/autora/firebase';

interface VinCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialVin?: string;
}

export const VinCheckModal = ({
  isOpen,
  onClose,
  initialVin = 'X7LLG1234PA987654',
}: VinCheckModalProps) => {
  const [vinInput, setVinInput] = useState(initialVin);
  const [isSearching, setIsSearching] = useState(false);
  const [reportReady, setReportReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  // Body scroll lock & Escape key listener
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vinInput || vinInput.length !== 17) return;
    setIsSearching(true);
    setReportReady(false);
    setUnavailable(false);
    try {
      if (!isFirebaseConfigured()) {
        setUnavailable(true);
        return;
      }
      const result = await checkVin(vinInput);
      setUnavailable(!result.ok);
      setReportReady(false);
    } catch {
      setUnavailable(true);
    } finally {
      setIsSearching(false);
    }
  };

  const sampleVins = [
    { label: 'Geely Monjaro (2023)', vin: 'X7LLG1234PA987654' },
    { label: 'BMW 520d G30 (2020)', vin: 'WBA5A51000G123456' },
    { label: 'VW Tiguan (2021)', vin: 'WVWZZZ5NZMW123456' },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div 
        className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-[#191919] text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-md">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-white/50 font-medium">
                ПРОВЕРКА ИСТОРИИ AV.BY & ГАИ
              </div>
              <h2 className="font-serif text-xl sm:text-2xl text-white font-normal">
                Проверка автомобиля по VIN номеру
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors text-sm"
            aria-label="Закрыть"
          >
            ✕
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-6 bg-[#F4F3F3] border-b border-gray-200/80">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                value={vinInput}
                onChange={(e) => setVinInput(e.target.value.toUpperCase())}
                placeholder="Введите 17-значный VIN номер..."
                maxLength={17}
                className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl text-sm font-mono tracking-wider font-bold text-[#191919] focus:outline-none focus:ring-2 focus:ring-black uppercase"
              />
              <span className="absolute right-3 top-3 text-xs text-gray-400 font-sans">
                {vinInput.length}/17
              </span>
            </div>

            <button
              type="submit"
              disabled={isSearching}
              className="px-6 py-3 bg-[#191919] text-white text-sm font-semibold rounded-xl hover:bg-black transition-colors flex items-center justify-center gap-2 whitespace-nowrap shadow-sm disabled:opacity-50"
            >
              {isSearching ? (
                <span>Поиск по базам...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Проверить авто</span>
                </>
              )}
            </button>
          </form>

          {/* Preset Buttons */}
          <div className="mt-3 flex items-center gap-2 text-xs flex-wrap">
            <span className="text-gray-500">Примеры для теста:</span>
            {sampleVins.map((s, idx) => (
              <button
                key={idx}
                onClick={() => setVinInput(s.vin)}
                className="px-2.5 py-1 bg-white border border-gray-200 rounded-md hover:bg-gray-100 text-gray-700 font-medium transition-colors"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Report Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-[#191919]">
          {unavailable && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-sm text-amber-950">
              Официальная проверка VIN пока недоступна. Мы не показываем фейковые «0 ДТП» и «проверено ГАИ».
            </div>
          )}
          {reportReady && (
            <div className="space-y-6 animate-fadeIn">
              {/* Vehicle Title Strip */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-emerald-50 border border-emerald-200 rounded-2xl gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-emerald-950">
                      Юридически чист • Без ограничений и залогов
                    </h3>
                    <div className="text-xs text-emerald-800">
                      VIN: <span className="font-mono font-semibold">{vinInput}</span> • Отчет сформирован по базам РБ и РФ
                    </div>
                  </div>
                </div>

                <div className="text-xs font-semibold px-3 py-1 bg-white text-emerald-800 border border-emerald-200 rounded-lg self-start sm:self-auto">
                  Рейтинг безопасности: 9.8 / 10
                </div>
              </div>

              {/* Status Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 bg-[#F4F3F3] rounded-xl border border-gray-200/70">
                  <div className="text-[10px] text-gray-500 uppercase font-semibold">Розыск (ГАИ РБ)</div>
                  <div className="font-bold text-sm text-emerald-600 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Не числится
                  </div>
                </div>

                <div className="p-4 bg-[#F4F3F3] rounded-xl border border-gray-200/70">
                  <div className="text-[10px] text-gray-500 uppercase font-semibold">Залоги в банках</div>
                  <div className="font-bold text-sm text-emerald-600 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Без обременений
                  </div>
                </div>

                <div className="p-4 bg-[#F4F3F3] rounded-xl border border-gray-200/70">
                  <div className="text-[10px] text-gray-500 uppercase font-semibold">История ДТП</div>
                  <div className="font-bold text-sm text-emerald-600 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Не зафиксировано
                  </div>
                </div>

                <div className="p-4 bg-[#F4F3F3] rounded-xl border border-gray-200/70">
                  <div className="text-[10px] text-gray-500 uppercase font-semibold">Владельцев в РБ</div>
                  <div className="font-bold text-sm text-[#191919] mt-1 flex items-center gap-1">
                    <Car className="w-4 h-4 text-gray-600" /> 1 владелец
                  </div>
                </div>
              </div>

              {/* Mileage History Chart & Records */}
              <div className="p-5 bg-white border border-gray-200 rounded-2xl shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-[#191919]" />
                    <span className="font-semibold text-sm text-[#191919]">
                      История и динамика пробега (Белтехосмотр + Дилер)
                    </span>
                  </div>
                  <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                    Пробег подтвержден
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-2.5 bg-[#F4F3F3] rounded-lg">
                    <span className="font-medium text-gray-700">14.04.2025 • Официальное ТО дилера (Минск)</span>
                    <span className="font-bold font-mono text-[#191919]">28 140 км</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-[#F4F3F3] rounded-lg">
                    <span className="font-medium text-gray-700">20.03.2024 • Прохождение ТО (Белтехосмотр)</span>
                    <span className="font-bold font-mono text-[#191919]">14 890 км</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-[#F4F3F3] rounded-lg">
                    <span className="font-medium text-gray-700">10.05.2023 • Покупка новым в автосалоне</span>
                    <span className="font-bold font-mono text-[#191919]">15 км</span>
                  </div>
                </div>
              </div>

              {/* Full Registration Timeline */}
              <div className="p-5 bg-white border border-gray-200 rounded-2xl shadow-sm space-y-3">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                  <History className="w-4 h-4 text-[#191919]" />
                  <span className="font-semibold text-sm text-[#191919]">
                    Хронология регистрационных действий
                  </span>
                </div>

                <div className="space-y-3 text-xs pl-2 border-l-2 border-gray-200">
                  <div className="relative pl-4">
                    <span className="absolute -left-[9px] top-1 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-white" />
                    <div className="font-bold text-[#191919]">Постановка на постоянный учет (Минск)</div>
                    <div className="text-gray-500 text-[11px]">Физ. лицо • Май 2023 — Настоящее время</div>
                  </div>
                  <div className="relative pl-4">
                    <span className="absolute -left-[9px] top-1 w-2.5 h-2.5 rounded-full bg-gray-300 ring-4 ring-white" />
                    <div className="font-bold text-gray-700">Таможенное оформление и выдача ЭПТС</div>
                    <div className="text-gray-500 text-[11px]">Утильсбор уплачен в полном объеме</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-100 bg-[#F4F3F3] flex items-center justify-between">
          <span className="text-xs text-gray-500">
            Данные получены из официальных реестров Республики Беларусь
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#191919] text-white text-xs font-semibold rounded-lg hover:bg-black transition-colors"
          >
            Закрыть отчет
          </button>
        </div>
      </div>
    </div>
  );
};
