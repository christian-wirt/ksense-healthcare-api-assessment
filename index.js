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

            if (result.hasDataQualityIssue) {
                dataQualityIssuePatientIds.push(result.patientId);
            }

            if (result.hasFever) {
                feverPatientIds.push(result.patientId);
            }

            if (result.isHighRisk) {
                highRiskPatientIds.push(result.patientId);
            }
        });
    }
    catch (err) {
        console.error(`App failed!: ${err.message}`)
    }
    
}

main();