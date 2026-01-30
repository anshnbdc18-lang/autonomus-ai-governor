
import { GovernanceRule, MetricState } from './types';

export const BASELINE = {
  energy_capacity: 100,
  water_capacity: 100,
  occupancy_capacity: 100,
};

export const RULES: GovernanceRule[] = [
  {
    id: 'OCC_CAP',
    description: 'Occupancy load exceeds safe operational capacity (85%)',
    threshold: 85,
    parameter: 'occupancyLoad',
    operator: '>',
    severity: 'Critical'
  },
  {
    id: 'WAT_STR',
    description: 'Water stress index exceeds sustainable recharge limit (80%)',
    threshold: 80,
    parameter: 'waterStress',
    operator: '>',
    severity: 'Critical'
  },
  {
    id: 'ENE_CON',
    description: 'Energy demand exceeds grid stability threshold (90%)',
    threshold: 90,
    parameter: 'energyImpact',
    operator: '>',
    severity: 'Critical'
  },
  {
    id: 'RISK_TOL',
    description: 'Aggregated risk score exceeds administrative tolerance (0.7)',
    threshold: 0.7,
    parameter: 'riskScore',
    operator: '>',
    severity: 'Critical'
  },
  {
    id: 'SUS_LOW',
    description: 'Sustainability impact falls below institutional goals',
    threshold: 40,
    parameter: 'sustainabilityScore',
    operator: '<',
    severity: 'Warning'
  }
];
