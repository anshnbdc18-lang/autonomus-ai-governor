
import { 
  ScenarioType, SimulationParams, MetricState, 
  VerdictStatus, GovernanceResult, ScenarioMatrixEntry 
} from '../types';
import { RULES, BASELINE } from '../constants';

/**
 * Simulates the impact of a decision based on the scenario and parameters.
 * Includes Monte Carlo sampling to generate best, expected, and worst cases.
 */
export const runSimulation = (params: SimulationParams): GovernanceResult => {
  const iterations = 50;
  
  const getImpactFactors = (type: ScenarioType) => {
    switch (type) {
      case ScenarioType.SOLAR:
        return { e: -0.25, w: 0.05, o: 0.05, s: 0.4 };
      case ScenarioType.HOSTEL:
        return { e: 0.35, w: 0.45, o: 0.55, s: -0.1 };
      case ScenarioType.RESEARCH:
        return { e: 0.5, w: 0.2, o: 0.15, s: 0.2 };
      default:
        return { e: 0, w: 0, o: 0, s: 0 };
    }
  };

  const factors = getImpactFactors(params.scenario);

  const samples: MetricState[] = [];

  for (let i = 0; i < iterations; i++) {
    // Add random variance (Monte Carlo)
    const variance = () => (Math.random() - 0.5) * 0.15; // +/- 7.5% variance

    const energyVal = params.energy * (1 + factors.e + variance());
    const waterVal = params.water * (1 + factors.w + variance());
    const occupancyVal = params.occupancy * (1 + factors.o + variance());

    const energyImpact = (energyVal / BASELINE.energy_capacity) * 100;
    const waterStress = (waterVal / BASELINE.water_capacity) * 100;
    const occupancyLoad = (occupancyVal / BASELINE.occupancy_capacity) * 100;

    // Risk calculation logic (Simulating ML weights)
    const riskScore = (
        (energyImpact > 80 ? 0.3 : 0) + 
        (waterStress > 70 ? 0.4 : 0) + 
        (occupancyLoad > 80 ? 0.3 : 0)
    ) * (1 + variance());

    const sustainabilityScore = (
        (factors.s * 100) + (100 - energyImpact * 0.5)
    ) * (1 + variance());

    samples.push({
      energyImpact: Math.max(0, energyImpact),
      waterStress: Math.max(0, waterStress),
      occupancyLoad: Math.max(0, occupancyLoad),
      riskScore: Math.min(1, Math.max(0, riskScore)),
      sustainabilityScore: Math.min(100, Math.max(0, sustainabilityScore))
    });
  }

  // Calculate Averages (Expected Case)
  const avg = (key: keyof MetricState) => samples.reduce((acc, s) => acc + s[key], 0) / iterations;
  
  const expected: MetricState = {
    energyImpact: avg('energyImpact'),
    waterStress: avg('waterStress'),
    occupancyLoad: avg('occupancyLoad'),
    riskScore: avg('riskScore'),
    sustainabilityScore: avg('sustainabilityScore')
  };

  // Sort for Best/Worst cases based on risk
  const sortedByRisk = [...samples].sort((a, b) => a.riskScore - b.riskScore);
  const bestSample = sortedByRisk[0];
  const worstSample = sortedByRisk[sortedByRisk.length - 1];

  const scenarioMatrix: ScenarioMatrixEntry[] = [
    { case: 'Best', energy: bestSample.energyImpact, water: bestSample.waterStress, occupancy: bestSample.occupancyLoad, risk: bestSample.riskScore },
    { case: 'Expected', energy: expected.energyImpact, water: expected.waterStress, occupancy: expected.occupancyLoad, risk: expected.riskScore },
    { case: 'Worst', energy: worstSample.energyImpact, water: worstSample.waterStress, occupancy: worstSample.occupancyLoad, risk: worstSample.riskScore },
  ];

  // Governance Logic
  const violatedRules: string[] = [];
  const criticalViolations: string[] = [];
  const warningViolations: string[] = [];

  RULES.forEach(rule => {
    const val = expected[rule.parameter];
    const isViolated = rule.operator === '>' ? val > rule.threshold : val < rule.threshold;
    
    if (isViolated) {
      violatedRules.push(rule.description);
      if (rule.severity === 'Critical') criticalViolations.push(rule.id);
      else warningViolations.push(rule.id);
    }
  });

  // Verdict Logic
  let verdict = VerdictStatus.APPROVED;
  if (criticalViolations.length > 0) {
    verdict = VerdictStatus.REJECTED;
  } else if (warningViolations.length > 0 || expected.riskScore > 0.45) {
    verdict = VerdictStatus.MODIFIED;
  }

  // Explainability
  const explanation: string[] = [];
  const riskContributors: string[] = [];
  const sustainabilityContributors: string[] = [];

  if (expected.energyImpact > 85) riskContributors.push('High Energy Consumption');
  if (expected.waterStress > 75) riskContributors.push('Severe Water Stress');
  if (expected.occupancyLoad > 80) riskContributors.push('Campus Overcrowding');

  if (params.scenario === ScenarioType.SOLAR) sustainabilityContributors.push('Renewable Offset');
  if (expected.sustainabilityScore > 70) sustainabilityContributors.push('Low Resource Footprint');

  explanation.push(`The simulation for ${params.scenario} predicted a ${verdict.toLowerCase()} outcome based on ${iterations} Monte Carlo trials.`);
  if (violatedRules.length > 0) {
    explanation.push(`Governance rules triggered: ${violatedRules.join(', ')}.`);
  } else {
    explanation.push("All institutional governance constraints were successfully satisfied.");
  }

  return {
    verdict,
    explanation,
    confidence: 85 + (Math.random() * 10),
    violatedRules,
    riskContributors,
    sustainabilityContributors,
    scenarioMatrix,
    metrics: expected
  };
};
