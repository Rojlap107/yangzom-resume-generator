import type { ResumeData } from "./types";

/**
 * Yangzom's complete base profile — the single source of truth.
 * AI tailoring uses this as the starting point and may only REWORD,
 * REORDER, or DE-EMPHASIZE content. Never fabricate.
 */
export const BASE_PROFILE: ResumeData = {
  contact: {
    name: "Tenzin Yangzom",
    location: "Toronto, ON",
    phone: "647-809-1562",
    email: "yangzom.teny@gmail.com",
    github: "github.com/yangzom-tenzin",
  },

  profileSummary:
    "Detail-oriented analyst with 1.5+ years of experience in data analysis, business operations, and stakeholder communication. " +
    "Proficient in Python, SQL, Tableau, Power BI, and Advanced Excel. " +
    "Built predictive demand models for Bike Share Toronto using Prophet and XGBoost, " +
    "achieving actionable forecasting insights across 500+ stations. " +
    "AWS Certified Cloud Practitioner with a strong foundation in cross-functional collaboration.",

  skills: {
    databases: ["SQL", "MySQL", "Data Warehousing"],
    programming: ["Python", "Pandas", "NumPy", "Facebook Prophet", "XGBoost"],
    visualisation: ["Tableau", "Power BI", "Data Visualization", "Dashboard Design"],
    tools: [
      "Advanced Excel (Pivot Tables, VLOOKUP, XLOOKUP)",
      "AWS Cloud",
      "Jupyter Notebook",
      "Git/GitHub",
      "Microsoft Office Suite",
    ],
    softSkills: [
      "Cross-functional Collaboration",
      "Stakeholder Communication",
      "Attention to Detail",
      "Problem-Solving",
      "Time Management",
    ],
  },

  experience: [
    {
      id: "miniso",
      company: "Miniso",
      role: "Assistant Shift Lead",
      location: "Toronto, ON",
      dateRange: "Oct 2024 - Mar 2026",
      bullets: [
        "Maintained 100% data integrity in inventory and administrative records across 2,000+ SKUs while managing high-volume transactions for corporate auditing and financial reporting",
        "Supervised team members and optimized daily operations, improving process efficiency and ensuring compliance with company policies and standard operating procedures",
        "Developed customer-focused product guides and resolved inquiries, resulting in a 15% increase in customer satisfaction scores",
        "Managed accurate data entry within the POS system and coordinated inventory replenishment, reducing stockouts by 20%",
      ],
    },
    {
      id: "brandglowup",
      company: "Brand Glow Up",
      role: "Business Admin & Sales Intern",
      location: "Toronto, ON",
      dateRange: "Sept 2025 - Dec 2025",
      bullets: [
        "Orchestrated complex scheduling for 50+ client events and managed sensitive case files with strict documentation accuracy and regulatory compliance",
        "Conducted market research and competitive analysis using Excel, delivering actionable insights that supported a 10% improvement in client acquisition strategy",
        "Maintained client case files and ensured 100% documentation accuracy across all administrative processes",
        "Coordinated with cross-functional teams to streamline onboarding workflows and improve service delivery timelines",
      ],
    },
    {
      id: "oeson",
      company: "OESON",
      role: "Business Analyst Intern",
      location: "Remote",
      dateRange: "Nov 2024 - Mar 2025",
      bullets: [
        "Optimized data manipulation processes using Python and Excel to transform and clean 50,000+ records, ensuring data accuracy for downstream analysis",
        "Developed interactive Tableau dashboards to visualize business trends, enabling stakeholders to identify trends and deliver actionable insights",
        "Performed data transformation and cleaning using Pandas and NumPy, reducing data processing time by 30%",
        "Collaborated with cross-functional teams to define KPIs and build automated reporting pipelines",
      ],
    },
    {
      id: "outlier",
      company: "Outlier AI",
      role: "Mathematics Expertise for AI Training, Freelancer",
      location: "Remote",
      dateRange: "Jun 2024 - Oct 2024",
      bullets: [
        "Evaluated and corrected 200+ AI-generated mathematical solutions with 98% accuracy, ensuring high-quality training data for machine learning models",
        "Collaborated with engineering teams to refine evaluation criteria and improve AI model performance benchmarks",
        "Applied advanced mathematical concepts including calculus, linear algebra, and statistics to validate complex problem-solving outputs",
        "Documented evaluation methodologies and quality assurance procedures for team reference",
      ],
    },
    {
      id: "patientcare",
      company: "Patient Care Trust (NGO)",
      role: "Program Manager",
      location: "New Delhi, India",
      dateRange: "Jan 2021 - Apr 2021",
      bullets: [
        "Coordinated healthcare programs across 15 cities involving 40+ doctors and 500+ patients, managing end-to-end project logistics under tight deadline constraints",
        "Designed and maintained program tracking systems using Excel, ensuring real-time visibility into project milestones and resource allocation",
        "Developed standardized reporting templates and presented program outcomes to stakeholders, improving transparency and stakeholder engagement",
        "Managed cross-functional communication between medical teams, donors, and administrative staff to ensure seamless program delivery",
      ],
    },
  ],

  keyProjects: [
    {
      id: "capstone",
      title: "Toronto Bike Ridership Forecasting — Capstone Project",
      description:
        "Engineered predictive demand models for Bike Share Toronto using Facebook Prophet and XGBoost algorithms. " +
        "Analyzed 3 years of ridership data across 500+ stations. " +
        "Designed interactive Power BI dashboards to visualize demand patterns and seasonal trends for transit planning stakeholders.",
      technologies: ["Python", "Facebook Prophet", "XGBoost", "Power BI", "Pandas", "NumPy"],
    },
  ],

  education: [
    {
      id: "humber",
      degree: "Ontario Graduate Certificate in Business Insights and Analysis",
      institution: "Humber Polytechnic",
      year: "Dec 2025",
      gpa: "3.7/4.0 — Dean's Honour List",
    },
    {
      id: "amity",
      degree: "Master of Computer Application (MCA)",
      institution: "Amity University",
      year: "Aug 2023",
      gpa: "3.9/4.0 — Sherig Scholarship Recipient",
    },
    {
      id: "delhi",
      degree: "B.Sc. Honours Mathematics",
      institution: "University of Delhi",
      year: "2020",
    },
  ],

  certifications: [
    {
      id: "aws",
      name: "AWS Certified Cloud Practitioner",
    },
  ],
};
