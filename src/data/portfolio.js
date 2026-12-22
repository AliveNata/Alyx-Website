export const personalInfo = {
  name: "Alief Akbar",
  nickname: "Aliv",
  title: "Data Engineer & BI Analyst",
  tagline: "Building scalable data pipelines & actionable business insights",
  email: "alivenata@gmail.com",
  github: "https://github.com/AliveNata",
  linkedin: "https://www.linkedin.com/in/alvnts/",
  // Where the recommendations are listed. Recommendations.jsx falls back to
  // this static value when an API-supplied personalInfo lacks the field.
  linkedinRecommendations: "https://www.linkedin.com/in/alvnts/details/recommendations/",
  bio: `Data professional with 7+ years of experience transforming complex data into sharp, actionable business strategies. Specialized in building scalable data pipelines, automating ETL processes, data modeling, and BI reporting that drive real business impact.`,
  // Indonesian bio supplied by the user verbatim (PK-10, option B1). Used by the
  // ID `about` canned topic so an Indonesian bare-topic gets the curated dump
  // instead of RAG. Do not auto-translate or edit: a bio is the owner's own words.
  bioId: `Praktisi data dengan 7+ tahun pengalaman mengubah data kompleks jadi strategi bisnis yang tajam dan actionable. Fokus membangun data pipeline yang scalable, mengotomasi proses ETL, data modeling, dan BI reporting yang berdampak nyata ke bisnis.`,
};

export const skills = {
  "Data Engineering": [
    { name: "PostgreSQL",    icon: "devicon-postgresql-plain colored",       level: 85 },
    { name: "BigQuery",      icon: "devicon-googlecloud-plain colored",       level: 85 },
    { name: "MySQL",         icon: "devicon-mysql-plain colored",             level: 85 },
    { name: "Python",        icon: "devicon-python-plain colored",            level: 90 },
    { name: "Apache Spark",  icon: "devicon-apachespark-plain colored",       level: 75 },
    { name: "Apache Airflow",icon: "devicon-apacheairflow-plain colored",     level: 80 },
    { name: "Hive",          icon: "/icons/hive.svg",                                   level: 75 },
    { name: "dbt",           icon: "/icons/dbt.svg",                                   level: 70 },
    { name: "Kafka",         icon: "devicon-apachekafka-plain colored",                level: 70 },
    { name: "Pandas",        icon: "devicon-pandas-plain colored",                     level: 90 },
    { name: "Scikit-learn",  icon: "devicon-scikitlearn-plain colored",                level: 80 },
    { name: "OpenAI API",    icon: "/icons/openai.svg",                        level: 75 },
  ],
  "BI & Visualization": [
    { name: "Looker",        icon: "/icons/looker.svg",                                level: 90 },
    { name: "Tableau",       icon: "/icons/tableau.svg",                               level: 85 },
    { name: "Power BI",      icon: "/icons/powerbi.svg",                               level: 80 },
    { name: "Matplotlib",    icon: "devicon-matplotlib-plain colored",        level: 85 },
    { name: "Seaborn",       icon: "/icons/seaborn.svg",                       level: 80 },
  ],
  "Web Development": [
    { name: "React",         icon: "devicon-react-original colored",          level: 80 },
    { name: "TypeScript",    icon: "devicon-typescript-plain colored",        level: 75 },
    { name: "JavaScript",    icon: "devicon-javascript-plain colored",        level: 85 },
    { name: "HTML",          icon: "devicon-html5-plain colored",             level: 90 },
    { name: "CSS",           icon: "devicon-css3-plain colored",              level: 85 },
    { name: "Tailwind",      icon: "devicon-tailwindcss-plain colored",       level: 80 },
    { name: "Node.js",       icon: "devicon-nodejs-plain colored",            level: 75 },
    { name: "Express",       icon: "devicon-express-original colored",        level: 70 },
    { name: "Figma",         icon: "devicon-figma-plain colored",             level: 75 },
  ],
  "DevOps & Tools": [
    { name: "Git",           icon: "devicon-git-plain colored",               level: 85 },
    { name: "Docker",        icon: "devicon-docker-plain colored",            level: 70 },
    { name: "GCP",           icon: "devicon-googlecloud-plain colored",       level: 75 },
    { name: "Jupyter",       icon: "devicon-jupyter-plain colored",           level: 90 },
    { name: "VS Code",       icon: "devicon-vscode-plain colored",            level: 90 },
  ],
};

// Pipeline steps with details for interactive display
export const pipelineSteps = [
  {
    label: 'Extract',
    desc: 'Raw Data Sources',
    color: 'cyan',
    details: 'Collecting data from multiple sources including databases, APIs, files, and streaming platforms.',
    tools: ['SQL', 'Python', 'REST APIs', 'Kafka', 'CSV/JSON'],
    example: 'SELECT * FROM transactions\nWHERE created_at >= CURRENT_DATE - 1'
  },
  {
    label: 'Transform',
    desc: 'Clean & Process',
    color: 'purple',
    details: 'Data cleaning, validation, aggregation, and business logic application to ensure quality.',
    tools: ['Pandas', 'Spark', 'dbt', 'SQL', 'Python'],
    example: "df = df.dropna()\ndf['amount'] = df['amount'].astype(float)\ndf = df.groupby('category').agg(...)"
  },
  {
    label: 'Load',
    desc: 'Data Warehouse',
    color: 'green',
    details: 'Loading transformed data into optimized storage for analytics and reporting.',
    tools: ['BigQuery', 'PostgreSQL', 'Snowflake', 'S3', 'Airflow'],
    example: 'to_bigquery(\n  df,\n  table="warehouse.sales",\n  if_exists="append"\n)'
  },
  {
    label: 'Visualize',
    desc: 'Insights & BI',
    color: 'cyan',
    details: 'Building dashboards and reports that turn data into actionable business insights.',
    tools: ['Looker', 'Tableau', 'Power BI', 'Matplotlib', 'Streamlit'],
    example: 'dashboard = Looker()\ndashboard.add_chart(\n  type="line",\n  data=sales_trend\n)'
  },
];

// Projects: image-based cards
export const projects = [
  {
    title: "Sales Analysis Dashboard",
    description: "A dashboard analyzing sales data from a retail store. It includes key metrics such as total sales, top-selling products, and sales trends over time.",
    tech: ["Looker", "BigQuery", "Apache"],
    category: "BI & Analytics",
    image: "https://i.imgur.com/IiNRnsF.jpg",
    github: "https://github.com/AliveNata/Business-Intelligence-Portfolio/tree/main/BI%20Portofolio/Sales%20Analysis%20Dashboard",
    link: "",
  },
  {
    title: "Classification Form Upload",
    description: "A project that user segments based on their provinces behavior using classification clustering by their upload files.",
    tech: ["MySQL 8.0", "React.JS", "Node.JS"],
    category: "Other",
    image: "https://i.imgur.com/aUBBSsZ.jpg",
    github: "https://github.com/AliveNata/Business-Intelligence-Portfolio/tree/main/BI%20Portofolio/Classification%20Form%20Upload",
    link: "",
  },
  {
    title: "NBA Player Stats Data Analysis 2023-2024",
    description: "Consolidates monthly NBA player performance datasets into a single source enriched with game-date details. Enables time-based analysis to evaluate player performance, monitor statistical trends, and support strategic decisions for team management.",
    tech: ["Python (Jupyter)", "PostgreSQL", "Spreadsheet"],
    category: "Data Analysis",
    image: "https://i.imgur.com/rMjzkvp.jpg",
    github: "https://github.com/AliveNata/Business-Intelligence-Portfolio/tree/main/BI%20Portofolio/NBA%20Player%20Stats%20Data%20Analysis%202023-2024",
    link: "",
  },
  {
    title: "eTicketing Web Based (Top Ticket)",
    description: "A web-based eTicketing system that simplifies, secures, and enhances efficiency in ticket sales for both large and small events. Features include automation, QR code validation, analytics dashboard, and payment integration.",
    tech: ["Laravel", "MySQL", "PHP", "CSS"],
    category: "Other",
    image: "https://i.imgur.com/Qcu0x2s.jpg",
    github: "https://github.com",
    link: "https://toptiket.my.id/",
  },
  {
    title: "Send Email Automation Report",
    description: "Automation Report running by Year / Quarter / Month / Week or Daily depending on user needs, then automatically sent to their emails using JS and HTML.",
    tech: ["BigQuery", "AppScript", "JS", "HTML"],
    category: "Automation",
    image: "https://i.imgur.com/mCp90LT.jpg",
    github: "https://github.com/AliveNata/Business-Intelligence-Portfolio/tree/main/BI%20Portofolio/Send%20Email%20Automation%20Report",
    link: "",
  },
  {
    title: "Customer Segmentation Analysis Dashboard",
    description: "A dashboard analyzing Customer Service data from a retail store and conversations between customers and agents. Includes key metrics such as behaviour, unique conversation, top asking chat/product, CRT, and ACHT.",
    tech: ["Looker", "BigQuery", "Apache"],
    category: "BI & Analytics",
    image: "https://i.imgur.com/h4vITnH.jpg",
    github: "https://github.com/AliveNata/Business-Intelligence-Portfolio/tree/main/BI%20Portofolio/Customer%20Segmentation%20Analysis",
    link: "",
  },
  {
    title: "Management Information System Website",
    description: "ARMIS (Andi Rental Management Information System) is a web-based application designed to simplify car rental business management. Includes login, customer & transaction management, vehicle & staff management, and exportable daily reports.",
    tech: ["MySQL", "React.JS", "Node.JS"],
    category: "Other",
    image: "https://i.imgur.com/iKGdhtT.jpeg",
    github: "",
    link: "",
  },
  {
    title: "Web Scraping: Alyx Scraper",
    description: "A realtime web scraping tool that gathers data from news sites, social media, and forums based on user-defined keywords and locations. Fast, automated, and mobile-friendly.",
    tech: ["Python", "Flask", "BeautifulSoup", "Pandas", "JavaScript", "Bootstrap"],
    category: "Data Engineering",
    image: "https://i.imgur.com/WxO61Vf.png",
    github: "",
    link: "https://alivenata.pythonanywhere.com/",
  },
  {
    title: "Internal Web System",
    description: "The HSMP Internal Web System streamlines operational processes and reporting. Features OTP-based user registration, interactive analytics dashboards, Whitelist & Adjustment summaries, data filtering, secure validation, file upload/parsing, and data visualizations.",
    tech: ["MySQL", "HTML", "PHP", "Chart.js", "ChartGeo"],
    category: "Other",
    image: "https://i.imgur.com/KyvK4kM.png",
    github: "",
    link: "https://support-indihome.com/",
  },
];

