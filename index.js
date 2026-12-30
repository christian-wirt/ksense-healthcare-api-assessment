import { getPatients, submitAssessment } from "./patientApi.js";
import { assessPatient } from "./patientUtils.js";

async function main() {
    try {
        const highRiskPatientIds = [];
        const feverPatientIds = [];
        const dataQualityIssuePatientIds = [];

        const patients = await getPatients();

        patients.forEach(patient => {
            const result = assessPatient(patient);

            if (result === null) {
                return;
            }

            if (result.isHighRisk) {
                highRiskPatientIds.push(result.patientId);
            }

            if (result.hasFever) {
                feverPatientIds.push(result.patientId);
            }

            if (result.hasDataQualityIssue) {
                dataQualityIssuePatientIds.push(result.patientId);
            }
        });

        const result = await submitAssessment(
            highRiskPatientIds,
            feverPatientIds,
            dataQualityIssuePatientIds
        );

        console.log(`Assessment submission response: ${JSON.stringify(result, null, 2)}`);
    }
    catch (err) {
        console.error(`App failed!: ${err.message}`)
    }
    
}

main();