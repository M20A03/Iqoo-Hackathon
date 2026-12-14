// src/utils/safetyEngine.ts
import { IndianDrugInfo, searchIndianDrugs } from './indianDrugsDatabase';
import { getAllItems } from './storage';

export interface SafetyCheckResult {
  isSafe: boolean;
  medication: IndianDrugInfo | null;
  warning?: string;
  hindiWarning?: string;
  kannadaWarning?: string;
}

export async function checkMedicationSafety(ocrText: string): Promise<SafetyCheckResult> {
  const matches = searchIndianDrugs(ocrText);
  const med = matches.length > 0 ? matches[0] : null;

  if (!med) {
    return { isSafe: false, medication: null, warning: 'Medicine not identified. Do not use this scan to decide whether to take medication.' };
  }

  // Get user's medication history from last 24 hours
  const history = await getAllItems();
  const dayAgo = Date.now() - (24 * 60 * 60 * 1000);
  const recentMedNames = history
    .filter(item => item.type === 'scan' && item.timestamp > dayAgo)
    .map(item => item.content.toLowerCase());

  // Check for duplicate dose
  const alreadyTaken = recentMedNames.some(name => name.includes(med.brandName.toLowerCase()));
  if (alreadyTaken) {
    return {
      isSafe: false,
      medication: med,
      warning: `A previous scan mentioned ${med.brandName}. A scan does not establish whether a dose was taken. Check your prescription or ask a pharmacist.`,
      hindiWarning: `पहले स्कैन में ${med.brandName} मिला था। स्कैन दवा लेने का प्रमाण नहीं है।`,
      kannadaWarning: `ಹಿಂದಿನ ಸ್ಕ್ಯಾನ್‌ನಲ್ಲಿ ${med.brandName} ಕಂಡುಬಂದಿದೆ. ಸ್ಕ್ಯಾನ್ ಔಷಧಿ ಸೇವನೆಯ ಪುರಾವೆಯಲ್ಲ.`
    };
  }

  // Check for contraindications
  if (med.contraindicationWarning) {
    return {
      isSafe: false,
      medication: med,
      warning: `Caution: ${med.contraindicationWarning}`,
      hindiWarning: `सावधानी: ${med.contraindicationWarning}`,
      kannadaWarning: `ಎಚ್ಚರಿಕೆ: ${med.contraindicationWarning}`
    };
  }

  return { isSafe: false, medication: med, warning: 'No specific warning found in the limited local reference. This does not establish medication safety; confirm with a pharmacist or clinician.' };
}
