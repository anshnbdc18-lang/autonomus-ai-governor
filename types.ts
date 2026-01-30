
export enum ScenarioType {
  SOLAR = 'Solar Grid Expansion',
  HOSTEL = 'Residential Hostel',
  RESEARCH = 'Research Facility'
}

export interface SimulationParams {
  scenario: ScenarioType;
  occupancy: number;
  energy: number;
  water: number;
}

export interface MetricState {
  energyImpact: number;
  waterStress: number;
  occupancyLoad: number;
  sustainabilityScore: number;
  riskScore: number;
}

export interface ScenarioMatrixEntry {
  case: 'Best' | 'Expected' | 'Worst';
  energy: number;
  water: number;
  occupancy: number;
  risk: number;
}

export enum VerdictStatus {
  APPROVED = 'APPROVED',
  MODIFIED = 'MODIFIED',
  REJECTED = 'REJECTED'
}

export interface GovernanceResult {
  verdict: VerdictStatus;
  explanation: string[];
  confidence: number;
  violatedRules: string[];
  riskContributors: string[];
  sustainabilityContributors: string[];
  scenarioMatrix: ScenarioMatrixEntry[];
  metrics: MetricState;
}

export interface GovernanceRule {
  id: string;
  description: string;
  threshold: number;
  parameter: keyof MetricState;
  operator: '>' | '<';
  severity: 'Critical' | 'Warning';
}
