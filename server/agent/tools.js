const tools = [
  {
    name: "analyze_jd",
    description: "Extract key skills, requirements, keywords and seniority level from a job description",
    input_schema: {
      type: "object",
      properties: {
        jd_text: {
          type: "string",
          description: "The raw job description text"
        }
      },
      required: ["jd_text"]
    }
  },
  {
    name: "tailor_resume",
    description: "Rewrite resume bullet points to match the extracted JD requirements and keywords",
    input_schema: {
      type: "object",
      properties: {
        resume_text: {
          type: "string",
          description: "The candidate's original resume text"
        },
        jd_analysis: {
          type: "object",
          description: "The structured output from analyze_jd"
        }
      },
      required: ["resume_text", "jd_analysis"]
    }
  },
  {
    name: "research_company",
    description: "Extract company name, domain, culture signals and talking points from the JD for email personalization",
    input_schema: {
      type: "object",
      properties: {
        jd_text: {
          type: "string",
          description: "The raw job description text"
        },
        company_name: {
          type: "string",
          description: "Name of the company if known"
        }
      },
      required: ["jd_text"]
    }
  },
  {
    name: "draft_cold_email",
    description: "Write a personalized cold email to a recruiter or hiring manager based on the tailored resume and company research",
    input_schema: {
      type: "object",
      properties: {
        candidate_name: {
          type: "string",
          description: "Full name of the candidate"
        },
        tailored_resume_summary: {
          type: "string",
          description: "A short summary of the tailored resume bullets"
        },
        company_research: {
          type: "object",
          description: "Output from research_company tool"
        },
        role: {
          type: "string",
          description: "The role being applied for"
        }
      },
      required: ["candidate_name", "tailored_resume_summary", "company_research", "role"]
    }
  },
  {
    name: "log_application",
    description: "Save the completed application including tailored bullets and cold email to the database",
    input_schema: {
      type: "object",
      properties: {
        company: {
          type: "string",
          description: "Company name"
        },
        role: {
          type: "string",
          description: "Role applied for"
        },
        cold_email: {
          type: "string",
          description: "The drafted cold email"
        },
        tailored_bullets: {
          type: "array",
          items: { type: "string" },
          description: "List of tailored resume bullet points"
        }
      },
      required: ["company", "role", "cold_email", "tailored_bullets"]
    }
  }
];

module.exports = tools;