// Split experiences by IT / Non-IT
export const experiencesIT = [
  {
    role: "Data Engineer Specialist",
    company: "rata.id",
    period: "Mar 2026 - Present",
    location: "Jakarta, Indonesia",
    workType: "Hybrid",
    description: [
      "Developed and maintained the company central data warehouse, consolidating data from multiple systems into one source of truth so Sales, Clinic, Growth, and Customer Care could report from consistent, reliable numbers.",
      "Designed and developed reporting that tracks customer reviews across 28 clinic branches and maps clinic coverage by location, giving marketing and operations clearer insight for service quality and expansion decisions.",
      "Built an analytics pipeline for the channel, turning roughly 1.7 million customer conversations into reporting on agent performance, team workload, and marketing campaign effectiveness.",
      "Automated daily reporting that used to be done by hand and added monitoring that alerts the team to failures automatically, removing repetitive manual work and saving about 3 hours per week while improving reliability.",
      "Set up near real time data replication from the databases to Google BigQuery for a cloud analytics migration, with privacy safeguards that anonymize patient information before it leaves the source.",
    ],
    technologies: ["SQL", "dbt", "BigQuery", "Kafka", "Debezium", "Airflow", "Apache Spark", "Python", "Data Modelling", "GCP"],
  },
  {
    role: "Data Engineer & Reporting Automation",
    company: "Telkomsel Project",
    period: "Sep 2025 - Mar 2026",
    location: "Jakarta, Indonesia",
    workType: "Hybrid",
    description: [
      "Designed and automated end-to-end data pipelines using SQL, Python, Hive, and cronjobs, reducing manual reporting workload and accelerating data processing time by up to 90%.",
      "Developed real-time dashboards in Power BI and Excel with delivering daily, weekly, and monthly insights without manual refresh.",
      "Designed automated email reporting workflows sending PDF/XLSX attachments, saving 20+ hours per week and ensuring stakeholders receive timely business metrics.",
      "Built secure internal web systems (HTML + PHP + MySQL) to streamline data submission, whitelist processing, user role control, OTP email verification, and audit logging.",
    ],
    technologies: ["SQL", "ETL / ELT", "Power BI", "DAX", "Formulation", "Excel", "HTML", "PHP"],
  },
  {
    role: "Senior Data Analyst",
    company: "Telkomsel Project",
    period: "Jul 2025 - Sep 2025",
    location: "Jakarta, Indonesia",
    workType: "Onsite",
    description: [
      "Designed and developed advanced dashboards in Excel and Power BI, integrating Python-based ETL processes for automated data refresh.",
      "Consolidated fragmented datasets into structured, scalable data models to ensure reporting accuracy and consistency across business units.",
      "Optimized complex MySQL queries and data pipelines, improving reporting performance and system reliability.",
      "Delivered strategic daily, weekly, and yearly insights dashboards, empowering stakeholders with data-driven decision-making.",
    ],
    technologies: ["SQL", "ETL / ELT", "Power BI", "DAX", "Excel", "Python", "Data Modelling"],
  },
  {
    role: "Regional Business Intelligence Analyst",
    company: "Intrepid Group Asia",
    period: "Jan 2022 - Oct 2024",
    location: "APAC (Asia Pacific)",
    workType: "Remote",
    description: [
      "Developed and executed regional business intelligence strategies that improved data-driven decision-making efficiency by 35% across multiple departments.",
      "Directed end-to-end BI projects by automating data pipelines and ensuring 99% data accuracy across regional reporting systems.",
      "Partnered with cross-functional teams in 6 countries including Operations, Brand, Finance, Customer Service, and Product to deliver scalable reporting, ad-hoc analyses, and automation solutions.",
      "Designed and deployed interactive dashboards and standardized 50+ KPIs, enabling unified performance tracking and actionable insights.",
      "Engineered and optimized data models that enhanced system scalability and improved query performance by 40%, supporting real-time analytics and reporting reliability.",
    ],
    technologies: ["BigQuery", "AppScript", "Python", "Looker", "Apache", "Spreadsheet", "CRM Tools"],
  },
  {
    role: "Business & Data Analyst",
    company: "Fabelio Projects",
    period: "Dec 2019 - Jan 2022",
    location: "Jakarta, Indonesia",
    workType: "Hybrid",
    description: [
      "Designed end-to-end business data flows and data warehouses aligned with user and business requirements.",
      "Cleaned, transformed, and validated data to ensure accuracy and consistency for analysis.",
      "Conducted data analysis, forecasting, and insight generation to support strategic decisions.",
      "Automated reporting using BigQuery, Google Sheets formulas, and Apps Script for efficiency.",
      "Developed visual dashboards in Looker Studio, Qlik Sense, and Google Sheets for performance tracking.",
      "Integrated third-party data via APIs and Google Analytics to deliver comprehensive business insights.",
    ],
    technologies: ["BigQuery", "AppScript", "Python", "Looker", "Google Analytics", "Spreadsheet"],
  },
  {
    role: "IT Management Information System",
    company: "PT. Suzuki Finance Indonesia",
    period: "Oct 2018 - Dec 2019",
    location: "Jakarta, Indonesia",
    workType: "Onsite",
    description: [
      "Developed and automated system reports using SQL Server queries to ensure accurate and timely data delivery.",
      "Managed data jobs and schedulers to maintain seamless report execution and system reliability.",
      "Translated business requirements into technical solutions, ensuring alignment with stakeholder objectives.",
      "Analyzed key business data and presented insights to the Board of Directors for strategic decision-making.",
    ],
    technologies: ["HTML/CSS", "C++", "SQL Server", "SSRS", "SSIS", "Excel"],
  },
  {
    role: "IT Quality Assurance Manual",
    company: "PT. Suzuki Finance Indonesia",
    period: "Mar 2018 - Oct 2018",
    location: "Jakarta, Indonesia",
    workType: "Onsite",
    description: [
      "Developed comprehensive test plans to evaluate functionality, performance, reliability, stability, and system compatibility.",
      "Conducted proactive quality assurance to prevent bugs, incorrect language usage, truncated text, and formatting errors.",
      "Ensured validated deliverables met all functional, design, and business requirements.",
      "Performed backend database testing in Microsoft SQL, including data validation and trigger verification.",
      "Prepared and delivered detailed testing reports to users, supported UAT processes, and coordinated deployment activities.",
    ],
    technologies: ["SQL Server", "SSMS", "Selenium", "Jira", "Postman", "Excel"],
  },
];

