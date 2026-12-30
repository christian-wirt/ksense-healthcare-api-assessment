import { describe, it, expect } from "vitest";
import {
    getBloodPressureValues,
    isValueValid,
    assessPatient
} from "./patientUtils.js";

//Testing blood pressure values
describe("getBloodPressureValues", () => {
    it("should correctly parse blood pressure", () => {
        expect(getBloodPressureValues("120/80")).toEqual({
            systolic: 120,
            diastolic: 80
        });
    });

    it("should reject invalid blood pressure", () => {
        expect(getBloodPressureValues("INVALID")).toBeNull();
        expect(getBloodPressureValues("150/abc")).toBeNull();
        expect(getBloodPressureValues("N/A")).toBeNull();
        expect(getBloodPressureValues(null)).toBeNull();
    });
});

//Testing temp and age values 
describe("isValueValid", () => {
    it("should accept numbers and numeric strings", () => {
        expect(isValueValid(45.2)).toBe(true);
        expect(isValueValid("45")).toBe(true);
        expect(isValueValid("45.9")).toBe(true);
    });

    it("should reject invalid values", () => {
        expect(isValueValid(null)).toBe(false);
        expect(isValueValid(undefined)).toBe(false);
        expect(isValueValid("fifty-three")).toBe(false);
        expect(isValueValid(" ")).toBe(false);
    });
});

describe("assessPatient", () => {
    it("should give 5 points for stage 2 blood pressure and age > 65", () => {
        const result = assessPatient({
            patient_id: "TEST001",
            blood_pressure: "140/90",
            temperature: 98.6,
            age: 72
        });

        expect(result.riskPoints).toBe(5);
    });

    it("should give 3 points for Stage 1 blood pressure and temp between 99.6-100.9", () => {
        const result = assessPatient({
            patient_id: "TEST002",
            blood_pressure: "130/80",
            temperature: 99.6,
            age: 30
        });

        expect(result.riskPoints).toBe(3);
    });

    it("should give 1 point for Elevated blood pressure", () => {
        const result = assessPatient({
            patient_id: "TEST003",
            blood_pressure: "120/70",
            temperature: 98.6,
            age: 30
        });

        expect(result.riskPoints).toBe(1);
    });

    it("should use the higher BP stage when systolic and diastolic differ", () => {
        const result = assessPatient({
            patient_id: "TEST004",
            blood_pressure: "145/85",
            temperature: 98.6,
            age: 30
        });

        expect(result.riskPoints).toBe(3);
    });

    it("should give 0 points for temperature of 99.5", () => {
        const result = assessPatient({
            patient_id: "TEST005",
            blood_pressure: "110/70",
            temperature: 99.5,
            age: 30
        });

        expect(result.riskPoints).toBe(0);
        expect(result.hasFever).toBe(false);
    });

    it("should give 2 points for temperature of 101 or higher", () => {
        const result = assessPatient({
            patient_id: "TEST006",
            blood_pressure: "110/70",
            temperature: 101,
            age: 30
        });

        expect(result.riskPoints).toBe(2);
        expect(result.hasFever).toBe(true);
    });

    it("should give 0 points for age below 40", () => {
        const result = assessPatient({
            patient_id: "TEST007",
            blood_pressure: "110/70",
            temperature: 98.6,
            age: 39
        });

        expect(result.riskPoints).toBe(0);
    });

    it("should give 1 point for age 40 and 65", () => {
        const age40 = assessPatient({
            patient_id: "TEST008",
            blood_pressure: "110/70",
            temperature: 98.6,
            age: 40
        });

        const age65 = assessPatient({
            patient_id: "TEST009",
            blood_pressure: "110/70",
            temperature: 98.6,
            age: 65
        });

        expect(age40.riskPoints).toBe(1);
        expect(age65.riskPoints).toBe(1);
    });

    it("should give 2 points for age above 65", () => {
        const result = assessPatient({
            patient_id: "TEST010",
            blood_pressure: "110/70",
            temperature: 98.6,
            age: 66
        });

        expect(result.riskPoints).toBe(2);
    });

    it("should identify invalid patient data", () => {
        const result = assessPatient({
            patient_id: "TEST011",
            blood_pressure: "INVALID",
            temperature: "N/A",
            age: "unknown"
        });

        expect(result.hasDataQualityIssue).toBe(true);
        expect(result.riskPoints).toBe(0);
    });

    it("should identify missing patient data", () => {
        const result = assessPatient({
            patient_id: "TEST012",
            blood_pressure: "120/80"
        });

        expect(result.hasDataQualityIssue).toBe(true);
    });

    it("should reject invalid patient objects", () => {
        expect(assessPatient(null)).toBeNull();
        expect(assessPatient(undefined)).toBeNull();
        expect(assessPatient([])).toBeNull();
        expect(assessPatient("invalid")).toBeNull();
    });

    it("should reject patients with invalid IDs", () => {
        expect(assessPatient({
            patient_id: "",
            blood_pressure: "120/80",
            temperature: 98.6,
            age: 30
        })).toBeNull();
    });
});

