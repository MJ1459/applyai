const { executeTool } = require("./toolExecutor");

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runAgentLoop(userId, resumeText, jdText, userPrefs, onStep) {
  const results = {
    jd_analysis: null,
    tailored_bullets: [],
    tailored_summary: "",
    company_research: null,
    cold_email: null,
    logged: false
  };

  onStep("analyze_jd");
  results.jd_analysis = await executeTool("analyze_jd", { jd_text: jdText }, userId);
  await sleep(5000);

  onStep("tailor_resume");
  const tailored = await executeTool("tailor_resume", {
    resume_text: resumeText,
    jd_analysis: results.jd_analysis
  }, userId);
  results.tailored_bullets = tailored.tailored_bullets;
  results.tailored_summary = tailored.summary;
  await sleep(5000);

  onStep("research_company");
  results.company_research = await executeTool("research_company", {
    jd_text: jdText,
    company_name: results.jd_analysis.company_name
  }, userId);
  await sleep(5000);

  onStep("draft_cold_email");
  results.cold_email = await executeTool("draft_cold_email", {
    candidate_name: userPrefs.name,
    tailored_resume_summary: results.tailored_summary,
    company_research: results.company_research,
    role: userPrefs.targetRole
  }, userId);
  await sleep(5000);

  onStep("log_application");
  await executeTool("log_application", {
    company: results.company_research.company_name,
    role: userPrefs.targetRole,
    cold_email: results.cold_email.body,
    tailored_bullets: results.tailored_bullets
  }, userId);

  return results;
}

module.exports = { runAgentLoop };