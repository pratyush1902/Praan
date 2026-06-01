export type BiomarkerName = 'vitamin_d' | 'vitamin_b12' | 'hba1c' | 'cholesterol' | 'iron' | 'thyroid'
export type BiomarkerStatus = 'Normal' | 'Borderline' | 'Abnormal'

export interface BiomarkerConfig {
  name: BiomarkerName
  title: string
  unit: string
  normalRangeText: string
  description: string
}

export const biomarkerConfigs: Record<BiomarkerName, BiomarkerConfig> = {
  vitamin_d: {
    name: 'vitamin_d',
    title: 'Vitamin D',
    unit: 'ng/mL',
    normalRangeText: '≥ 30 ng/mL',
    description: 'Crucial for bone homeostasis, immune efficiency, and mineral absorption.'
  },
  vitamin_b12: {
    name: 'vitamin_b12',
    title: 'Vitamin B12',
    unit: 'pg/mL',
    normalRangeText: '≥ 300 pg/mL',
    description: 'Coordinates neural health, red blood cell synthesis, and genomic replication.'
  },
  hba1c: {
    name: 'hba1c',
    title: 'HbA1c',
    unit: '%',
    normalRangeText: '< 5.7 %',
    description: 'Reflects the average glycation baseline of red cells over the last 90 days.'
  },
  cholesterol: {
    name: 'cholesterol',
    title: 'Total Cholesterol',
    unit: 'mg/dL',
    normalRangeText: '< 200 mg/dL',
    description: 'Establishes cardiovascular lipid balance, membrane structural fluidity, and steroid synthesis.'
  },
  iron: {
    name: 'iron',
    title: 'Serum Iron',
    unit: 'mcg/dL',
    normalRangeText: '60 - 170 mcg/dL',
    description: 'Transports biological oxygen via hemoglobin and sustains metabolic cell respiration.'
  },
  thyroid: {
    name: 'thyroid',
    title: 'Thyroid (TSH)',
    unit: 'mIU/L',
    normalRangeText: '0.4 - 4.0 mIU/L',
    description: 'The master endocrine controller regulating systemic metabolic speed and caloric burn.'
  }
}

/**
 * Calculates a biomarker's status using strict, predefined clinical reference ranges.
 * This ensures no AI hallucination and respects user requirements.
 */
export function evaluateBiomarkerStatus(name: BiomarkerName, value: number): {
  status: BiomarkerStatus
  feedback: string
} {
  if (isNaN(value) || value === null || value === undefined) {
    return { status: 'Normal', feedback: 'No telemetry logged yet.' }
  }

  switch (name) {
    case 'vitamin_d':
      if (value >= 30) {
        return { status: 'Normal', feedback: 'Your Vitamin D is in the optimal zone. Excellent absorption.' }
      } else if (value >= 20) {
        return { status: 'Borderline', feedback: 'Mild deficiency. Consider active sun exposure or dietary support.' }
      } else {
        return { status: 'Abnormal', feedback: 'Moderate to severe deficiency. Medical supplementation advised.' }
      }

    case 'vitamin_b12':
      if (value >= 300) {
        return { status: 'Normal', feedback: 'Neural B12 synthesis is highly optimal.' }
      } else if (value >= 200) {
        return { status: 'Borderline', feedback: 'Marginal levels. Consider dairy, eggs, or clean supplementation.' }
      } else {
        return { status: 'Abnormal', feedback: 'B12 deficit detected. High risk of neural fatigue or anemia.' }
      }

    case 'hba1c':
      if (value < 5.7) {
        return { status: 'Normal', feedback: 'Perfect glycemic efficiency. Glucose metabolism is stable.' }
      } else if (value <= 6.4) {
        return { status: 'Borderline', feedback: 'Prediabetic glycemic drift. Focus on carb regulation and activity.' }
      } else {
        return { status: 'Abnormal', feedback: 'Diabetic zone detected. Requires immediate medical advice and diet re-calibration.' }
      }

    case 'cholesterol':
      if (value < 200) {
        return { status: 'Normal', feedback: 'Excellent lipid alignment. Cardiovascular risk is low.' }
      } else if (value <= 239) {
        return { status: 'Borderline', feedback: 'Borderline elevated lipids. Minimize saturated fats and add active cardio.' }
      } else {
        return { status: 'Abnormal', feedback: 'High systemic cholesterol. Potential arterial plaque hazard. Consult a doctor.' }
      }

    case 'iron':
      if (value >= 60 && value <= 170) {
        return { status: 'Normal', feedback: 'Ideal iron concentration. Perfect red cell oxygen transportation.' }
      } else if ((value >= 50 && value < 60) || (value > 170 && value <= 180)) {
        return { status: 'Borderline', feedback: 'Marginal iron drift. Keep an eye on dietary iron intakes.' }
      } else {
        return { status: 'Abnormal', feedback: 'Abnormal serum iron. Risk of anemia or iron overload.' }
      }

    case 'thyroid':
      if (value >= 0.4 && value <= 4.0) {
        return { status: 'Normal', feedback: 'TSH is perfectly calibrated. Metabolic homeostatic control is optimal.' }
      } else if ((value >= 0.1 && value < 0.4) || (value > 4.0 && value <= 5.0)) {
        return { status: 'Borderline', feedback: 'Mild thyroid hormone drift. Consider monitoring T3/T4 trends.' }
      } else {
        return { status: 'Abnormal', feedback: 'Abnormal TSH level. Risk of hyperthyroidism (low TSH) or hypothyroidism (high TSH).' }
      }

    default:
      return { status: 'Normal', feedback: 'Telemetry calibrated.' }
  }
}
