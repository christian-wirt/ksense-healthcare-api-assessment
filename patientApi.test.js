import { describe, it, expect, vi } from "vitest";
import { getPatients } from "./patientApi.js";

describe("getPatients", () => {
    it("should retrieve patients from multiple pages", async () => {

        const mockFetch = vi.fn()
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    data: [
                        { patient_id: "TEST001" },
                        { patient_id: "TEST002" }
                    ],
                    pagination: {
                        hasNext: true
                    }
                })
            })
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    data: [
                        { patient_id: "TEST003" }
                    ],
                    pagination: {
                        hasNext: false
                    }
                })
            });

        const patients = await getPatients(mockFetch);

        expect(patients).toHaveLength(3);

        expect(patients.map(p => p.patient_id)).toEqual([
            "TEST001",
            "TEST002",
            "TEST003"
        ]);

        expect(mockFetch).toHaveBeenCalledTimes(2);
    });
});

it("should handle the alternate pagination response format", async () => {
    const mockFetch = vi.fn()
        .mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                data: [
                    { patient_id: "TEST001" },
                    { patient_id: "TEST002" }
                ],
                pagination: { hasNext: true }
            })
        })
        .mockResolvedValueOnce({
            ok: true,
            json: async () => ({
                patients: [
                    { patient_id: "TEST003" },
                    { patient_id: "TEST004" }
                ],
                count: 2,
                total_records: 4,
                current_page: 2,
                per_page: 2
            })
        });

    const patients = await getPatients(mockFetch);

    expect(patients).toHaveLength(4);

    expect(patients.map(p => p.patient_id)).toEqual([
        "TEST001",
        "TEST002",
        "TEST003",
        "TEST004"
    ]);

    expect(mockFetch).toHaveBeenCalledTimes(2);
});