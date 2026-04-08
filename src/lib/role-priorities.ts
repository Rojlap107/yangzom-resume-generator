import type { RoleType } from "./types";

export interface RolePriority {
  patterns: string[];
  workOrder: string[];
  summaryFocus: string; // guidance text for the AI about what to emphasize
}

export const ROLE_PRIORITIES: Record<RoleType, RolePriority> = {
  ba_da: {
    patterns: [
      "business analyst", "data analyst", "bi analyst",
      "analytics", "reporting analyst", "business intelligence",
    ],
    workOrder: ["oeson", "outlier", "patientcare", "brandglowup", "miniso"],
    summaryFocus: "Emphasize analytics, data skills, Python/SQL/Tableau, and the capstone forecasting project.",
  },
  admin: {
    patterns: [
      "administrative", "admin assistant", "office coordinator",
      "office assistant", "receptionist", "executive assistant",
      "project coordinator", "office manager",
    ],
    workOrder: ["miniso", "brandglowup", "patientcare", "oeson", "outlier"],
    summaryFocus: "Emphasize organizational skills, scheduling, documentation, and team coordination.",
  },
  it_tech: {
    patterns: [
      "it support", "help desk", "technical support",
      "desktop support", "it technician", "saas", "software",
    ],
    workOrder: ["outlier", "oeson", "miniso", "brandglowup", "patientcare"],
    summaryFocus: "Emphasize MCA degree, AWS certification, Python, and technical problem-solving.",
  },
  customer_service: {
    patterns: [
      "customer service", "customer support", "client support",
      "customer success", "customer care", "client success",
    ],
    workOrder: ["miniso", "brandglowup", "patientcare", "oeson", "outlier"],
    summaryFocus: "Emphasize customer interaction, satisfaction metrics, problem resolution, and communication.",
  },
  accounting: {
    patterns: [
      "accounting", "bookkeeper", "accounts payable",
      "accounts receivable", "billing", "finance clerk",
    ],
    workOrder: ["miniso", "oeson", "brandglowup", "patientcare", "outlier"],
    summaryFocus: "Emphasize data integrity, financial reporting, Excel proficiency, and accuracy.",
  },
  data_entry: {
    patterns: [
      "data entry", "data specialist", "data coordinator",
      "ai data", "data quality",
    ],
    workOrder: ["oeson", "miniso", "outlier", "brandglowup", "patientcare"],
    summaryFocus: "Emphasize data accuracy, processing speed, POS/database experience, and attention to detail.",
  },
};

/**
 * Keyword synonym mapping: (JD phrase, find in resume, replace with).
 * Only rewords existing text — never fabricates new experience.
 * If replaceWith is null, the phrase already matches and needs no change.
 */
export const KEYWORD_MAP: [string, string, string | null][] = [
  // Stakeholder / communication
  ["stakeholder management", "coordinating with teams", "stakeholder management"],
  ["stakeholder communication", "cross-functional collaborator", "cross-functional collaborator and stakeholder communicator"],
  ["stakeholder engagement", "coordinating", "engaging stakeholders"],
  // Data / analytics
  ["data-driven insights", "data analysis", "data-driven insights and analysis"],
  ["data-driven decision", "data analysis", "data-driven decision-making"],
  ["actionable insights", "identify trends", "identify trends and deliver actionable insights"],
  ["kpi tracking", "performance metrics", "KPI tracking and reporting"],
  ["kpi", "sales targets", "sales KPI targets"],
  ["metrics", "performance", "performance metrics"],
  ["dashboard", "visualizations", "dashboard visualizations"],
  // Process / operations
  ["process optimization", "optimizing", "process optimization"],
  ["workflow", "operations", "workflow operations"],
  ["sop", "procedures", "standard operating procedures (SOPs)"],
  // Project management
  ["project management", "coordinating", "project coordination and management"],
  ["project coordination", "coordinating", "project coordination"],
  ["deadline management", "deadline constraints", "deadline management"],
  ["timeline management", "deadline constraints", "timeline and deadline management"],
  // Customer / client
  ["client relationship", "client case files", "client relationship management"],
  ["customer experience", "customer feedback", "customer experience optimization"],
  ["crm", "client case files", "client records management (CRM)"],
  // Technical
  ["data visualization", "visualizations", "data visualization"],
  ["data wrangling", "data transformation and cleaning", "data wrangling and transformation"],
  ["etl", "data transformation", "ETL (data transformation)"],
  ["machine learning", "predictive demand models", "predictive modeling / machine learning"],
  ["predictive analytics", "predictive demand models", "predictive analytics"],
  ["statistical analysis", "data analysis", "statistical and data analysis"],
  // Compliance / documentation
  ["quality assurance", "data integrity", "quality assurance and data integrity"],
  // Team / leadership
  ["team leadership", "supervising team members", "team leadership"],
  ["team management", "supervising team members", "team management"],
  // Scheduling / admin
  ["calendar management", "scheduling", "calendar and schedule management"],
];

