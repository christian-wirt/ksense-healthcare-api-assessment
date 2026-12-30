# ksense-healthcare-api-assessment

## overview

This is a Node.js CLI that retrieves patient records from the *test* Healthcare Assessment API, evaluates each patient's health risk, identifies patients who meet specific assessment criteria, and posts it back to another endpoint.

The application calculates risk scores using blood pressure, temperature, and age. It also identifies patients with fever and records data quality issues.

## requirements

- Node.js
- npm
- Healthcare Assessment API key

## setup

1. Clone the repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the project root:

   ```env
   API_KEY=your_api_key_here
   ```

4. Make sure `.env` is included in `.gitignore` so your API key is not committed.

## running the app

Run the application using:

```bash
node .
```

Run the automated tests using:

```bash
npm test
```

## risk assessment logic

Each patient receives a total risk score based on three factors:

| Factor | Condition | Points |
|---|---|---:|
| Blood Pressure | Normal | 0 |
| Blood Pressure | Elevated | 1 |
| Blood Pressure | Stage 1 | 2 |
| Blood Pressure | Stage 2 | 3 |
| Temperature | 99.6–100.9°F | 1 |
| Temperature | 101°F or higher | 2 |
| Age | Under 40 | 0 |
| Age | 40–65 | 1 |
| Age | Over 65 | 2 |

When systolic and diastolic blood pressure fall into different categories, the higher-risk category is used.

Invalid or missing values contribute zero risk points but are flagged as data quality issues.

## data grouping

The application identifies three groups of patients:

- **High-risk patients:** Total risk score of 4 or higher.
- **Fever patients:** Temperature of 99.6°F or higher.
- **Data quality issues:** Patients with missing or invalid blood pressure, temperature, or age values.

## how it was tested

Automated tests were written using Vitest.

Testing includes:

- Blood pressure parsing and invalid blood pressure values.
- Risk score calculations.
- Blood pressure category boundaries and mixed systolic/diastolic categories.
- Temperature and age boundaries.
- Missing and invalid patient data.
- Invalid patient objects and patient IDs.
- Retrieving patients across multiple API pages.
- Handling both supported pagination response formats.

API pagination tests use mocked fetch responses so they can be run without depending on the live API.

Run the tests with:

```bash
npm test
```

## ai usage in this project

I used ChatGPT to help me understand and troubleshoot problems with nvm, project structure, as well as to help write the unit and integration-style tests for this program. I used youtube tutorials and MDN, W3Schools, and other javascript documentation to get my Node.js and REST API knowledge back to a decent spot. ChatGPT also helped me cover my bases with all the data validation and sanitation, since I'm used to working in C#, and there's a lot of weird nuance things that happen with javascript casting and comparison operators. It also led me to use Vitest and wrote a majority of this readme!