export const experiencesFreelance = [
  {
    role: "Business Intelligence / Web Developer (Vibe Coding)",
    company: "Upwork",
    period: "Oct 2024 - Mar 2026",
    duration: "1 yr 6 mos",
    location: "Remote",
    workType: "Remote",
    projects: ["Andi Rental (Fullstack)", "Toptiket (Web Developer)"],
    description: [
      "Developed automated workflows by embedding Google Forms and Google Sheets with Google Apps Script for data processing",
      "Designed and implemented data visualization metrics with strong focus on UI/UX for clarity and usability",
      "Built and maintained full-stack web applications using React.js (Frontend) and Node.js (Backend)",
      "Designed and developed responsive web applications using Figma for prototyping and PHP for implementation",
      "Managed and optimized relational databases using MySQL and PostgreSQL for efficient data storage and retrieval",
    ],
    highlight: {
      title: "ARMIS (Andi Rental Management Information System)",
      detail: "Developed a car management system using React.js for the front-end and Node.js for the back-end, integrated with Prisma ORM and PostgreSQL for database management.",
    },
    technologies: ["Node.js", "React.js", "MySQL", "PostgreSQL", "Google Apps Script", "PHP", "Figma"],
  },
  {
    role: "Power BI Modeling",
    company: "BlueRock",
    period: "Jan 2026",
    duration: "1 mo",
    location: "Melbourne, Victoria, Australia",
    workType: "Remote",
    description: [
      "Developed data models and dashboards using Power BI",
      "Utilized DAX (Data Analysis Expressions) for advanced data calculations and insights",
    ],
    technologies: ["Power BI", "DAX", "Data Modeling"],
  },
  {
    role: "Full Stack Engineer",
    company: "Kementrian Perhubungan",
    period: "Nov 2024 - Jan 2025",
    duration: "3 mos",
    location: "Jakarta, Indonesia",
    workType: "Remote",
    description: [
      "Developed full-stack web applications using React.js and backend technologies",
      "Built middleware and integrated APIs for system communication",
    ],
    technologies: ["React.js", "Middleware", "API Integration"],
  },
];

export const experiencesNonIT = [
  {
    role: "Social Media Specialist",
    company: "PT Kudo Teknologi Indonesia (KUDO)",
    period: "Feb 2016 - Dec 2017",
    location: "Jakarta, Indonesia",
    workType: "Onsite",
    description: [
      "Handling Agent Issues on Social Media",
      "Escalation to IT Helpdesk Team",
      "Bridge Between Digital Marketing and Users",
    ],
  },
  {
    role: "Customer Loyalty",
    company: "Zalora Indonesia",
    period: "Nov 2014 - Jul 2015",
    location: "Jakarta, Indonesia",
    workType: "Onsite",
    description: [
      "Customer Transaction Support",
      "Logistics Coordination and Follow-up",
      "Customer Engagement and Voucher Distribution",
    ],
  },
  {
    role: "Technician Support 'Apple Service Provider'",
    company: "eStore",
    period: "Jan 2013 - Aug 2013",
    location: "Jakarta, Indonesia",
    workType: "Onsite",
    description: [
      "Technical Support for Apple Devices",
      "Hardware and Software Services",
      "Consultation and Product Reservations",
    ],
  },
  {
    role: "HRIS Staff",
    company: "TVRI Nasional",
    period: "May 2012 - Jul 2012",
    location: "Jakarta, Indonesia",
    workType: "Onsite",
    description: [
      "Employee Data Management with Haermes HRMS",
      "Payroll System Integration",
      "Internship Program Coordination",
    ],
  },
  {
    role: "Waiter",
    company: "Benihana Restaurant",
    period: "Jul 2011 - Mar 2012",
    location: "Jakarta, Indonesia",
    workType: "Onsite",
    description: [
      "Teppan and A la Carte Service",
      "Event Support and Food Running",
      "Order Entry and System Management",
    ],
  },
];

// Awards / Achievements: richer structure with metrics
export const awards = [
  {
    id: 1,
    title: "Data Visualization Expert",
    description: "Created impactful dashboards that improved data accessibility across 5 departments",
    metrics: [
      { icon: "award", text: "Best Dashboard Design" },
      { icon: "building", text: "Intrepid Group Asia" },
      { icon: "medal", text: "Cross-Department Impact" },
    ],
  },
  {
    id: 2,
    title: "Q2 2020 Top Performers",
    description: "Recognized for outstanding contribution in implementing data-driven solutions in Fabelio Projects",
    metrics: [
      { icon: "award", text: "Best Data Initiative 2020" },
      { icon: "building", text: "Fabelio Projects" },
      { icon: "medal", text: "Team Excellence Award" },
    ],
  },
  {
    id: 3,
    title: "Mentoring Formula Class",
    description: "Reduced support requests for formula issues by training teams through a structured Formula Class program",
    metrics: [
      { icon: "award", text: "Formula Class Initiatives" },
      { icon: "building", text: "Fabelio Projects" },
      { icon: "medal", text: "Internal Team Impact" },
    ],
  },
];

export const certificates = [
  {
    id: 1,
    title: "R Fundamental for Data Science",
    description: "Professional certification in R for Data Science",
    issuer: "DQLab",
    date: "2021",
    link: "https://academy.dqlab.id/certificate/pdf/DQLABINTR1WKRBWW",
  },
  {
    id: 2,
    title: "Basic Data Visualization using Google Sheet",
    description: "Basic Formula techniques for data visualization for analysis and business intelligence applications",
    issuer: "Glints",
    date: "2020",
    link: "https://glints-dashboard.s3.ap-southeast-1.amazonaws.com/expert-class-certificates/alief-akbar-online-glintsexpertclass-data-visualization-series-i-basic-data-visualization-using-google-sheet-certificate-20200823-060000.pdf",
  },
  {
    id: 3,
    title: "Python Fundamental for Data Science",
    description: "Professional certification in Python for Data Science",
    issuer: "DQLab",
    date: "2021",
    link: "https://academy.dqlab.id/",
  },
];