/**
 * Skills Yangzom actually has — used for matching against JDs.
 */
export const YANGZOM_SKILLS: string[] = [
  "sql", "python", "pandas", "numpy", "tableau", "power bi", "excel",
  "pivot tables", "vlookup", "xlookup", "aws", "cloud", "data visualization",
  "predictive modeling", "facebook prophet", "xgboost", "forecasting",
  "data cleaning", "data transformation", "data analysis", "business analysis",
  "inventory management", "scheduling", "customer service", "data entry",
  "pos", "documentation", "compliance", "reporting",
];

/**
 * Cover letter experience paragraphs per role type — used as templates.
 */
export const EXPERIENCE_PARAGRAPHS: Record<RoleType, string> = {
  ba_da:
    "As a Business Analyst Intern at OESON, I optimized data manipulation processes " +
    "using Python and Excel and developed interactive Tableau visualizations to identify " +
    "business trends. My capstone project at Humber Polytechnic involved engineering " +
    "predictive demand models for Bike Share Toronto using Facebook Prophet and XGBoost " +
    "algorithms, demonstrating my ability to translate complex data into strategic recommendations.",
  admin:
    "As an Assistant Shift Lead at Miniso, I maintained 100% data integrity in inventory " +
    "and administrative records while managing high-volume transactions. At Brand Glow Up, " +
    "I orchestrated complex scheduling for client events and managed sensitive case files " +
    "with strict documentation accuracy and regulatory compliance.",
  it_tech:
    "With a Master of Computer Application and AWS Certified Cloud Practitioner certification, " +
    "I bring a strong technical foundation. At Outlier AI, I evaluated and corrected complex " +
    "AI-generated solutions while collaborating with engineering teams. My expertise in Python, " +
    "SQL, and cloud infrastructure enables me to provide effective technical support.",
  customer_service:
    "As an Assistant Shift Lead at Miniso, I developed customer-focused product guides that " +
    "resulted in a 15% increase in customer satisfaction scores. I excel at resolving issues " +
    "efficiently while maintaining high service standards. At Brand Glow Up, I managed client " +
    "relationships and ensured consistent delivery of high-quality results.",
  accounting:
    "I maintained 100% data integrity in inventory and financial records at Miniso while " +
    "managing high-volume transactions for corporate auditing and financial reporting. " +
    "My advanced proficiency in Excel (Pivot Tables, VLOOKUP) and data analysis tools " +
    "enables me to ensure accuracy in accounting and financial documentation.",
  data_entry:
    "At OESON, I optimized data manipulation processes using Python and Excel to ensure " +
    "data accuracy. As an Assistant Shift Lead at Miniso, I maintained 100% data integrity " +
    "in inventory records and ensured accurate data entry within the POS system. My attention " +
    "to detail and proficiency in data tools make me well-suited for this role.",
};
