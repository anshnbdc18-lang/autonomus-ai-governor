
import React, { useState, useCallback, useMemo } from 'react';
import { 
  ScenarioType, SimulationParams, GovernanceResult, VerdictStatus 
} from './types';
import { runSimulation } from './services/engine';
import { RULES } from './constants';
import MetricCard from './components/MetricCard';

const App: React.FC = () => {
  const [params, setParams] = useState<SimulationParams>({
    scenario: ScenarioType.SOLAR,
    occupancy: 60,
    energy: 50,
    water: 40
  });

  const [result, setResult] = useState<GovernanceResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRun = useCallback(() => {
    setLoading(true);
    // Simulate thinking delay for effect
    setTimeout(() => {
      const simulationResult = runSimulation(params);
      setResult(simulationResult);
      setLoading(false);
    }, 800);
  }, [params]);

  const verdictColor = useMemo(() => {
    if (!result) return 'text-slate-400';
    switch (result.verdict) {
      case VerdictStatus.APPROVED: return 'text-emerald-400';
      case VerdictStatus.MODIFIED: return 'text-amber-400';
      case VerdictStatus.REJECTED: return 'text-rose-500';
    }
  }, [result]);

  const verdictBg = useMemo(() => {
    if (!result) return 'bg-slate-800';
    switch (result.verdict) {
      case VerdictStatus.APPROVED: return 'bg-emerald-500/20 border-emerald-500/40';
      case VerdictStatus.MODIFIED: return 'bg-amber-500/20 border-amber-500/40';
      case VerdictStatus.REJECTED: return 'bg-rose-500/20 border-rose-500/40';
    }
  }, [result]);

  return (
    <div className="min-h-screen bg-slate-950 bg-grid relative overflow-hidden flex flex-col items-center py-12 px-4 md:px-8">
      {/* Background decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-cyan-500/10 blur-[120px] rounded-full -z-10"></div>
      
      {/* Header */}
      <header className="w-full max-w-6xl mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="px-2 py-0.5 bg-cyan-500 text-slate-950 text-[10px] font-bold rounded uppercase tracking-widest">Autonomous v2.4</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full status-pulse"></span>
              <span className="text-xs text-emerald-500 font-bold uppercase tracking-tight">System Online</span>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-2">
            Autonomous <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500">AI Governor</span>
          </h1>
          <p className="text-slate-400 max-w-xl text-sm leading-relaxed">
            Pre-emptive decision intelligence for campus digital twins. Run multi-variable simulations 
            against institutional governance rules to determine optimal infrastructure pathways.
          </p>
        </div>
        
        <div className="flex flex-col items-end">
          <div className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">Baseline Integrity</div>
          <div className="flex gap-2">
            {['ENRG', 'WTR', 'OCCP'].map(m => (
              <div key={m} className="px-3 py-1 bg-slate-900 border border-slate-800 rounded text-[10px] text-slate-400 font-bold mono">
                {m}: 100%
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Input Controls */}
        <section className="lg:col-span-4 space-y-6">
          <div className="glass-card p-6 rounded-2xl">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              Scenario Configuration
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Project Type</label>
                <select 
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2.5 px-3 text-sm text-white outline-none focus:border-cyan-500 transition-colors"
                  value={params.scenario}
                  onChange={(e) => setParams({...params, scenario: e.target.value as ScenarioType})}
                >
                  {Object.values(ScenarioType).map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {[
                { label: 'Expected Occupancy', key: 'occupancy', min: 0, max: 100, unit: '%' },
                { label: 'Energy Demand', key: 'energy', min: 0, max: 100, unit: 'MW' },
                { label: 'Water Demand', key: 'water', min: 0, max: 100, unit: 'm³' },
              ].map(slider => (
                <div key={slider.key}>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{slider.label}</label>
                    <span className="text-xs font-bold text-cyan-400 mono">{(params as any)[slider.key]}{slider.unit}</span>
                  </div>
                  <input 
                    type="range"
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                    min={slider.min}
                    max={slider.max}
                    value={(params as any)[slider.key]}
                    onChange={(e) => setParams({...params, [slider.key]: parseInt(e.target.value)})}
                  />
                </div>
              ))}

              <button 
                onClick={handleRun}
                disabled={loading}
                className="w-full mt-4 py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-cyan-900/20 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Simulating...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Run AI Governor
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Governance Ruleset</h2>
            <div className="space-y-3">
              {RULES.map(rule => (
                <div key={rule.id} className="flex gap-3">
                  <div className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${rule.severity === 'Critical' ? 'bg-rose-500' : 'bg-amber-500'}`}></div>
                  <p className="text-[11px] text-slate-400 leading-tight"><span className="text-slate-200 font-bold">{rule.id}:</span> {rule.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Output & Results */}
        <section className="lg:col-span-8 space-y-6">
          
          {/* Real-time Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard 
              label="Energy Impact" 
              value={result?.metrics.energyImpact || 0} 
              unit="%" 
              color="bg-cyan-500"
              sublabel="Grid Load Factor"
            />
            <MetricCard 
              label="Water Stress" 
              value={result?.metrics.waterStress || 0} 
              unit="IX" 
              color="bg-sky-500"
              sublabel="Resource Depletion"
            />
            <MetricCard 
              label="Occupancy Load" 
              value={result?.metrics.occupancyLoad || 0} 
              unit="%" 
              color="bg-indigo-500"
              sublabel="Infrastructure Utilization"
            />
            <MetricCard 
              label="Sustainability" 
              value={result?.metrics.sustainabilityScore || 0} 
              unit="PTS" 
              color="bg-emerald-500"
              sublabel="Env Performance"
            />
          </div>

          {/* Result Panes */}
          {!result && !loading ? (
            <div className="glass-card h-96 rounded-2xl flex flex-col items-center justify-center text-center p-8 border-dashed border-slate-700">
               <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mb-4">
                 <svg className="w-8 h-8 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                 </svg>
               </div>
               <h3 className="text-slate-500 font-bold">Simulator Ready</h3>
               <p className="text-slate-600 text-sm max-w-xs mt-2 italic">Adjust campus parameters and initiate AI Governor to generate pre-emptive intelligence.</p>
            </div>
          ) : (
            <div className={`space-y-6 transition-all duration-500 ${loading ? 'opacity-30 blur-sm pointer-events-none' : 'opacity-100'}`}>
              
              {/* Verdict Panel */}
              <div className={`p-8 rounded-2xl border ${verdictBg} relative overflow-hidden`}>
                <div className="flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 block">Autonomous Decision Verdict</span>
                    <h2 className={`text-5xl font-black italic tracking-tighter ${verdictColor}`}>{result?.verdict}</h2>
                  </div>
                  <div className="flex gap-8 text-center">
                    <div>
                      <div className="text-xs font-bold text-slate-400 uppercase mb-1">Risk Score</div>
                      <div className="text-2xl font-bold text-white mono">{(result?.metrics.riskScore || 0).toFixed(2)}</div>
                    </div>
                    <div className="w-[1px] h-10 bg-slate-700 self-center"></div>
                    <div>
                      <div className="text-xs font-bold text-slate-400 uppercase mb-1">Confidence</div>
                      <div className="text-2xl font-bold text-white mono">{(result?.confidence || 0).toFixed(1)}%</div>
                    </div>
                  </div>
                </div>
                {/* Decorative background element */}
                <div className="absolute -right-12 -bottom-12 w-64 h-64 opacity-5 pointer-events-none">
                   <svg className="w-full h-full text-white" fill="currentColor" viewBox="0 0 24 24">
                     <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                   </svg>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Explainability Panel */}
                <div className="glass-card p-6 rounded-2xl">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                    <div className="w-1 h-4 bg-cyan-500 rounded-full"></div>
                    Explainability Module
                  </h3>
                  <div className="space-y-4">
                    {result?.explanation.map((line, i) => (
                      <p key={i} className="text-xs text-slate-400 leading-relaxed italic border-l-2 border-slate-800 pl-3 py-1">
                        &quot;{line}&quot;
                      </p>
                    ))}
                    
                    <div className="pt-2">
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">Primary Risk Drivers</div>
                      <div className="flex flex-wrap gap-2">
                        {result?.riskContributors.length ? result.riskContributors.map(rc => (
                          <span key={rc} className="px-2 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-bold rounded uppercase">
                            {rc}
                          </span>
                        )) : <span className="text-[10px] text-slate-600">None detected</span>}
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2">Sustainability Boosters</div>
                      <div className="flex flex-wrap gap-2">
                        {result?.sustainabilityContributors.length ? result.sustainabilityContributors.map(sc => (
                          <span key={sc} className="px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded uppercase">
                            {sc}
                          </span>
                        )) : <span className="text-[10px] text-slate-600">None detected</span>}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scenario Matrix */}
                <div className="glass-card p-6 rounded-2xl overflow-hidden">
                   <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                    <div className="w-1 h-4 bg-indigo-500 rounded-full"></div>
                    Simulation Matrix (Monte Carlo)
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-slate-800">
                          <th className="pb-3 text-[10px] font-bold text-slate-500 uppercase">Case</th>
                          <th className="pb-3 text-[10px] font-bold text-slate-500 uppercase">Energy</th>
                          <th className="pb-3 text-[10px] font-bold text-slate-500 uppercase">Water</th>
                          <th className="pb-3 text-[10px] font-bold text-slate-500 uppercase">Risk</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {result?.scenarioMatrix.map(row => (
                          <tr key={row.case} className="hover:bg-slate-900/50 transition-colors">
                            <td className="py-3 text-[11px] font-bold text-white">{row.case}</td>
                            <td className="py-3 text-[11px] font-medium text-slate-400 mono">{row.energy.toFixed(1)}%</td>
                            <td className="py-3 text-[11px] font-medium text-slate-400 mono">{row.water.toFixed(1)}%</td>
                            <td className={`py-3 text-[11px] font-bold mono ${row.risk > 0.6 ? 'text-rose-400' : 'text-emerald-400'}`}>
                              {row.risk.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-4 text-[10px] text-slate-600 italic">
                    * Results generated across 50 simulated iterations with Gaussian variance modeling for real-world uncertainty.
                  </p>
                </div>
              </div>

            </div>
          )}
        </section>
      </main>

      <footer className="mt-20 text-center space-y-2 opacity-50">
        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em]">Autonomous Governance Protocol v2.4.0-Stable</p>
        <p className="text-[10px] text-slate-600">Secure Edge Deployment • No External API Dependencies • Real-time Deterministic Logic</p>
      </footer>
    </div>
  );
};

export default App;
