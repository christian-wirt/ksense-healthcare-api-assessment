import "dotenv/config";

export function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export function getRetryDelay(response, attempt) {
    const retryAfter = response.headers.get("Retry-After");

    //Check header for Retry-After value
    if (retryAfter) {
        const seconds = Number(retryAfter);

        //Check that it is a valid retry number
        if (Number.isFinite(seconds) && seconds >= 0) {
            return seconds * 1000;
        }

        //Check if it's a date
        const retryDate = Date.parse(retryAfter);

        if (!Number.isNaN(retryDate)) {
            return Math.max(0, retryDate - Date.now());
        }
    }

    //Exponential backoff
    return Math.min(1000 * (2 ** attempt), 30000);
}

export async function fetchWithRetry(url, options, maxRetries = 5, fetchFn = fetch) {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        const response = await fetchFn(url, options);

        if (response.ok) {
            return response;
        }

        //Don't retry if it's not one of these errors
        if (![429, 500, 503].includes(response.status)) {
            throw new Error(`Request failed: ${response.status}`);
        }

        //Stop trying eventually
        if (attempt === maxRetries) {
            throw new Error(`Request failed after ${maxRetries} retries: ${response.status}`);
        }

        const waitTime = getRetryDelay(response, attempt);

        console.log(`Request failed (${response.status}). Attempt ${attempt + 1}/${maxRetries}. Retrying in ${(waitTime / 1000).toFixed(2)} seconds.`);

        await delay(waitTime);
    }
}

export async function getPatients(fetchFn = fetch) {
    const apiKey = process.env.API_KEY;
    const baseUrl = "https://assessment.ksensetech.com/api/patients";

    const patients = [];
    const limit = 10;
    let page = 1;
    let hasNext = true;

    while (hasNext) {

        const url = `${baseUrl}?page=${page}&limit=${limit}`;

        const response = await fetchWithRetry(url, 
            {
                method: "GET",
                headers: {
                    "x-api-key": apiKey,
                }
            },
            5,
            fetchFn
        );

        //Not a valid 200 response
        if (!response.ok) {
            throw new Error(`Response not okay!: ${response.status}`)
        }
        
        const result = await response.json();

        let pagePatients;
        let nextPage;

        //Standard response format
        if (Array.isArray(result.data) && result.pagination) {
            pagePatients = result.data;

            if (typeof result.pagination.hasNext !== "boolean") {
                throw new Error("Invalid pagination format!");
            }

            nextPage = result.pagination.hasNext;
        }
        // Alternate response format
        else if (Array.isArray(result.patients)) {
            pagePatients = result.patients;

            if (
                typeof result.current_page !== "number" ||
                typeof result.total_records !== "number" ||
                typeof result.per_page !== "number"
            ) {
                throw new Error("Invalid alternate pagination format!");
            }

            nextPage = result.current_page * result.per_page < result.total_records;
        }
        else {
            throw new Error("Response is not in valid format!");
        }

        // Add patients to master list
        patients.push(...pagePatients);

        // Check if there's more data to grab
        hasNext = nextPage;

        //Move to the next page
        page++;
    }

    return patients;
}

export async function submitAssessment(
    highRiskPatients,
    feverPatients,
    dataQualityIssues
) {
    const apiKey = process.env.API_KEY;
    const url = "https://assessment.ksensetech.com/api/submit-assessment";

    const payload = {
        high_risk_patients: highRiskPatients,
        fever_patients: feverPatients,
        data_quality_issues: dataQualityIssues
    };

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "x-api-key": apiKey,
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error(`Assessment submission failed: ${response.status}`);
    }

    return await response.json();
}