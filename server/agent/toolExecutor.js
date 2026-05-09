const Application = require("../models/Application");
const Groq = require("groq-sdk");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function askGroq(prompt) {
  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 1000,
  });
  const text = response.choices[0].message.content;
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

async function executeTool(toolName, input, userId) {
  switch (toolName) {

    case "analyze_jd": {
      return await askGroq(`Analyze this job description and return ONLY a JSON object with these fields:
{
  "required_skills": [],
  "nice_to_have_skills": [],
  "keywords": [],
  "seniority": "",
  "company_name": "",
  "role_title": "",
  "responsibilities": []
}
JD: ${input.jd_text}`);
    }

    case "tailor_resume": {
      return await askGroq(`You are an expert resume writer. Rewrite the resume bullets to match the job requirements.
Return ONLY a JSON object like this:
{
  "tailored_bullets": [],
  "summary": ""
}
RESUME: ${input.resume_text}
JD ANALYSIS: ${JSON.stringify(input.jd_analysis)}`);
    }

    case "research_company": {
      return await askGroq(`Extract company information from this JD for cold email personalization.
Return ONLY a JSON object like this:
{
  "company_name": "",
  "domain": "",
  "culture_signals": [],
  "talking_points": [],
  "tone": ""
}
JD: ${input.jd_text}`);
    }

    case "draft_cold_email": {
      return await askGroq(`Write a personalized cold email for a job application.
Return ONLY a JSON object like this:
{
  "subject": "",
  "body": ""
}
CANDIDATE: ${input.candidate_name}
ROLE: ${input.role}
RESUME SUMMARY: ${input.tailored_resume_summary}
COMPANY RESEARCH: ${JSON.stringify(input.company_research)}
Rules:
- Keep it under 150 words
- Sound human, not robotic
- Reference something specific about the company
- End with a clear call to action`);
    }

    case "log_application": {
      await Application.create({
        userId,
        company: input.company,
        role: input.role,
        coldEmail: input.cold_email,
        status: "draft"
      });
      return { success: true, message: "Application logged successfully" };
    }

    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}

module.exports = { executeTool };