// LinkedIn recommendations (received), verbatim. Spelling and casing are the
// recommenders' own (e.g. "verry", "Skill full", "everytask") and must stay as
// written: these are quotes, not our copy. ASCII-normalized (straight quotes).
// Multi-paragraph quotes keep their breaks via \n\n. `relationship` is not shown
// on the card face; it feeds the card and avatar aria context. Order is
// strongest/most senior first. Photos live in public/recommendations/.
//
// The live list is the recommendations table, edited in Admin. This array
// seeds that table once (`npm run seed -- recommendations`) and is what the
// site shows when the API is down. Add new ones in Admin, not here.
export const recommendations = [
  {
    name: "Bui Mai Thuong",
    title: "Regional BI Reporting & Analytics Manager",
    relationship: "Managed Alief directly",
    photo: "/recommendations/bui-mai-thuong.jpg",
    linkedinUrl: "https://www.linkedin.com/in/bui-mai-thuong-59877643/",
    quote: "I am pleased to write this recommendation for my staff, Alief, who worked with me for 1.5 years. During that time, Alief consistently demonstrated a high level of diligence, patience, and attention to detail, qualities that make him especially well-suited for roles requiring precision and focus.\n\nAlief is highly disciplined and excels in environments with clear rules or Standard Operating Procedures (SOPs). When given structured guidelines, he follows them flawlessly and ensures that his work meets the highest standards.\n\nHe is also very skilled in using Microsoft tools, particularly Excel. Alief is not only proficient in the technical aspects of Excel, but he also applies his creativity to build solutions that support various user needs efficiently. His ability to utilize Excel in practical and innovative ways has been a great benefit to our team and operations.\n\nIn addition to his individual strengths, Alief is a great team player. He is always supportive of his colleagues and willingly offers help whenever needed. His dedication to meeting deadlines and his consistent effort to deliver results make him a valuable asset to any team.\n\nI have full confidence in Alief's ability to contribute meaningfully in any organization, particularly in roles that demand patience, discipline, technical skill, and attention to detail.\n\nPlease feel free to contact me if you require further information.",
  },
  {
    name: "Denny Ferdiansyah",
    title: "AI Engineer, LLM & Agentic Systems | Lead AI Engineer | Go, TypeScript, Python | Claude API, RAG, MCP, Multi-Agent | 13+ yrs",
    relationship: "Was Alief's client",
    photo: "/recommendations/denny-ferdiansyah.webp",
    linkedinUrl: "",
    quote: "I worked with Alief when we had an issue with our Power BI reports.\nHe found the root cause quickly and fixed it without disrupting the team's work. He also explained what went wrong and what he changed, so we could maintain it ourselves afterwards.\n\nAlief knows Power BI well, communicates clearly and is easy to work with. I'd recommend him to anyone who needs help with Power BI or data reporting.",
  },
  {
    name: "June Nhi Ha",
    title: "AI Product Owner | PMI-CPMAI | Responsible AI | Data Governance",
    relationship: "Worked with Alief on the same team",
    photo: "/recommendations/june-nhi-ha.jpg",
    linkedinUrl: "https://www.linkedin.com/in/june-nhi-ha/",
    quote: "I had the pleasure of working with Alief at Intrepid for almost three years, where we were both BI Analysts. Alief is a hardworking and dependable teammate who is always willing to go the extra mile. He is incredibly supportive, friendly, and someone you can always count on when collaboration is needed.\n\nWhat I particularly appreciate about Alief is his positive attitude and his willingness to take on additional responsibilities whenever the team needs support. Beyond his strong work ethic, he is also a kind and thoughtful person who contributes greatly to a positive team environment.\n\nI'm grateful to have worked alongside him and would highly recommend Alief to any team looking for a dedicated and collaborative professional.",
  },
  {
    name: "Bella Belinda",
    title: "Business Intelligence | Data Analyst | MBA Candidate",
    relationship: "Worked with Alief on the same team",
    photo: "/recommendations/bella-belinda.jpg",
    linkedinUrl: "https://www.linkedin.com/in/bellabelinda/",
    quote: "I had pleasure to work with Alief for more than 2 years in Intrepid as BI Analyst. We collaborated closely as the only analysts from ID in the several projects and I'm impressed with his problem solving skill and how he improved our team's workflow and results. He has a firm technical skills and curiosity to explore them.\n\nAlief is not only a reliable and skilled professional, but also someone who brings positivity and a growth mindset to the team. I would highly recommend Alief for any role requiring data analysis, data engineering, and strategic thinking.",
  },
  {
    name: "Ramadhina Putri Permatasari",
    title: "Business Intelligence & Analytics Engineer with 5 YOE | BI, E-Commerce, Data Automation & ETL Pipelines",
    relationship: "Worked with Alief but on different teams",
    photo: "/recommendations/ramadhina-putri-permatasari.webp",
    linkedinUrl: "https://www.linkedin.com/in/ramadhinaps/",
    quote: "Alief is very sharp, reliable, and always ready to turn messy data into worthy insights. He's the kind of Business Intelligence Analyst who doesn't just read numbers, he understands them. It was always a joy to collaborate with him, full of energy, solution-focused, and genuinely fun to work with.\n\nIf you're looking for a data pro who's smart, sharp, and super easy to vibe with, Alief is your person.",
  },
  {
    name: "Trang Dang",
    title: "",
    relationship: "Worked with Alief on the same team",
    photo: "/recommendations/trang-dang.jpg",
    linkedinUrl: "https://www.linkedin.com/in/trangdg/",
    quote: "I had the chance to work with Alief and was always impressed by his hard work and supportive attitude. He's the kind of person who shows up, takes initiative, and never hesitates to help others even with tasks outside of his direct responsibilities.\n\nOn top of that, he has a solid analytical mindset, pays attention to detail, and always tries to understand the business context behind the data. Working with him is both efficient and enjoyable. he's the kind of teammate any team would be lucky to have",
  },
  {
    name: "Nina Nurfitriana",
    title: "Business Development - Property Relation Specialist @ VIVERE Group",
    relationship: "Worked with Alief on the same team",
    photo: "/recommendations/nina-nurfitriana.jpg",
    linkedinUrl: "https://www.linkedin.com/in/nina-nurfitriana-a3180762/",
    quote: "Alief very dedicated to his Job. He's able to deliver everytask on time, detail oriented and have a great skill on analyzing data.",
  },
  {
    name: "Raden Aryadillah",
    title: "EV Charging Infrastructure Specialist | Business Development & Operations",
    relationship: "Was senior to Alief but did not manage directly",
    photo: "/recommendations/raden-aryadillah.webp",
    linkedinUrl: "https://www.linkedin.com/in/raden-aryadillah-9a320581/",
    quote: "He's verry expertise in data processing & analysis. Skill full in Ms Excel or data systems.\nVerry nice person, nice attitude, and verry helpful each other.",
  },
];

// Dynamic knowledge generators (single source of truth)
const _fmtExp = (list, label) => list.length
  ? `${label}:\n` + list.map((e, i) => `${i + 1}. ${e.role} | ${e.company} | Period: ${e.period} | ${e.description[0]}`).join('\n')
  : ''

// Indonesian variant of _fmtExp (PK-10): same data, only the "Period" field
// label is translated. The section label is passed in by the caller.
const _fmtExpId = (list, label) => list.length
  ? `${label}:\n` + list.map((e, i) => `${i + 1}. ${e.role} | ${e.company} | Periode: ${e.period} | ${e.description[0]}`).join('\n')
  : ''

const _fmtProjects = (list) => list
  .map(p => `- **${p.title}**: ${p.description}`)
  .join('\n')

const _fmtAwards = (list) => list
  .map(a => `- **${a.title}**: ${a.description} [${a.metrics.map(m => m.text).join(', ')}]`)
  .join('\n')

const _fmtCerts = (list) => list
  .map(c => `- **${c.title}** (${c.issuer}, ${c.date}): ${c.description}`)
  .join('\n')

