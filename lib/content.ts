export const site = {
  name: "Herry Edgar Zapatel Guerrero",
  shortName: "Herry Zapatel",
  role: "Mortgage Credit Operations · Analytics · Finance",
  tagline:
    "Where disciplined banking operations meet data-driven curiosity.",
  email: "cherri30_97@hotmail.com",
  /** Paste your full LinkedIn profile URL; leave empty to hide the button. */
  linkedinUrl: "",
  location: "Lima, Peru",
} as const;

export const about = {
  intro: [
    "I am honest, committed, proactive, and perseverant—comfortable leading myself or collaborating inside high-pressure squads. I hold a Bachelor’s degree in Economics with a strong pull toward finance, administration, and technology.",
    "I am pursuing the CFA Level I charter, building depth in programming and business analytics. In the near term I aim to join an international agility program and a graduate degree to master—and help reshape—the financial industry.",
  ],
  pillars: [
    {
      title: "Execution at scale",
      body: "Mortgage credit workflows across traditional, leads, guild, and branch channels—with precision, speed, and clear ownership.",
    },
    {
      title: "Data as a lever",
      body: "Dashboards, SQL, Power BI, and Excel at an advanced level to turn operational noise into decisions stakeholders trust.",
    },
    {
      title: "Continuous lift",
      body: "CFA track, Data Analytics specialization at PUCP, and hands-on learning in ML, SQL, and Python to compound impact over time.",
    },
  ],
} as const;

export type JourneyItem = {
  period: string;
  title: string;
  org: string;
  location: string;
  summary: string;
  highlights: string[];
};

export const journey: JourneyItem[] = [
  {
    period: "Jan 2024 — Present",
    title: "Mortgage Credit Assistant",
    org: "Banco de Crédito del Perú (BCP)",
    location: "Lima · San Isidro",
    summary:
      "Core operations across Lima 7 (traditional), Lima 5 (leads & guild), and Lima 4 (branch network)—aligning the squad to commercial goals while keeping data tight and processes fast.",
    highlights: [
      "Credit database maintenance, prioritization packs for mortgage centers, and remediation in negative file, misclassification, and loan condition changes (rate, term, payment dates, grace periods).",
      "Reporting with Excel, Power BI, SQL, and PowerPoint; collaboration via MIRO, SharePoint, and Planner; real-time Salesforce reporting for pipeline visibility.",
      "Built an integral dashboard for KPI tracking; structured ADC derivations in the branch channel; launched the “Plan de comunicaciones gremio” initiative for exclusive project benefits.",
    ],
  },
  {
    period: "Jul 2021 — 2024",
    title: "Mortgage Sales Promoter",
    org: "Banco de Crédito del Perú (BCP)",
    location: "Lima",
    summary:
      "Administrative backbone for mortgage promoters—negative file management, classification changes, commission validation, and indicator storytelling for compliance and performance.",
    highlights: [
      "Promoter databases managed with VBA; continuous improvement proposals and cross-team coordination.",
      "Owned the Retenciones Hipotecarias Agencias mailbox—client negotiation, TEA updates in SMEX, payment date changes, results reporting, and improvement cycles.",
      "Commercial clock creation; dynamic VBA template for data management (approved by leadership for rollout).",
    ],
  },
  {
    period: "Mar 2020 — Dec 2020",
    title: "Finance Intern",
    org: "Viettel Peru S.A.C. (Bitel)",
    location: "Lima",
    summary:
      "Finance and administrative support for Sucursal Lima 4—ERP operations, reconciliations, and branch-level procurement coordination.",
    highlights: [
      "Purchases, commissions, operating expenses, honorarios, services, and bank telecrédito entries; bank book, cash book, inventories, and invoice validation.",
      "Administrative purchasing for Lima centro and branches; coordination with drivers; office supplies and cleaning logistics.",
    ],
  },
];

export const education = [
  {
    period: "Feb 2024 — Present",
    title: "Diploma · Data Analytics",
    org: "Pontificia Universidad Católica del Perú (PUCP)",
    detail: "Lima",
  },
  {
    period: "Sep 2022 — Mar 2023",
    title: "PEA · Market Risk Analytics",
    org: "DMC",
    detail: "Lima",
  },
  {
    period: "Aug 2014 — Aug 2019",
    title: "Bachelor’s in Economics",
    org: "Universidad Nacional Pedro Ruiz Gallo",
    detail: "Lambayeque",
  },
] as const;

export const skills = [
  { name: "Power BI", level: "Advanced" },
  { name: "Excel", level: "Advanced" },
  { name: "SQL Server", level: "Proficient" },
  { name: "Python", level: "Proficient" },
  { name: "VBA", level: "Proficient" },
  { name: "Machine Learning", level: "Intermediate" },
  { name: "Financial statement & economic analysis", level: "Intermediate" },
  { name: "R", level: "Beginner" },
] as const;

export const certifications = [
  "Python Developer (2023)",
  "SQL Server for BI Program (2022)",
  "Machine Learning with Python (2022)",
  "Python for Data Science — A2 Capacitaciones (2022)",
  "Essential Linear Algebra for Data Science — Coursera / University of Colorado Boulder (2022)",
  "SQL Specialization (2022)",
  "LivData Summit 2023 — AI advances and applications (Peru & global)",
] as const;

export const portfolioPlaceholders = [
  {
    title: "Mortgage KPI Command Center",
    description:
      "A future case study on the end-to-end dashboarding approach behind branch-channel mortgage operations.",
    href: "#portfolio",
    status: "Case study in progress",
  },
  {
    title: "Credit Ops Automation",
    description:
      "Planned deep-dive on VBA / SQL patterns that reduced manual rework for promoter and assistant workflows.",
    href: "#portfolio",
    status: "Coming soon",
  },
  {
    title: "Risk & Analytics Lab",
    description:
      "A portfolio slot for ML + market risk experiments tied to the CFA and PUCP analytics journey.",
    href: "#portfolio",
    status: "Coming soon",
  },
] as const;
