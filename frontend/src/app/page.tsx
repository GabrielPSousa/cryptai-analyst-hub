"use client";

import { useState, useEffect } from "react";
import BtcChart from "./components/BtcChart";

interface MarketAnalysis {
  id: string;
  asset: string;
  status: "PENDING" | "COMPLETED";
  marketTrend?: string;
  marketSentiment?: string;
  recommendedStrategies?: string;
  createdAt?: string;
}

function StrategyRenderer({ text }: { text: string }) {
  if (!text) return <p className="text-slate-500 italic text-xs">Nenhuma estratégia retornada.</p>;

  // Split lines and filter out empty ones
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {lines.map((line, idx) => {
        // Clean markdown bullets and bold symbols
        const cleanLine = line.replace(/^[-*+•]\s*/, '').replace(/\*\*/g, '');
        
        let bgClass = "bg-slate-50 border-slate-200/60 text-slate-700";
        let icon = "🎯";
        let title = "Recomendação";
        
        const lowerLine = line.toLowerCase();
        
        if (lowerLine.includes("stop loss") || lowerLine.includes("stop-loss") || lowerLine.includes("stop loss:")) {
          bgClass = "bg-red-50/60 border-red-100 text-red-800";
          icon = "🛡️";
          title = "Stop Loss de Segurança";
        } else if (lowerLine.includes("take profit") || lowerLine.includes("alvo") || lowerLine.includes("target")) {
          bgClass = "bg-emerald-50/60 border-emerald-100 text-emerald-800";
          icon = "📈";
          title = "Alvo (Take Profit)";
        } else if (lowerLine.includes("entrada") || lowerLine.includes("entry") || lowerLine.includes("comprar") || lowerLine.includes("vender")) {
          bgClass = "bg-blue-50/60 border-blue-100 text-blue-800";
          icon = "🔑";
          title = "Ponto de Entrada";
        } else if (lowerLine.startsWith("estratégia") || lowerLine.includes("scalping") || lowerLine.includes("swing") || lowerLine.includes("hodl")) {
          bgClass = "bg-slate-900 border-transparent text-slate-50 font-semibold md:col-span-2";
          icon = "💡";
          title = "Estratégia Recomendada";
        }

        const isHeader = lowerLine.startsWith("estratégia") || lowerLine.includes("scalping") || lowerLine.includes("swing") || lowerLine.includes("hodl");

        return (
          <div 
            key={idx} 
            className={`border p-4 rounded-xl flex gap-3 text-xs transition-all duration-150 hover:shadow-sm ${bgClass}`}
          >
            <span className="text-lg select-none shrink-0">{icon}</span>
            <div className="flex-1">
              <span className={`text-[9px] uppercase tracking-wider block mb-1 font-bold ${isHeader ? 'text-slate-300' : 'text-slate-400'}`}>
                {title}
              </span>
              <p className={`leading-relaxed ${isHeader ? 'font-bold text-sm' : 'font-medium text-slate-700'}`}>
                {cleanLine}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Home() {
  const [analyses, setAnalyses] = useState<MarketAnalysis[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchAnalyses = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/trades");
      if (res.ok) {
        const data = await res.json();
        setAnalyses(data);
      }
    } catch (err) {
      console.error("Erro ao buscar análises:", err);
    }
  };

  useEffect(() => {
    const load = async () => {
      await fetchAnalyses();
    };
    load();
    const interval = setInterval(fetchAnalyses, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("http://localhost:3000/api/trades", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          asset: "BTC",
        }),
      });

      if (res.ok) {
        const result = await res.json();
        if (result && result.id) {
          setExpandedId(result.id);
        }
        fetchAnalyses();
      } else {
        setError("Erro ao enviar intenção de análise.");
      }
    } catch {
      setError("Erro de conexão com o servidor backend.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-slate-200 selection:text-slate-900 overflow-x-hidden antialiased">
      <div className="max-w-6xl mx-auto px-6 py-16">
        {/* Top Navbar Style Header */}
        <header className="border-b border-slate-200 pb-8 mb-12 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              AI Market Analyst
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Crypto Analyst Engine
            </h1>
          </div>
          <p className="text-slate-500 text-sm max-w-sm md:text-right">
            Relatórios e recomendações de estratégias de trading com inteligência artificial.
          </p>
        </header>

        <BtcChart />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Form Section */}
          <section className="lg:col-span-4 bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
              Nova Consulta
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">Ativo Alvo</label>
                <div className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-lg px-4 py-3 font-semibold flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    <span>Bitcoin (BTC)</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">Fixo</span>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-slate-900 hover:bg-slate-800 active:scale-[0.99] disabled:opacity-50 text-white text-sm font-semibold py-3 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
              >
                {submitting ? "Processando..." : "Solicitar Análise"}
              </button>
            </form>
          </section>

          {/* List Section */}
          <section className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                Análises Realizadas
              </h2>
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 animate-ping"></span>
                Autorefresh ativo
              </div>
            </div>

            {analyses.length === 0 ? (
              <div className="bg-white border border-slate-200/60 rounded-xl p-12 text-center text-slate-400 shadow-sm">
                <p className="text-sm font-medium">Nenhuma consulta encontrada no histórico.</p>
                <p className="text-xs text-slate-400 mt-1">Envie uma solicitação ao lado.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[700px] overflow-y-auto pr-1">
                {analyses.map((analysis, index) => {
                  const isExpanded = expandedId === analysis.id || (expandedId === null && index === 0);

                  return (
                    <div
                      key={analysis.id}
                      onClick={() => setExpandedId(isExpanded ? "" : analysis.id)}
                      className={`bg-white border rounded-xl p-5 transition-all duration-150 border-slate-200 shadow-sm hover:border-slate-300 cursor-pointer ${
                        isExpanded ? "ring-1 ring-slate-400/30 border-slate-300" : ""
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="px-2.5 py-0.5 rounded text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200">
                            {analysis.asset}
                          </span>
                          <span className="text-sm font-bold text-slate-800">
                            Market Report
                          </span>
                          {analysis.createdAt && (
                            <span className="text-[10px] text-slate-400">
                              {new Date(analysis.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 ml-auto md:ml-0">
                          {analysis.status === "PENDING" ? (
                            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                              <svg className="animate-spin h-3.5 w-3.5 text-slate-500" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                              </svg>
                              <span>Analisando...</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              {!isExpanded && (
                                <>
                                  {analysis.marketTrend && (
                                    <span className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded font-medium">
                                      {analysis.marketTrend}
                                    </span>
                                  )}
                                  {analysis.marketSentiment && (
                                    <span className="text-[10px] bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded font-medium">
                                      {analysis.marketSentiment}
                                    </span>
                                  )}
                                </>
                              )}
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                CONCLUÍDO
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Expanded Section */}
                      {isExpanded && analysis.status === "COMPLETED" && (
                        <div className="mt-5 pt-5 border-t border-slate-100 text-sm space-y-5">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Tendência Técnica</span>
                              <p className="text-slate-800 font-bold text-sm">{analysis.marketTrend || "-"}</p>
                            </div>
                            <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Sentimento de Mercado</span>
                              <p className="text-slate-800 font-bold text-sm">{analysis.marketSentiment || "-"}</p>
                            </div>
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">Estratégias Recomendadas</span>
                            <StrategyRenderer text={analysis.recommendedStrategies || ""} />
                          </div>
                          <div className="text-[9px] font-mono text-slate-400 flex justify-between select-all border-t border-slate-100 pt-3">
                            <span>Consulta: {analysis.id}</span>
                            {analysis.createdAt && <span>Data: {new Date(analysis.createdAt).toLocaleString()}</span>}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