// Chatbot knowledge base
export const chatbotKnowledge = {
  greeting: "Hi! I'm Alyx, Alief's AI Assistant. I can help you learn more about Alief Akbar.",
  topics: {
    skills: `${personalInfo.name} specializes in Data Engineering, Data Analytics, and Business Intelligence. His tech stack:\n` +
      Object.entries(skills).map(([cat, items]) =>
        `- **${cat}**: ${items.map(s => s.name).join(', ')}`
      ).join('\n') +
      `\nHe has 7+ years of hands-on experience. Note: Alief focuses on data engineering and analytics, he is not positioned as an AI/ML Engineer.`,

    experience: `Alief has 7+ years of professional experience. His current job is **${experiencesIT[0]?.role} at ${experiencesIT[0]?.company}** (${experiencesIT[0]?.period}).

${_fmtExp(experiencesIT, 'IT Experience')}

${_fmtExp(experiencesFreelance, 'Freelance Experience')}

${_fmtExp(experiencesNonIT, 'Non-IT Experience')}`,

    projects: `Some of ${personalInfo.name}'s notable projects:\n${_fmtProjects(projects)}\nCheck out more on his GitHub: ${personalInfo.github}`,

    contact: `You can reach ${personalInfo.name} through:\n- **Email**: ${personalInfo.email}\n- **LinkedIn**: ${personalInfo.linkedin}\n- **GitHub**: ${personalInfo.github}\nHe's open to freelance projects and full-time opportunities in Data Engineering and Business Intelligence!`,

    availability: `${personalInfo.name} is currently open to:\n- Full-time Data Engineer / Data Analyst / BI Analyst positions\n- Freelance data pipeline, data modeling, and analytics projects\n- BI dashboarding and reporting automation engagements\n- Freelance web app and mobile app builds\nFeel free to reach out via email at ${personalInfo.email}`,

    awards: `Alief's achievements and recognition:\n${_fmtAwards(awards)}`,

    certificates: `Alief's certifications:\n${_fmtCerts(certificates)}`,

    about: `${personalInfo.name} (${personalInfo.nickname}) is a ${personalInfo.title}. ${personalInfo.bio}`,
  },
  // Indonesian canned topics (PK-10). Same 8 keys, same portfolio data, same
  // bullet/bold structure so renderMarkdown + toAscii behave identically to the
  // English dump. Only the prose glue is in Indonesian; interpolated data (skill
  // names, companies, projects, dates, email, links) stays verbatim. No facts are
  // added or changed vs the English `topics` above.
  topicsId: {
    skills: `${personalInfo.name} berfokus di Data Engineering, Data Analytics, dan Business Intelligence. Tech stack-nya:\n` +
      Object.entries(skills).map(([cat, items]) =>
        `- **${cat}**: ${items.map(s => s.name).join(', ')}`
      ).join('\n') +
      `\nDia punya 7+ tahun pengalaman langsung. Catatan: Alief fokus ke data engineering dan analytics, bukan diposisikan sebagai AI/ML Engineer.`,

    experience: `Alief punya 7+ tahun pengalaman profesional. Saat ini dia bekerja sebagai **${experiencesIT[0]?.role} di ${experiencesIT[0]?.company}** (${experiencesIT[0]?.period}).

${_fmtExpId(experiencesIT, 'Pengalaman IT')}

${_fmtExpId(experiencesFreelance, 'Pengalaman Freelance')}

${_fmtExpId(experiencesNonIT, 'Pengalaman Non-IT')}`,

    projects: `Beberapa proyek ${personalInfo.name} yang menonjol:\n${_fmtProjects(projects)}\nLihat selengkapnya di GitHub-nya: ${personalInfo.github}`,

    contact: `Kamu bisa menghubungi ${personalInfo.name} lewat:\n- **Email**: ${personalInfo.email}\n- **LinkedIn**: ${personalInfo.linkedin}\n- **GitHub**: ${personalInfo.github}\nDia terbuka untuk proyek freelance dan peluang full-time di bidang Data Engineering dan Business Intelligence!`,

    availability: `${personalInfo.name} saat ini terbuka untuk:\n- Posisi full-time Data Engineer / Data Analyst / BI Analyst\n- Proyek freelance data pipeline, data modeling, dan analytics\n- Pekerjaan BI dashboarding dan otomasi reporting\n- Proyek freelance pembuatan web app dan mobile app\nSilakan hubungi lewat email di ${personalInfo.email}`,

    awards: `Pencapaian dan penghargaan Alief:\n${_fmtAwards(awards)}`,

    certificates: `Sertifikasi Alief:\n${_fmtCerts(certificates)}`,

    about: `${personalInfo.name} (${personalInfo.nickname}) adalah ${personalInfo.title}. ${personalInfo.bioId}`,
  },
  suggestedQuestions: [
    "What are Alief's main skills?",
    "Tell me about his experience",
    "What projects has he built?",
    "How can I contact him?",
    "Is he available for hire?",
  ],
  suggestedQuestionsTree: [
    {
      question: "What are Alief's key skills in data analysis?",
      answer:
        "Alief is proficient in data analysis tools like Python, SQL, BigQuery, and various BI platforms. He also has experience with web development technologies.",
      followUps: [
        {
          question: "Tell me more about Python skills",
          answer:
            "Alief has used Python for data cleaning, automation, and visualization with libraries like pandas, matplotlib, and seaborn.",
          followUps: [
            {
              question: "What Python libraries does he use?",
              answer:
                "Alief primarily uses pandas for data manipulation, matplotlib and seaborn for visualization, and scikit-learn for predictive analytics and data modeling tasks.",
            },
          ],
        },
        {
          question: "What BI platforms does Alief use?",
          answer:
            "He works with Looker, Tableau, Power BI, and Google Data Studio for creating interactive dashboards and reports.",
        },
      ],
    },
    {
      question: "Tell me about Alief's experience with BI tools",
      answer:
        "Alief has extensive experience working with BI tools such as Looker, BigQuery, and Apache projects, delivering dashboards and reports for business insights.",
      followUps: [
        {
          question: "What kind of dashboards has he built?",
          answer:
            "He has built sales performance dashboards, customer analytics dashboards, and operational KPI tracking systems.",
        },
      ],
    },
    {
      question: "What kind of projects has Alief worked on?",
      answer:
        "Alief has worked on projects like automated data pipelines, sales analysis dashboards, customer segmentation analysis, and real-time web scraping tools.",
      followUps: [
        {
          question: "Tell me about the data pipeline project",
          answer:
            "Alief built an automated ETL pipeline processing 10M+ records daily using Apache Airflow and BigQuery, with staging, ODS, DWH and Data Mart layered architecture.",
        },
      ],
    },
    {
      question: "Is Alief available for freelance work?",
      answer:
        "Yes, Alief is available for freelance work and collaborations. You can contact him via email at alivenata@gmail.com.",
      followUps: [
        {
          question: "What type of work is he looking for?",
          answer:
            "Alief is interested in data analysis, BI development, and web development projects, both remote and on-site opportunities.",
        },
      ],
    },
    {
      question: "Let's play some games!",
      answer: "Great! Which game would you like to play? Choose one:",
      followUps: [
        {
          question: "Fun Riddles",
          answer:
            "Let's test your riddle-solving skills! Choose a difficulty: Easy, Medium, or Hard?",
          followUps: [
            {
              question: "Easy Riddles",
              answer:
                "Alright, choose your riddle: Question 1, Question 2, or Question 3?",
              followUps: [
                {
                  question: "Question 1: What always comes but never arrives?",
                  answer:
                    "Here's a tricky one for you! Below are the available answers:",
                  followUps: [
                    { question: "Tomorrow", answer: "Correct! Tomorrow always comes but never arrives." },
                    { question: "Today", answer: "Close, but not quite! Try again." },
                    { question: "Next week", answer: "Not quite. Try again!" },
                  ],
                },
                {
                  question: "Question 2: What has keys but can't open locks?",
                  answer: "What do you think it is? Below are the available answers:",
                  followUps: [
                    { question: "A piano", answer: "Correct! A piano has keys but can't open locks." },
                    { question: "A car", answer: "Not quite. Try again!" },
                    { question: "A computer", answer: "Close, but not the right answer. Try again!" },
                  ],
                },
                {
                  question: "Question 3: I am tall when I am young, and short when I am old. What am I?",
                  answer: "Try to solve this riddle, below are the available answers:",
                  followUps: [
                    { question: "A candle", answer: "Correct! A candle is tall when it's young and short when it's old." },
                    { question: "A tree", answer: "Close, but that's not correct. Try again!" },
                    { question: "A person", answer: "Not correct, try again!" },
                  ],
                },
              ],
            },
            {
              question: "Medium Riddles",
              answer:
                "Now, a medium difficulty! Choose your riddle: Question 1, Question 2, or Question 3?",
              followUps: [
                {
                  question: "Question 1: The more you take, the more you leave behind. What am I?",
                  answer: "Here's a tricky one! Below are the available answers:",
                  followUps: [
                    { question: "Footsteps", answer: "Correct! The more footsteps you take, the more you leave behind." },
                    { question: "Time", answer: "Not quite. Try again!" },
                    { question: "Memories", answer: "That's a creative guess, but not quite. Try again!" },
                  ],
                },
                {
                  question: "Question 2: What comes once in a minute, twice in a moment, but never in a thousand years?",
                  answer: "Think you can solve this riddle? Below are the available answers:",
                  followUps: [
                    { question: "The letter M", answer: "Correct! The letter M appears once in a minute, twice in a moment." },
                    { question: "Time", answer: "Not quite. Try again!" },
                    { question: "Eternity", answer: "That's not correct. Try again!" },
                  ],
                },
                {
                  question: "Question 3: What has a heart that doesn't beat?",
                  answer: "Think you know this one? Below are the available answers:",
                  followUps: [
                    { question: "An artichoke", answer: "Correct! An artichoke has a heart but it doesn't beat." },
                    { question: "A clock", answer: "Not correct. Try again!" },
                    { question: "A tree", answer: "That's incorrect. Try again!" },
                  ],
                },
              ],
            },
            {
              question: "Hard Riddles",
              answer:
                "Here's a tough one. Choose your riddle: Question 1, Question 2, or Question 3?",
              followUps: [
                {
                  question: "Question 1: I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?",
                  answer: "Think you can crack this one? Below are the available answers:",
                  followUps: [
                    { question: "An echo", answer: "Correct! An echo speaks without a mouth and hears without ears." },
                    { question: "A shadow", answer: "Not quite! Try again." },
                    { question: "A ghost", answer: "Close, but try again!" },
                  ],
                },
                {
                  question: "Question 2: I can be cracked, I can be made, I can be told, I can be played. What am I?",
                  answer: "Can you guess what can be cracked, made, told, and played?",
                  followUps: [
                    { question: "A joke", answer: "Correct! A joke can be cracked, made, told, and played." },
                    { question: "A puzzle", answer: "Not quite, try again!" },
                    { question: "A secret", answer: "Close, but try again!" },
                  ],
                },
                {
                  question: "Question 3: The person who makes it, sells it. The person who buys it, never uses it. The person who uses it, never knows they're using it. What is it?",
                  answer: "Take a guess, below are the available answers:",
                  followUps: [
                    { question: "A coffin", answer: "Correct! A coffin is made, sold, and used by someone who never knows they're using it." },
                    { question: "A bed", answer: "Not correct. Try again!" },
                    { question: "A chair", answer: "That's incorrect, try again!" },
                  ],
                },
              ],
            },
          ],
        },
        {
          question: "Interactive story",
          answer:
            "Awesome! Choose your adventure! Which story would you like to explore?",
          followUps: [
            {
              question: "The Forest Adventure",
              answer:
                "You are Aerin, a young traveler seeking answers. The forest whispers your name. Do you go left into the foggy darkness or right into the golden light?",
              followUps: [
                {
                  question: "Go left",
                  answer: "You enter the foggy path. Soon, a glowing cave appears. Do you explore the cave or walk past it?",
                  followUps: [
                    {
                      question: "Explore the cave",
                      answer: "Inside the cave, you meet Thornal, a small ancient dragon. He asks why you're here. Do you tell him the truth or lie?",
                      followUps: [
                        {
                          question: "Tell the truth",
                          answer: "Thornal senses your sincerity and offers you the Amber of Memory. With it, you see visions of your father's past. Do you accept the vision or resist?",
                          followUps: [
                            { question: "Accept", answer: "You learn your father helped protect this forest. Thornal opens a secret passage leading deeper into the forest.", ending: "Guardian's Awakening - You gain ancient knowledge and take your father's place as the protector of Elnar.", endingType: "Best Ending" },
                            { question: "Resist", answer: "The vision fades. Thornal grows disappointed. The cave darkens and you're gently pushed outside.", ending: "Missed Destiny - You survive, but the forest's secrets remain locked away.", endingType: "Bittersweet Ending" },
                          ],
                        },
                        { question: "Lie", answer: "Thornal growls. He transforms into your greatest fear. You flee the cave, shaken.", ending: "Rejected by the Forest - Your dishonesty leads you away from the path of truth and power.", endingType: "Tragic Ending" },
                      ],
                    },
                    {
                      question: "Walk past it",
                      answer: "You find a mysterious hut. An old hermit invites you in and offers tea that reveals your destiny. Do you drink it?",
                      followUps: [
                        { question: "Drink", answer: "You see your future as the guardian of the forest. You awaken with a totem of power.", ending: "Visionary Future - You embrace your calling and the forest grants you its blessing.", endingType: "Neutral Ending" },
                        { question: "Refuse", answer: "The hermit vanishes. The hut is now empty. You move on, feeling unsure but determined.", ending: "Wanderer's Road - Without guidance, you forge your own uncertain but brave path.", endingType: "Bittersweet Ending" },
                      ],
                    },
                  ],
                },
                {
                  question: "Go right",
                  answer: "You walk along a golden trail and meet a magical fox. It speaks: 'I can show you your destiny, if you trust me.' Do you follow the fox or ignore it?",
                  followUps: [
                    {
                      question: "Follow the fox",
                      answer: "The fox brings you to the Spirit Tree. It asks if you wish to inherit your family's forgotten duty. Do you accept?",
                      followUps: [
                        { question: "Accept", answer: "You gain the Mark of the Forest. The animals begin to follow your lead. A portal opens to an ancient sanctuary.", ending: "Nature's Chosen - You become a living legend, a bridge between mankind and the wild.", endingType: "Best Ending" },
                        { question: "Decline", answer: "The fox disappears into the mist. You're left to find your own path, now more difficult.", ending: "Fated to Stray - You deny your role and wander endlessly in the woods of forgotten purpose.", endingType: "Bittersweet Ending" },
                      ],
                    },
                    {
                      question: "Ignore",
                      answer: "The path vanishes beneath your feet and you fall into a hidden glade. There's a statue of your younger self. Do you touch it?",
                      followUps: [
                        { question: "Touch", answer: "Memories flood your mind. You remember why you entered the forest: to heal. A new trail opens.", ending: "Inner Healing - Through courage and memory, you find peace and your way home.", endingType: "Neutral Ending" },
                        { question: "Step back", answer: "The glade begins to collapse. You must flee or be trapped forever.", ending: "Forest's Judgment - You rejected reflection. The forest swallows its secrets... and you.", endingType: "Tragic Ending" },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              question: "The Haunted Mansion",
              answer:
                "You are Elise Caldwell, a curious archaeologist drawn to the cursed Windmere Mansion. The main door creaks open. Do you go inside or look around outside?",
              followUps: [
                {
                  question: "Enter the mansion",
                  answer: "You step into the dim foyer. Two doors await: one red, one blue. Which do you choose?",
                  followUps: [
                    {
                      question: "Choose the red door",
                      answer: "You enter a hall of mirrors. One mirror reflects you as an old woman. Do you approach it or try to break it?",
                      followUps: [
                        {
                          question: "Approach the mirror",
                          answer: "The mirror whispers secrets of your bloodline and offers to show you your fate. Do you accept or refuse?",
                          followUps: [
                            { question: "Accept", answer: "You see your future as the next heir of Windmere. The mirror shatters and a door opens to the family crypt.", ending: "Legacy Restored - You embrace your ancestry and become the protector of Windmere's secrets.", endingType: "Neutral Ending" },
                            { question: "Refuse", answer: "You step back, and the mirror fogs over. The room darkens, and you're left questioning your path.", ending: "Faded Truth - You survive the night, but leave with more questions than answers.", endingType: "Bittersweet Ending" },
                          ],
                        },
                        { question: "Break the mirror", answer: "The shards scream as a ghostly figure is released. You flee down a hidden stairway.", ending: "Accidental Awakening - You unleash a trapped spirit and barely escape. The curse continues.", endingType: "Tragic Ending" },
                      ],
                    },
                  ],
                },
                {
                  question: "Look for clues outside",
                  answer: "You circle the mansion and find a garden maze. A stone statue of a child beckons. Do you follow it or search elsewhere?",
                  followUps: [
                    {
                      question: "Follow the child",
                      answer: "The child leads you to a hidden gazebo. A spectral journal lies open. Do you read it?",
                      followUps: [
                        { question: "Read the journal", answer: "It reveals the mansion was a prison for spirits. You're offered the role of keeper.", ending: "Spirit Keeper - You remain to guide lost souls and watch over Windmere forever.", endingType: "Tragic Ending" },
                        { question: "Close the journal", answer: "The gazebo collapses. You run, but the memory of the mansion haunts you.", ending: "Refused the Call - You flee with your life, but the spirits remain unrested.", endingType: "Neutral Ending" },
                      ],
                    },
                    { question: "Search elsewhere", answer: "You find a grave with your family name. Thunder cracks. The mansion's shadow looms.", ending: "Bloodline Buried - You turn away from your heritage and miss your one chance at truth.", endingType: "Neutral Ending" },
                  ],
                },
              ],
            },
            {
              question: "The Desert Trek",
              answer:
                "You are Rafi Amari, a scholar crossing the Nahar desert to find ruins tied to your missing father. Ahead is a shimmering oasis and a shaded rock with carvings. Where do you go?",
              followUps: [
                {
                  question: "Head to the oasis",
                  answer: "The oasis is real. A woman named Zarah greets you, saying she knew your father. She offers water in exchange for a memory. Do you accept?",
                  followUps: [
                    {
                      question: "Accept the deal",
                      answer: "You give up a childhood memory and gain a map of the stars. Do you follow the map or rest for the night?",
                      followUps: [
                        { question: "Follow the map", answer: "You discover the hidden ruins beneath the sand and awaken ancient machines.", ending: "Ruins of Truth - Your sacrifice leads to the lost city's rediscovery and your father's journal.", endingType: "Tragic Ending" },
                        { question: "Rest for the night", answer: "You awaken to find the map gone and the oasis vanished. Only the sand remains.", ending: "Lost Opportunity - The moment passed, and with it, the path to truth.", endingType: "Tragic Ending" },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              question: "Crimson Vow: The Mafia Saga",
              answer:
                "You are Nata Goricx, a feared yet respected Mafia Capo in Caelus. One night at your casino, you meet a mysterious woman named Yupi Coklat. She's smart, deadly, and from a rival gang. Do you confront her or invite her for a private game?",
              followUps: [
                {
                  question: "Invite her for a private game",
                  answer: "She agrees. As you play poker, your chemistry grows. She hints at a past involving a dead sibling. Do you open up about your own past or stay silent?",
                  followUps: [
                    {
                      question: "Open up",
                      answer: "You tell her about your rise, and how you once killed your own cousin for betraying the family.",
                      followUps: [
                        {
                          question: "Ask about her brother",
                          answer: "She reveals her brother was killed by someone wearing your gang's crest. Do you offer to investigate?",
                          followUps: [
                            {
                              question: "Offer to investigate",
                              answer: "You task your enforcer to quietly investigate. Days later, the killer is revealed: your right-hand man. Do you execute him or exile him?",
                              followUps: [
                                {
                                  question: "Execute him",
                                  answer: "Blood spills on the floor of the garage. Yupi watches, conflicted. You tell her, 'I did this for us.'",
                                  followUps: [
                                    {
                                      question: "Propose a truce to her gang",
                                      answer: "You and Yupi meet her gang leaders in Bluebay. Talks are tense. Do you offer a business deal or marriage alliance?",
                                      followUps: [
                                        {
                                          question: "Business deal",
                                          answer: "The truce holds, but tensions remain. However, you and Yupi grow closer in secret.",
                                          followUps: [
                                            {
                                              question: "Reveal the relationship publicly",
                                              answer: "It shocks both gangs, but earns unexpected respect.",
                                              followUps: [
                                                { question: "The Wedding at the Vineyard", answer: "Months later, after bloodshed and betrayal, Nata and Yupi stand under a flowered arch in a Tuscan-style vineyard. The guests: family, mafia, gang leaders. A toast is made. The city watches silently. Peace? Or pause?", ending: "Crimson Vow: Love ends the war, but peace in Caelus is always temporary.", endingType: "Best Ending" },
                                              ],
                                            },
                                          ],
                                        },
                                        {
                                          question: "Marriage alliance",
                                          answer: "Yupi hesitates, unsure if this is love or politics. Do you give her time or insist?",
                                          followUps: [
                                            {
                                              question: "Give her time",
                                              answer: "She returns days later and kisses you. 'Let's do this together.'",
                                              followUps: [
                                                { question: "The Wedding at the Vineyard", answer: "Months later, after bloodshed and betrayal, Nata and Yupi stand under a flowered arch in a Tuscan-style vineyard. The guests: family, mafia, gang leaders. A toast is made. The city watches silently. Peace? Or pause?", ending: "Crimson Vow: Love ends the war, but peace in Caelus is always temporary.", endingType: "Best Ending" },
                                              ],
                                            },
                                            { question: "Insist now", answer: "She vanishes. Rumors spread she returned to Sweet Venom leadership.", ending: "Cracked Vow: You tried to force fate. She won't be owned.", endingType: "Tragic Ending" },
                                          ],
                                        },
                                      ],
                                    },
                                  ],
                                },
                                {
                                  question: "Exile him",
                                  answer: "He vows revenge. Days later, a hit is made on Yupi's life. She survives. Do you track him down or lie to Yupi?",
                                  followUps: [
                                    {
                                      question: "Track him down",
                                      answer: "You find him working with a rival gang. You eliminate him, ending the threat.",
                                      next: { question: "The Wedding at the Vineyard", answer: "Months later, after bloodshed and betrayal, Nata and Yupi stand under a flowered arch in a Tuscan-style vineyard. The guests: family, mafia, gang leaders. A toast is made. The city watches silently. Peace? Or pause?", ending: "Crimson Vow: Love ends the war, but peace in Caelus is always temporary.", endingType: "Best Ending" },
                                    },
                                    { question: "Lie to Yupi", answer: "She discovers the truth and walks away. 'We built this on a lie.'", ending: "Love Lost: A kingdom built on secrets cannot stand.", endingType: "Tragic Ending" },
                                  ],
                                },
                              ],
                            },
                            { question: "Tell her to move on", answer: "She leaves the room silently. Days later, you're ambushed by her gang in Bluebay.", ending: "Betrayed Heart: You lose both love and territory in a single night.", endingType: "Tragic Ending" },
                          ],
                        },
                        { question: "Change the subject", answer: "You share drinks. Tension remains, but the chemistry is undeniable. Later, you kiss under the casino lights.", ending: "Dangerous Desire: Your love blooms, but the truth still lurks beneath.", endingType: "Neutral Ending" },
                      ],
                    },
                    { question: "Stay silent", answer: "She respects your silence. Before leaving, she whispers: 'I see pain behind your eyes.'", ending: "Silent Bond: Trust begins to grow, slowly but dangerously.", endingType: "Bittersweet Ending" },
                  ],
                },
                {
                  question: "Confront her about her gang",
                  answer: "She smiles coldly. 'You think only you rule this city?' She pulls out a hidden blade. Do you fight or disarm her?",
                  followUps: [
                    {
                      question: "Disarm her",
                      answer: "You grab her wrist. The guards rush in, but you stop them. 'Let her go,' you say.",
                      followUps: [
                        { question: "Meet her later", answer: "You find her at the Rustzone market. You apologize. She agrees to a drink.", ending: "Unlikely Allies: A truce forms, and love begins where rivalry once stood.", endingType: "Best Ending" },
                        { question: "Threaten her", answer: "She vanishes. Two days later, three of your trucks explode in the docks.", ending: "Gang War Reignited: Love crushed by paranoia and control.", endingType: "Tragic Ending" },
                      ],
                    },
                    {
                      question: "Fight her",
                      answer: "You clash in the casino VIP room. She cuts your cheek but you hold her down.",
                      followUps: [
                        { question: "Let her go", answer: "She vanishes, but sends you a note: 'You bleed for me. Maybe we're not enemies.'", ending: "Respect Through War: Violence births reluctant affection.", endingType: "Bittersweet Ending" },
                        { question: "Keep her hostage", answer: "You try to use her as leverage. Her gang retaliates, burning your Rustzone lab.", ending: "Power Play: You gain nothing and lose more.", endingType: "Tragic Ending" },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          question: "Casual Trivia Quiz",
          answer: "Ready for some trivia? Choose a difficulty: Easy, Medium, or Hard?",
          followUps: [
            {
              question: "Easy Trivia",
              answer: "Let's begin! Choose a question: Question 1, Question 2, or Question 3?",
              followUps: [
                {
                  question: "Question 1: What is the capital of France?",
                  answer: "Do you know this one? Below are the available answers:",
                  followUps: [
                    { question: "Paris", answer: "Correct! The capital of France is Paris." },
                    { question: "London", answer: "Close, but not quite. Try again!" },
                    { question: "Rome", answer: "Not quite, try again!" },
                  ],
                },
                {
                  question: "Question 2: What is the largest planet in our solar system?",
                  answer: "Take a wild guess! Below are the available answers:",
                  followUps: [
                    { question: "Jupiter", answer: "Correct! Jupiter is the largest planet." },
                    { question: "Saturn", answer: "Not quite, try again!" },
                    { question: "Earth", answer: "No, try again!" },
                  ],
                },
                {
                  question: "Question 3: What is the color of the sky on a clear day?",
                  answer: "What's your guess? Below are the available answers:",
                  followUps: [
                    { question: "Blue", answer: "Correct! The sky is blue on a clear day." },
                    { question: "Green", answer: "Not quite. Try again!" },
                    { question: "Red", answer: "No, try again!" },
                  ],
                },
              ],
            },
            {
              question: "Medium Trivia",
              answer: "Now, let's move to medium difficulty. Choose a question: Question 1, Question 2, or Question 3?",
              followUps: [
                {
                  question: "Question 1: Which planet is known as the Red Planet?",
                  answer: "Think you can get it right? Below are the available answers:",
                  followUps: [
                    { question: "Mars", answer: "Correct! Mars is known as the Red Planet." },
                    { question: "Venus", answer: "Not quite, try again!" },
                    { question: "Jupiter", answer: "No, try again!" },
                  ],
                },
                {
                  question: "Question 2: What is the chemical symbol for water?",
                  answer: "Here's a quick one! Below are the available answers:",
                  followUps: [
                    { question: "H2O", answer: "Correct! The chemical symbol for water is H2O." },
                    { question: "O2", answer: "Not correct. Try again!" },
                    { question: "CO2", answer: "No, try again!" },
                  ],
                },
                {
                  question: "Question 3: How many continents are there?",
                  answer: "Give it a shot! Below are the available answers:",
                  followUps: [
                    { question: "7", answer: "Correct! There are 7 continents." },
                    { question: "6", answer: "Not quite, try again!" },
                    { question: "8", answer: "That's incorrect, try again!" },
                  ],
                },
              ],
            },
            {
              question: "Hard Trivia",
              answer: "Let's go for hard trivia now. Choose a question: Question 1, Question 2, or Question 3?",
              followUps: [
                {
                  question: "Question 1: Which country has the longest coastline in the world?",
                  answer: "Take a guess! Which country could it be? Below are the available answers:",
                  followUps: [
                    { question: "Canada", answer: "Correct! Canada has the longest coastline." },
                    { question: "Russia", answer: "Close, but it's Canada. Try again!" },
                    { question: "Australia", answer: "No, try again!" },
                  ],
                },
                {
                  question: "Question 2: What is the hardest natural substance on Earth?",
                  answer: "What do you think it is? Below are the available answers:",
                  followUps: [
                    { question: "Diamond", answer: "Correct! Diamond is the hardest natural substance." },
                    { question: "Gold", answer: "Not quite, try again!" },
                    { question: "Iron", answer: "Close, but not quite. Try again!" },
                  ],
                },
                {
                  question: "Question 3: Which element has the chemical symbol 'O'?",
                  answer: "Do you know your elements? Below are the available answers:",
                  followUps: [
                    { question: "Oxygen", answer: "Correct! The element 'O' is Oxygen." },
                    { question: "Osmium", answer: "Not quite. Try again!" },
                    { question: "Ozone", answer: "That's incorrect, try again!" },
                  ],
                },
              ],
            },
          ],
        },
        {
          question: "Math Quiz",
          answer: "Let's test your math skills! Choose a difficulty: Easy, Medium, or Hard?",
          followUps: [
            {
              question: "Easy Math Quiz",
              answer: "Alright, here's an easy math question. Choose your question: Question 1, Question 2, or Question 3?",
              followUps: [
                {
                  question: "Question 1: What is 5 + 3?",
                  answer: "Let's test your math skills! Below are the available answers:",
                  followUps: [
                    { question: "8", answer: "Correct! 5 + 3 is indeed 8." },
                    { question: "6", answer: "Close, but that's not correct. Try again!" },
                    { question: "7", answer: "Not quite, try again!" },
                  ],
                },
                {
                  question: "Question 2: What is 6 + 4?",
                  answer: "Can you solve this one? Below are the available answers:",
                  followUps: [
                    { question: "10", answer: "Correct! 6 + 4 equals 10." },
                    { question: "9", answer: "Almost! Try again." },
                    { question: "11", answer: "Not quite, try again!" },
                  ],
                },
                {
                  question: "Question 3: What is 2 x 4?",
                  answer: "Here's a simple one! Below are the available answers:",
                  followUps: [
                    { question: "8", answer: "Correct! 2 x 4 equals 8." },
                    { question: "7", answer: "Close, but not quite. Try again!" },
                    { question: "6", answer: "That's not correct. Try again!" },
                  ],
                },
              ],
            },
            {
              question: "Medium Math Quiz",
              answer: "Now, a medium difficulty. Choose your question: Question 1, Question 2, or Question 3?",
              followUps: [
                {
                  question: "Question 1: What is 12 x 7?",
                  answer: "Think you can get this? Below are the available answers:",
                  followUps: [
                    { question: "84", answer: "Correct! 12 x 7 equals 84." },
                    { question: "74", answer: "Not quite, try again!" },
                    { question: "82", answer: "Close, but not the right answer. Try again!" },
                  ],
                },
                {
                  question: "Question 2: What is 15 + 25?",
                  answer: "Give it a try! Below are the available answers:",
                  followUps: [
                    { question: "40", answer: "Correct! 15 + 25 equals 40." },
                    { question: "30", answer: "Not quite, try again!" },
                    { question: "50", answer: "That's incorrect. Try again!" },
                  ],
                },
                {
                  question: "Question 3: What is 36 / 4?",
                  answer: "Let's see if you can figure this one out! Below are the available answers:",
                  followUps: [
                    { question: "9", answer: "Correct! 36 / 4 equals 9." },
                    { question: "8", answer: "Close, but not quite! Try again." },
                    { question: "7", answer: "Not correct, try again!" },
                  ],
                },
              ],
            },
            {
              question: "Hard Math Quiz",
              answer: "Here's a challenging one: Choose your question: Question 1, Question 2, or Question 3?",
              followUps: [
                {
                  question: "Question 1: What is the square root of 144?",
                  answer: "Here's a challenging one! Below are the available answers:",
                  followUps: [
                    { question: "12", answer: "Correct! The square root of 144 is 12." },
                    { question: "14", answer: "That's incorrect. Try again!" },
                    { question: "10", answer: "Close, but that's not the answer. Try again!" },
                  ],
                },
                {
                  question: "Question 2: What is 2^6?",
                  answer: "Do you know the answer to this? Below are the available answers:",
                  followUps: [
                    { question: "64", answer: "Correct! 2^6 equals 64." },
                    { question: "32", answer: "That's incorrect. Try again!" },
                    { question: "128", answer: "Not correct. Try again!" },
                  ],
                },
                {
                  question: "Question 3: What is the value of pi rounded to 2 decimal places?",
                  answer: "Here's a tough one! What is pi rounded to 2 decimal places? Below are the available answers:",
                  followUps: [
                    { question: "3.14", answer: "Correct! Pi rounded to 2 decimal places is 3.14." },
                    { question: "3.00", answer: "Not quite. Try again!" },
                    { question: "3.141", answer: "Close, but the answer is rounded. Try again!" },
                  ],
                },
              ],
            },
          ],
        },
        {
          question: "Who Am I Quiz",
          answer: "Let's test your knowledge! Choose a difficulty: Easy, Medium, or Hard?",
          followUps: [
            {
              question: "Easy Who Am I",
              answer: "Alright, let's start! Choose a question: Question 1, Question 2, or Question 3?",
              followUps: [
                {
                  question: "Question 1: I am the largest mammal on Earth. Who am I?",
                  answer: "Take a guess! Below are the available answers:",
                  followUps: [
                    { question: "Blue Whale", answer: "Correct! The Blue Whale is the largest mammal on Earth." },
                    { question: "Elephant", answer: "Close, but not quite! Try again." },
                    { question: "Giraffe", answer: "Not quite, try again!" },
                  ],
                },
                {
                  question: "Question 2: I have a long neck and I live in Africa. Who am I?",
                  answer: "Can you figure it out? Below are the available answers:",
                  followUps: [
                    { question: "Giraffe", answer: "Correct! The Giraffe is known for its long neck." },
                    { question: "Elephant", answer: "Close, but that's not correct. Try again!" },
                    { question: "Lion", answer: "That's incorrect. Try again!" },
                  ],
                },
                {
                  question: "Question 3: I am the fastest land animal. Who am I?",
                  answer: "What do you think? Below are the available answers:",
                  followUps: [
                    { question: "Cheetah", answer: "Correct! The Cheetah is the fastest land animal." },
                    { question: "Lion", answer: "Close, but not quite! Try again." },
                    { question: "Elephant", answer: "That's incorrect. Try again!" },
                  ],
                },
              ],
            },
            {
              question: "Medium Who Am I",
              answer: "Alright, let's try medium difficulty. Choose a question: Question 1, Question 2, or Question 3?",
              followUps: [
                {
                  question: "Question 1: I am known as the king of the jungle. Who am I?",
                  answer: "Guess who it is? Below are the available answers:",
                  followUps: [
                    { question: "Lion", answer: "Correct! The Lion is known as the king of the jungle." },
                    { question: "Tiger", answer: "Close, but not quite. Try again!" },
                    { question: "Elephant", answer: "That's incorrect. Try again!" },
                  ],
                },
                {
                  question: "Question 2: I live in the desert and have a hump. Who am I?",
                  answer: "Which animal is this? Below are the available answers:",
                  followUps: [
                    { question: "Camel", answer: "Correct! The Camel is known for its hump." },
                    { question: "Giraffe", answer: "No, try again!" },
                    { question: "Horse", answer: "Not correct, try again!" },
                  ],
                },
                {
                  question: "Question 3: I am a black and white bear that loves bamboo. Who am I?",
                  answer: "Take a guess! Below are the available answers:",
                  followUps: [
                    { question: "Panda", answer: "Correct! The Panda loves bamboo." },
                    { question: "Koala", answer: "No, try again!" },
                    { question: "Sloth", answer: "That's incorrect. Try again!" },
                  ],
                },
              ],
            },
            {
              question: "Hard Who Am I",
              answer: "Here's a tough one. Choose your question: Question 1, Question 2, or Question 3?",
              followUps: [
                {
                  question: "Question 1: I am a nocturnal mammal that can fly. Who am I?",
                  answer: "Can you guess which mammal this is? Below are the available answers:",
                  followUps: [
                    { question: "Bat", answer: "Correct! A Bat can fly and is nocturnal." },
                    { question: "Owl", answer: "Close, but try again!" },
                    { question: "Raven", answer: "Not correct. Try again!" },
                  ],
                },
                {
                  question: "Question 2: I am an aquatic mammal with a large tusk. Who am I?",
                  answer: "What animal has large tusks and lives in the water? Below are the available answers:",
                  followUps: [
                    { question: "Walrus", answer: "Correct! The Walrus has tusks." },
                    { question: "Seal", answer: "Not quite, try again!" },
                    { question: "Otter", answer: "Close, but not quite. Try again!" },
                  ],
                },
                {
                  question: "Question 3: I am a bird that cannot fly and is native to New Zealand. Who am I?",
                  answer: "Which bird could this be? Below are the available answers:",
                  followUps: [
                    { question: "Kiwi", answer: "Correct! The Kiwi is native to New Zealand." },
                    { question: "Penguin", answer: "Close, but not the right answer. Try again!" },
                    { question: "Ostrich", answer: "Not correct. Try again!" },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
