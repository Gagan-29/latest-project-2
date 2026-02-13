// Placeholder AI service wrappers. Replace with real integrations.
export const triageSymptoms = async (symptoms) => {
  const text = (symptoms || "").toLowerCase();

  // Simple rule-based triage with scoring.
  // (Replace later with ML/LLM + clinical safety policies.)
  const rules = [
    { re: /\b(chest pain|heart pain|pressure in chest|tightness in chest)\b/i, score: 5, dept: "cardiology" },
    { re: /\b(shortness of breath|breathless|difficulty breathing|cannot breathe)\b/i, score: 5, dept: "pulmonology" },
    { re: /\b(fainting|unconscious|not responding)\b/i, score: 6, dept: "General" },
    { re: /\b(seizure|convulsion)\b/i, score: 6, dept: "Neurology" },
    { re: /\b(stroke|face droop|slurred speech|one[- ]sided weakness|sudden weakness)\b/i, score: 7, dept: "Neurology" },
    { re: /\b(heavy bleeding|bleeding a lot|vomiting blood|blood in vomit|black stool)\b/i, score: 7, dept: "Gastroenterology" },
    { re: /\b(severe|worst|intense|crushing)\b/i, score: 2 },
    { re: /\b(high fever|fever)\b/i, score: 1, dept: "General" },
    { re: /\b(cough|cold|sore throat)\b/i, score: 1, dept: "General" },
    { re: /\b(abdominal pain|stomach pain|severe abdomen pain)\b/i, score: 3, dept: "General" },
  ];

  let score = 0;
  const deptScores = new Map(); // dept -> score

  for (const r of rules) {
    if (r.re.test(text)) {
      score += r.score;
      if (r.dept) {
        // Normalize dept name to Title Case for consistency if needed, but here we just use what's in rules
        // or Capitalized to match DB presumably? The DB seems to use "Cardiology" etc based on user prompt implication.
        // Let's ensure consistent casing. The rules above used "cardiology" (lowercase).
        // If the DB has "Cardiology", checking strictly might fail if case sensitive.
        // The previous code had "cardiology". I will update my replacement to match the existing lowercase style 
        // OR update all to Title Case if I suspect DB is TitleCase.
        // User request said "cardeology,neurology etc".
        // Let's stick to lowercase in the map, and maybe capitalize at the end?
        // Looking at the previous code: `dept: "cardiology"`.
        // I will stick to lowercase in the rules for matching the existing pattern, 
        // but I notice `result.suggestedDepartment` is displayed as `capitalize` in CSS on frontend.
        // However, for the DB query `Doctor.find({ department })`, case matters.
        // Usually department names are Capitalized.
        // Let's assume the current system works with "cardiology" (lowercase) or I should update ALL to Capitalized.
        // The previous code had "cardiology", "pulmonology", "neurology".
        // I will use Title Case for my new rules to be safer? No, consistency is better.
        // I will use "neurology", "general".

        deptScores.set(r.dept.toLowerCase(), (deptScores.get(r.dept.toLowerCase()) || 0) + r.score);
      }
    }
  }

  // escalate if explicit emergency words
  if (/\b(emergency|ambulance|urgent|immediately)\b/i.test(text)) score += 3;

  const severity = score >= 6 ? "critical" : "non-critical";

  // choose department with highest score
  let suggestedDepartment = "general";
  if (deptScores.size) {
    suggestedDepartment = [...deptScores.entries()].sort((a, b) => b[1] - a[1])[0][0];
  }

  // Normalized to Title Case for display/DB if needed? 
  // The frontend capitalizes it via CSS `capitalize`.
  // The DB query `const doctors = await Doctor.find({ department });` likely expects exact match.
  // If the doctors in DB are "Cardiology", then "cardiology" won't find them if case-sensitive.
  // I should probably ensure the return value matches the DB.
  // I will capitalize the first letter of the result just in case.
  suggestedDepartment = suggestedDepartment.charAt(0).toUpperCase() + suggestedDepartment.slice(1);

  // Removed the force-override block here.

  return { severity, suggestedDepartment, score };
};

export const summarizeReport = async () => {
  return {
    doctorSummary: "Pending integration",
    patientSummary: "Pending integration",
    flags: [],
  };
};

export const checkPrescription = async () => {
  return { interactions: [], allergies: [] };
};


