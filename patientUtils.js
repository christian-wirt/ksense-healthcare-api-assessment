export function getBloodPressureValues(bloodPressure) {
    //If value is not a string, or it's empty - value is invalid
    if (typeof bloodPressure !== "string" || bloodPressure.trim() === "") {
        return null;
    }

    //Split the string into an array of x amount of strings
    const parts = bloodPressure.split("/");

    //if array does not contain two strings - value is invalid
    if (parts.length !== 2) {
        return null;
    }

    //If one or both sides of '/' are empty - value is invalid
    if (parts[0].trim() === "" || parts[1].trim() === "") {
        return null;
    }

    const systolic = Number(parts[0]);
    const diastolic = Number(parts[1]);

    //If systolic or diastolic is not a number or infinite - value is invalid
    if (!Number.isFinite(systolic) || !Number.isFinite(diastolic)) {
        return null;
    }

    return { systolic, diastolic };
}

export function isValueValid(value) {

    //If value is empty, it is invalid
    if (value === null || 
        value === undefined || 
        typeof value === "boolean" ||
        (typeof value !== "number" && typeof value !== "string") ||
        (typeof value === "string" && value.trim() === "")
    ) {
        return false;
    }

    const number = Number(value);

    //If number is not actually a number, it is invalid
    if (!Number.isFinite(number)) {
        return false;
    }

    return true;
}

export function assessPatient(patient) {
    //Patient is not in object format, not valid
    if (!patient || typeof patient !== "object" || Array.isArray(patient)) {
        return null;
    }

    let riskPoints = 0;
    let hasFever = false;
    let hasDataQualityIssue = false;

    const bloodPressure = getBloodPressureValues(patient.blood_pressure);

    //Could be strings or numbers!
    const temp = patient.temperature;
    const age = patient.age;

    const patientId = patient.patient_id;

    //If patient id is not a valid string, or is empty, back out from the patient
    if (typeof patientId !== "string" || patientId.trim() === "") {
        return null;
    }

    const isBloodPressureValid = bloodPressure !== null;
    const isTempValid = isValueValid(temp);
    const isAgeValid = isValueValid(age);

    //If any of the values have messed up data, add this patient id to the list
    if (!isBloodPressureValid || !isTempValid || !isAgeValid) {
        hasDataQualityIssue = true;
    }

    //If BP string is valid and readable, assess the risk points
    if (isBloodPressureValid) {
        //Convert strings to numbers
        const {systolic, diastolic} = bloodPressure;

        //Patient has stage 2 BP
        if (systolic >= 140 || diastolic >= 90) {
            riskPoints += 3;
        }
        //Patient has stage 1 BP
        else if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
            riskPoints += 2;
        }

        //Patient has elevated BP
        else if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
            riskPoints++;
        }
    }

    //If temperature is valid, then assess the risk
    if (isTempValid) {
        //Patient has fever
        if (temp >= 99.6) {
            //Patient has a fever, add them to the array
            hasFever = true;

            //Low fever
            if (temp <= 100.9) {
                riskPoints++;
            }
            //Patient has high fever
            else {
                riskPoints += 2;
            }
        }
    }

    //If the age is valid, assess the risk
    if (isAgeValid) {
        if (age >= 40 && age <= 65) {
            riskPoints++;
        }
        else if (age > 65) {
            riskPoints += 2;
        }
    }

    return {
        patientId,
        riskPoints,
        hasFever,
        hasDataQualityIssue,
        isHighRisk: riskPoints >= 4
    };
}