// All content below comes from Sohan Basa's LinkedIn data export (Dec 2026)
// and the public GitHub repositories of github.com/BasaSohan (read Dec 2026).

export const profile = {
  name: "Sohan Basa",
  shortName: "Sohan",
  initials: "SB",
  location: "Hyderabad, Telangana, India",
  email: "sohan.basa@gmail.com",
  github: "https://github.com/BasaSohan",
  linkedin: "https://www.linkedin.com/in/sohanbasa/",
  resume: "/resume.pdf",
  avatar: "https://avatars.githubusercontent.com/u/208825603?v=4",
  headline:
    "B.Tech CSE student building with data analytics, AI/ML and software development.",
  roles: ["Data Analytics", "AI / Machine Learning", "Software Development"],
  intro:
    "I build things that last. My work bridges data and decisions — from cleaning messy datasets to shipping full-stack applications. Every project starts with a question, not a framework.",
  stats: [
    { value: "27", label: "Public repositories" },
    { value: "18", label: "Certifications" },
    { value: "06", label: "Industry roles" },
    { value: "11", label: "Flagship projects" },
  ],
};

export const aboutParagraphs = [
  "I am a third-year B.Tech Computer Science Engineering student at Keshav Memorial Institute of Technology, Hyderabad. I learn by building: cleaning real datasets, training and measuring models, designing REST APIs and shipping interfaces that people can use.",
  "My work sits across three areas. In data analytics I run exploratory analysis, build cleaning pipelines and turn results into dashboards and recommendations. In AI and machine learning I work on deep learning, computer vision, NLP and highly imbalanced classification. In software development I build with Java, Spring Boot, React and Node.",
  "Every project starts from a real question. I document each decision, score models on held-out data, and publish the code with the results so anyone can check them.",
];

export const quickFacts = [
  { k: "Education", v: "B.Tech CSE, KMIT · 2024 – 2028" },
  { k: "Location", v: "Hyderabad, India" },
  { k: "Focus", v: "Data Analytics · AI/ML · Software" },
  { k: "Currently", v: "POC & Mentor, Google Student Ambassadors 2026" },
];

export interface SkillGroup {
  name: string;
  tagline: string;
  color: string;
  skills: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    name: "Languages",
    tagline: "Core programming and query languages",
    color: "#c9ff3d",
    skills: ["Python", "Java", "SQL", "C", "JavaScript", "TypeScript", "Shell", "HTML", "CSS"],
  },
  {
    name: "Data Analytics",
    tagline: "From raw data to decisions",
    color: "#ff7a52",
    skills: [
      "Pandas",
      "NumPy",
      "Power BI",
      "Tableau",
      "Excel",
      "Data Cleaning",
      "Exploratory Data Analysis",
      "Data Visualization",
      "Jupyter Notebook",
    ],
  },
  {
    name: "AI & Machine Learning",
    tagline: "Models, training and evaluation",
    color: "#58c7ff",
    skills: [
      "scikit-learn",
      "imbalanced-learn",
      "Deep Learning",
      "Computer Vision",
      "NLP",
      "MobileNetV3",
      "Bi-LSTM",
      "Self-Attention",
    ],
  },
  {
    name: "Backend & Databases",
    tagline: "APIs, services and data stores",
    color: "#7a6bff",
    skills: [
      "Spring Boot",
      "Spring Security",
      "Spring Data JPA",
      "REST APIs",
      "Spring Cloud",
      "Apache Kafka",
      "Eureka",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Redis",
      "Relational Databases",
    ],
  },
  {
    name: "Frontend",
    tagline: "Interfaces and interactive visuals",
    color: "#4de8b0",
    skills: [
      "React",
      "Next.js",
      "Redux Toolkit",
      "React Query",
      "Zustand",
      "Tailwind CSS",
    ],
  },
  {
    name: "Cloud & DevOps",
    tagline: "Build, ship and run",
    color: "#7fd4ff",
    skills: [
      "Docker",
      "Kubernetes (EKS)",
      "AWS",
      "GitHub Actions",
      "Flyway",
      "Nginx",
      "Linux",
      "Git & GitHub",
    ],
  },
];

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  location?: string;
  points: string[];
  kind: "work" | "education";
}

export const experience: ExperienceItem[] = [
  {
    role: "Student Point of Contact & Mentor — Google Student Ambassadors 2026",
    company: "Student Tribe",
    period: "May 2026 — Present",
    location: "Hyderabad",
    kind: "work",
    points: [
      "Serve as point of contact and mentor for the Google Student Ambassadors (GSA) 2026 program.",
      "Coordinate and guide 150–200 students, and support program activities and communications.",
      "Support the GSA 2026 engagement through Student Tribe and its client work with Ping Network Media.",
    ],
  },
  {
    role: "Business Analyst",
    company: "Auspify Technologies",
    period: "Oct 2026 — Nov 2026",
    kind: "work",
    points: ["Worked as a business analyst on requirements and data-driven decisions."],
  },
  {
    role: "Developer",
    company: "ABC SynergyTech LLP",
    period: "May 2026 — Oct 2026",
    kind: "work",
    points: ["Worked as a developer on software delivery."],
  },
  {
    role: "AI & Data Science Intern",
    company: "XYlofy AI",
    period: "Jun 2026 — Jul 2026",
    kind: "work",
    points: ["Worked on AI and data science tasks."],
  },
  {
    role: "Email Marketing",
    company: "GEMA Services Ltd",
    period: "Mar 2026 — May 2026",
    kind: "work",
    points: ["Worked on email marketing campaigns."],
  },
  {
    role: "Full Stack Java Developer Intern",
    company: "The Developers Arena",
    period: "Feb 2026 — May 2026",
    kind: "work",
    points: ["Built full-stack Java applications."],
  },
];

export const education = [
  {
    school: "Keshav Memorial Institute of Technology",
    degree: "B.Tech — Computer Science & Engineering",
    period: "2024 — 2028",
  },
  {
    school: "SR Junior College",
    degree: "Intermediate — MPC",
    period: "Jun 2022 — May 2024",
  },
  {
    school: "St. Martin's High School",
    degree: "SSC",
    period: "Jun 2021 — May 2022",
  },
];

export interface Certification {
  name: string;
  authority: string;
  date?: string;
  url?: string;
}

export const certifications: Certification[] = [
  { name: "Advance SQL", authority: "Kaggle", date: "Jan 2026", url: "https://www.kaggle.com/learn/certification/basasohan/advanced-sql" },
  { name: "JPMorganChase — Software Engineering Job Simulation", authority: "Forage", date: "Jan 2026", url: "https://www.theforage.com/completion-certificates/Sj7temL583QAYpHXD/E6McHJDKsQYh79moz_Sj7temL583QAYpHXD_cCpLRTorry8sZFMfW_1769623041460_completion_certificate.pdf" },
  { name: "AWS — Solutions Architecture Job Simulation", authority: "Forage", date: "Jan 2026", url: "https://www.theforage.com/completion-certificates/pmnMSL4QiQ9JCgE3W/kkE9HyeNcw6rwCRGw_pmnMSL4QiQ9JCgE3W_cCpLRTorry8sZFMfW_1768927398773_completion_certificate.pdf" },
  { name: "Intro to SQL", authority: "Kaggle", date: "Oct 2025", url: "https://www.kaggle.com/learn/certification/basasohan/intro-to-sql" },
  { name: "Tata — Data Visualisation Job Simulation", authority: "Forage", date: "Sep 2025", url: "https://www.theforage.com/completion-certificates/ifobHAoMjQs9s6bKS/MyXvBcppsW2FkNYCX_ifobHAoMjQs9s6bKS_cCpLRTorry8sZFMfW_1757943615058_completion_certificate.pdf" },
  { name: "Machine Learning with Python", authority: "Cognitive Class", date: "Jul 2025", url: "https://courses.cognitiveclass.ai/certificates/f3238a08c3734d8d8a49180acdaddc40" },
  { name: "SQL and Relational Databases 101", authority: "Cognitive Class", date: "Jul 2025", url: "https://courses.cognitiveclass.ai/certificates/9c4ae4e543594b84bed7266299fa1f39" },
  { name: "Applied Data Science with Python — Level 2", authority: "IBM", date: "Jul 2025", url: "https://www.credly.com/badges/bdc1ba5f-bc39-4609-ab0e-3d0a1814b1a5/linked_in_profile" },
  { name: "Machine Learning with Python — Level 1", authority: "IBM", date: "Jul 2025", url: "https://www.credly.com/badges/622675d3-9fda-4362-b0dc-332ffefc64ee/linked_in_profile" },
  { name: "Data Analysis with Python", authority: "Cognitive Class", date: "Mar 2025", url: "https://courses.cognitiveclass.ai/certificates/29658c3065c74aa985c9bcf54de1446b" },
  { name: "Data Visualization with Python", authority: "Cognitive Class", date: "Mar 2025", url: "https://courses.cognitiveclass.ai/certificates/b093a7cb38ec4264af61b9aa02eb4f3b" },
  { name: "Accenture — Data Analytics & Visualization Job Simulation", authority: "Forage", date: "Mar 2025", url: "https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/T6kdcdKSTfg2aotxT/hzmoNKtzvAzXsEqx8_T6kdcdKSTfg2aotxT_cCpLRTorry8sZFMfW_1746803191676_completion_certificate.pdf" },
  { name: "Deloitte Australia — Data Analytics Job Simulation", authority: "Forage", date: "Mar 2025", url: "https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/9PBTqmSxAf6zZTseP/io9DzWKe3PTsiS6GG_9PBTqmSxAf6zZTseP_cCpLRTorry8sZFMfW_1746803190777_completion_certificate.pdf" },
  { name: "Data Analytics Essentials", authority: "Cisco", date: "Mar 2025", url: "https://www.credly.com/badges/32ad63a8-c816-45c4-8029-72fbb76cb7e5/linked_in_profile" },
  { name: "Data Analysis Using Python", authority: "IBM", date: "Mar 2025", url: "https://www.credly.com/badges/8e1c5b6a-e5f5-40e5-ae19-370fc2633049/linked_in_profile" },
  { name: "Data Visualization Using Python", authority: "IBM", date: "Mar 2025", url: "https://www.credly.com/badges/0582a9b5-3a07-426a-b9d2-f670f64f9f92/linked_in_profile" },
  { name: "Python 101 for Data Science", authority: "Cognitive Class", date: "Feb 2025", url: "https://courses.cognitiveclass.ai/certificates/f8f4008c284647b9b0608eba4d8e15a8" },
  { name: "Python for Data Science", authority: "IBM", date: "Feb 2025", url: "https://www.credly.com/badges/f3a70882-77f7-4bf6-9078-9a1ceee4b114/linked_in_profile" },
];

export const learning = [
  { name: "What Is Generative AI?", source: "LinkedIn Learning", status: "Completed Jul 2025" },
  { name: "Career Essentials in Generative AI", source: "Microsoft & LinkedIn", status: "Learning path" },
  { name: "Generative AI: The Evolution of Thoughtful Online Search", source: "LinkedIn Learning", status: "Course" },
];

export const leadership = [
  {
    title: "Point of Contact & Mentor — Google Student Ambassadors 2026",
    org: "Student Tribe",
    detail:
      "Selected to mentor and coordinate 150–200 students for the GSA 2026 program, and to support Student Tribe's client engagement with Ping Network Media.",
  },
  {
    title: "18 verified certifications",
    org: "IBM · Cisco · Kaggle · Forage · Cognitive Class",
    detail:
      "Certifications across data analytics, Python, SQL, machine learning, data visualisation, software engineering and AWS solutions architecture.",
  },
  {
    title: "27 public repositories",
    org: "github.com/BasaSohan",
    detail:
      "Published projects across data analytics, deep learning, NLP, EEG review pipelines, enterprise Java, microservices, DevOps and TypeScript web applications.",
  },
];

export interface Project {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  featured?: boolean;
  summary: string;
  /** One-line outcome, built only from the measured results above. */
  impact: string;
  problem: string;
  contribution: string;
  approach: string[];
  features: string[];
  results: { value: string; label: string }[];
  stack: string[];
  github: string;
  demo?: string;
  /** Public demo URL, shown as a live link when present. */
  demoUrl?: string;
  /** Optional stored Lighthouse score; shown only when measured. */
  liveScore?: number;
  /** Optional stored star count; the carousel reads live GitHub stats instead. */
  githubStars?: number;
  complexity?: "Low" | "Medium" | "High";
  challenges?: string[];
  solution?: string;
  visual: "pulse" | "shield" | "chart" | "wave" | "cluster" | "grid" | "text" | "wine" | "mesh" | "orbit" | "eeg" | "cloud" | "spark";
  accent: string;
}

export const projects: Project[] = [
  {
    slug: "neuro-agent",
    title: "NeuroAgent — EEG Review Pipeline",
    subtitle: "Five bounded agents, one deterministic policy, FBCNet v1 classification",
    category: "AI / Neurotech",
    year: "2026",
    featured: true,
    summary:
      "An EEG motor-imagery review pipeline. A recording is uploaded, five bounded agents read it in order (validation, signal, prediction, decision, report), a deterministic policy authorises the verdict, and a human reviewer records a separate decision.",
    impact:
      "Turns an uploaded EEG recording into a traceable report: FBCNet v1 scores 0.6102 test accuracy on 708 held-out epochs, and calibrated confidence cuts ECE from 0.1226 to 0.0785.",
    problem:
      "EEG motor-imagery review depends on slow manual checks and model outputs that are hard to trust. A reviewer needs every number to trace back to the stage that produced it, and needs the acceptance rule to stay fixed.",
    contribution:
      "Built the FastAPI backend, the five-node LangGraph pipeline and the deterministic policy, trained and calibrated the FBCNet classifier, and built the React 19 review workspace with a Three.js landing scene.",
    approach: [
      "Store the uploaded recording unchanged and hash it before any stage reads it.",
      "Clean the signal with MNE (160 Hz, 8–30 Hz band-pass, average reference) and measure quality per event-locked epoch.",
      "Score left/right motor-imagery trials with the FBCNet v1 checkpoint and temperature-calibrated confidence.",
      "Apply six deterministic policy gates and an immutable evidence bundle to authorise the verdict.",
      "Record the human review (approve, mark uncertain or override) beside the automated verdict in an audit trail.",
    ],
    features: [
      "Five bounded agents: validation, signal, prediction, decision and report.",
      "Live review workspace with evidence checks, an animated agent pipeline and a Signal Lens for C3/Cz/C4 traces.",
      "Deterministic policy v2.1 with six gates, six verdicts and a bounded recheck budget.",
      "13 test modules, a Docker Compose demo and an optional n8n step-wise HTTP API.",
    ],
    results: [
      { value: "0.6102", label: "FBCNet v1 test accuracy (708 epochs)" },
      { value: "0.0785", label: "Calibrated ECE after temperature scaling" },
      { value: "6", label: "Deterministic policy gates" },
      { value: "5", label: "Bounded pipeline agents" },
    ],
    stack: ["Python", "FastAPI", "LangGraph", "PyTorch", "MNE", "React 19", "Three.js", "Docker"],
    github: "https://github.com/BasaSohan/Neuro-Agent",
    visual: "eeg",
    accent: "#7fd4ff",
    complexity: "High",
    challenges: [
      "A confident probability is not the same as a trustworthy prediction",
      "One noisy epoch or flat channel can corrupt the verdict",
      "Agents must recommend, and never rewrite the acceptance rule",
    ],
    solution:
      "Calibrate FBCNet with temperature scaling (T = 1.6995), measure quality per event-locked epoch in a deterministic policy, and keep the automated verdict separate from the human review.",
  },
  {
    slug: "maven-asd-detection",
    title: "MAVEN — ASD Detection Model",
    subtitle: "Motion-Aware Visual Evaluation Network",
    category: "AI / Deep Learning",
    year: "2026",
    featured: true,
    summary:
      "A spatiotemporal deep learning model that reads behavioural video and flags early indicators of Autism Spectrum Disorder.",
    impact:
      "Flags early ASD indicators from short video with 96.00% validation accuracy and 0.9953 AUC-ROC.",
    problem:
      "Early ASD screening depends on long waiting lists and subjective observation. Clinicians need an objective, quantitative signal that can be extracted from short behavioural video clips.",
    contribution:
      "Designed the model architecture and training pipeline. Built a MobileNetV3-Small feature extractor, a Bidirectional LSTM for temporal patterns and self-attention pooling for interpretable keyframes.",
    approach: [
      "Sample fixed-length frame sequences from each video and feed them to the model.",
      "Extract spatial features per frame with a pretrained MobileNetV3-Small CNN backbone.",
      "Model motion dynamics across frames with a 2-layer Bidirectional LSTM.",
      "Apply multi-head self-attention (4 heads) to produce frame importance weights.",
      "Output an ASD probability with frame attention weights, and evaluate with AUC-ROC, sensitivity and specificity.",
    ],
    features: [
      "Spatiotemporal analysis: appearance and motion in one pipeline.",
      "Frame attention weights show which frames drive the prediction.",
      "Lightweight MobileNetV3-Small backbone for fast inference.",
      "Video classifier, evaluation scripts and modular source files published on GitHub.",
    ],
    results: [
      { value: "96.00%", label: "Validation accuracy" },
      { value: "0.9953", label: "AUC-ROC" },
      { value: "96.8%", label: "Sensitivity (ASD recall)" },
      { value: "95.2%", label: "Specificity (TD recall)" },
    ],
    stack: ["Python", "MobileNetV3-Small", "Bi-LSTM", "Self-Attention"],
    github: "https://github.com/BasaSohan/-MAVEN-Motion-Aware-Visual-Evaluation-Network",
    visual: "pulse",
    accent: "#c9ff3d",
    complexity: "High",
    challenges: [
      "Overfitting on limited paediatric behavioural video data",
      "Missed ASD cases cost more than false alarms",
      "A black-box video decision is hard for a clinician to trust",
    ],
    solution:
      "Fine-tune an ImageNet-pretrained MobileNetV3-Small at 0.1× learning rate, report sensitivity with specificity and AUC-ROC, and add self-attention frame weights.",
  },
  {
    slug: "fraud-detection",
    title: "Financial Transaction Fraud Detection",
    subtitle: "Leakage-safe pipeline for a 0.173% fraud dataset",
    category: "Data Analytics / ML",
    year: "2026",
    featured: true,
    summary:
      "An imbalanced-classification pipeline that separates 492 fraudulent card transactions from 284,807 total records, and reports the cost of every decision.",
    impact:
      "Scores 284,807 card transactions at 0.862 PR-AUC and 0.852 F1, with a euro cost table per model.",
    problem:
      "Fraud is rare: only 0.173% of 284,807 European card transactions are fraud. A model that predicts 'legitimate' every time scores 99.8% accuracy and catches nothing. The task needs the right metric and the right class strategy.",
    contribution:
      "Built the end-to-end scikit-learn and imbalanced-learn pipeline: preprocessing inside cross-validation, class-weight and SMOTE strategies compared, PR-AUC as the primary metric, and a business cost table.",
    approach: [
      "Split train and test before any preprocessing to prevent leakage.",
      "Compare logistic regression baselines against strategy variants (class weights, SMOTE).",
      "Compare Random Forest with class weighting on PR-AUC, ROC-AUC, recall and precision.",
      "Translate confusion matrix outcomes into euro cost per model.",
      "Save the selected model and expose figures for every stage.",
    ],
    features: [
      "Model comparison table with PR-AUC as the primary metric.",
      "Cost-aware evaluation in euros alongside statistical metrics.",
      "Figures for class balance, PR and ROC curves, confusion matrix, feature importance and threshold scan.",
      "Reproducible notebook, app entry point and QA report.",
    ],
    results: [
      { value: "0.862", label: "Best PR-AUC (Random Forest)" },
      { value: "0.966", label: "ROC-AUC" },
      { value: "0.852", label: "F1 score" },
      { value: "284,807", label: "Transactions analysed" },
    ],
    stack: ["Python", "scikit-learn", "imbalanced-learn", "Pandas", "NumPy", "Matplotlib"],
    github: "https://github.com/BasaSohan/DataAnalytics-L2-FraudDetection",
    visual: "shield",
    accent: "#ff7a52",
    complexity: "Medium",
    challenges: [
      "A 0.173% fraud rate makes accuracy meaningless",
      "Preprocessing before the split leaks information",
      "False positives and false negatives have different euro costs",
    ],
    solution:
      "Split before preprocessing, compare class weights and SMOTE inside cross-validation, and select the model on PR-AUC with a euro cost table.",
  },
  {
    slug: "house-price-prediction",
    title: "End-to-End House Price Prediction",
    subtitle: "Ames, Iowa housing dataset · 2,930 homes · 82 features",
    category: "Machine Learning",
    year: "2026",
    featured: true,
    summary:
      "A leakage-safe regression system that predicts residential sale prices and explains the uncertainty behind each estimate.",
    impact:
      "Estimates 2,930 homes at 0.8585 R², $15,805 MAE and 8.33% MAPE, with prediction intervals.",
    problem:
      "House prices are right-skewed, driven by dozens of correlated features, and easy to overfit. Buyers and analysts need an estimate with realistic error ranges, not a single number.",
    contribution:
      "Built the full pipeline: validating data on load, handling skew and multicollinearity, encoding categorical profiles, comparing linear baselines against regularised models, and reporting error by price band.",
    approach: [
      "Verify data on load (2,930 rows × 82 columns, 0 duplicates) and inspect target skew.",
      "Preprocess inside a scikit-learn pipeline to keep validation folds leak-free.",
      "Compare linear regression, Ridge and Lasso with cross-validation.",
      "Measure MAE, RMSE, MAPE and R², and add prediction intervals.",
      "Publish figures for actual vs predicted, CV comparison, multicollinearity and profiles.",
    ],
    features: [
      "Model comparison table with MAE, RMSE, MAPE and R².",
      "Prediction intervals instead of a single point estimate.",
      "Multicollinearity and categorical profile analysis.",
      "Notebook, reusable model artefact and QA report.",
    ],
    results: [
      { value: "0.8585", label: "Best R² (Ridge)" },
      { value: "$15,805", label: "MAE" },
      { value: "8.33%", label: "MAPE" },
      { value: "2,930", label: "Properties analysed" },
    ],
    stack: ["Python", "scikit-learn", "Pandas", "NumPy", "Matplotlib", "Jupyter"],
    github: "https://github.com/BasaSohan/DataAnalytics-L2-HousePricePrediction",
    visual: "chart",
    accent: "#58c7ff",
    complexity: "Medium",
    challenges: [
      "A right-skewed target with 82 features",
      "Correlated features make flexible models easy to overfit",
      "A single point estimate hides prediction error",
    ],
    solution:
      "Preprocess inside a scikit-learn pipeline, compare Ridge and Lasso under cross-validation, and publish prediction intervals with MAE and MAPE.",
  },
  {
    slug: "sentiment-analysis",
    title: "NLP Sentiment Analysis System",
    subtitle: "Leak-safe three-class tweet classification on TweetEval",
    category: "AI / NLP",
    year: "2026",
    featured: true,
    summary:
      "A reproducible TF-IDF and classic-ML pipeline that classifies tweets as negative, neutral or positive, with the test split opened exactly once.",
    impact:
      "Classifies 12,284 held-out tweets at 0.5617 macro-F1, with 39 tests guarding against leakage.",
    problem:
      "Tweet sentiment is noisy, class-imbalanced and easy to inflate with leakage. The task is a trustworthy benchmark, not a leaderboard number.",
    contribution:
      "Implemented preprocessing, TF-IDF vectorisation and three estimator families (Multinomial NB, Logistic Regression, Linear SVM), with grid search on 5-fold stratified CV on the training data only.",
    approach: [
      "Clean and normalise tweets; fit vocabulary on training folds only.",
      "Tune Multinomial NB, Logistic Regression and Linear SVM with 5-fold stratified CV on macro-F1.",
      "Select the final model on cross-validation, then score the held-out test set once.",
      "Run error analysis on genuine misclassifications and publish per-class tables.",
      "Guard against leakage with a dedicated test that checks the vocabulary is train-only.",
    ],
    features: [
      "Explicit leak-guard tests in a 39-test pytest suite.",
      "Per-class precision, recall and F1 with confusion matrices.",
      "Reusable SentimentPredictor that returns a label and three-way probabilities.",
      "Executes end to end with no notebook errors.",
    ],
    results: [
      { value: "0.5617", label: "Best macro-F1 (Logistic Regression)" },
      { value: "45,615", label: "Training tweets" },
      { value: "12,284", label: "Held-out test tweets" },
      { value: "39", label: "Automated tests" },
    ],
    stack: ["Python", "scikit-learn", "TF-IDF", "NLTK", "Pandas", "pytest"],
    github: "https://github.com/BasaSohan/DataAnalytics-L1-SentimentAnalysis",
    visual: "wave",
    accent: "#42c8ff",
    complexity: "Medium",
    challenges: [
      "Noisy, class-imbalanced three-class tweets",
      "A shared vocabulary leaks test words into training",
      "Reusing the test split inflates scores",
    ],
    solution:
      "Fit TF-IDF on training folds only, tune three estimator families with stratified cross-validation on macro-F1, and open the test split once.",
  },
  {
    slug: "customer-segmentation",
    title: "Retail Customer Segmentation",
    subtitle: "RFM scoring and K-Means on 541,909 transactions",
    category: "Data Analytics",
    year: "2026",
    featured: true,
    summary:
      "Segments e-commerce customers by recency, frequency and monetary value to show who drives revenue and who is at risk of churning.",
    impact:
      "Turns 541,909 transactions into RFM segments that show who drives revenue and who may churn.",
    problem:
      "One marketing message does not fit every customer. The business needs clear, actionable segments, not a single average.",
    contribution:
      "Prepared the UCI Online Retail dataset, built RFM features, selected the cluster count with elbow and silhouette analysis, and translated cluster profiles into retention and win-back actions.",
    approach: [
      "Clean 541,909 raw transactions from UCI Online Retail (Dec 2010 – Dec 2011).",
      "Build recency, frequency and monetary features per customer.",
      "Choose k with elbow and silhouette scores, then fit K-Means.",
      "Visualise clusters in PCA space and profile each segment by revenue and size.",
      "Recommend marketing actions per segment.",
    ],
    features: [
      "RFM feature engineering on 12 months of transactions.",
      "Cluster selection backed by elbow and silhouette charts.",
      "Revenue share per cluster and PCA projection.",
      "Business actions for each segment.",
    ],
    results: [
      { value: "541,909", label: "Transactions analysed" },
      { value: "RFM", label: "Feature model" },
      { value: "K-Means", label: "Clustering method" },
      { value: "12 mo", label: "Transaction period" },
    ],
    stack: ["Python", "Pandas", "NumPy", "scikit-learn", "Matplotlib"],
    github: "https://github.com/BasaSohan/DataAnalytics-L1-CustomerSegmentation",
    visual: "cluster",
    accent: "#4de8b0",
    complexity: "Medium",
    challenges: [
      "541,909 raw transactions include returns and missing customer IDs",
      "Choosing the number of clusters without a fixed answer",
      "Segments are useful only if they lead to an action",
    ],
    solution:
      "Clean the transactions, build RFM features per customer, pick k with elbow and silhouette analysis, and map each cluster to a retention or win-back action.",
  },
  {
    slug: "google-play-market-intelligence",
    title: "Google Play Store Market Intelligence",
    subtitle: "10,841 apps and 64,295 reviews turned into market advice",
    category: "Data Analytics",
    year: "2026",
    featured: true,
    summary:
      "An end-to-end market analysis of categories, ratings, installs, pricing, competition and review sentiment, with three recommendations for new apps.",
    impact:
      "Turns 10,841 apps and 64,295 reviews into a 14-category comparison and 3 market recommendations.",
    problem:
      "App developers need to know where demand exists and where competition is already too dense. Ratings alone do not answer that.",
    contribution:
      "Combined two Kaggle datasets, built category summaries, competition matrices and revenue estimates, scored reviews, and wrote three data-backed market recommendations.",
    approach: [
      "Clean and join app metadata with user reviews.",
      "Summarise categories by rating, installs and pricing.",
      "Build a competition matrix and revenue estimates per category.",
      "Score review sentiment and map developer opportunity.",
      "Turn the results into three recommendations for developers entering the market.",
    ],
    features: [
      "Joined app and review datasets (10,841 apps, 64,295 reviews).",
      "Competition matrix and developer opportunity charts.",
      "Category revenue estimates and free vs paid analysis.",
      "Interactive dashboard entry point and QA report.",
    ],
    results: [
      { value: "10,841", label: "Apps analysed" },
      { value: "64,295", label: "User reviews analysed" },
      { value: "3", label: "Market recommendations" },
      { value: "14", label: "Categories compared" },
    ],
    stack: ["Python", "Pandas", "NumPy", "Matplotlib", "NLP", "Jupyter"],
    github: "https://github.com/BasaSohan/DataAnalytics-L2-GooglePlayStoreAnalysis",
    visual: "grid",
    accent: "#ffbe5c",
    complexity: "Medium",
    challenges: [
      "Joining app metadata with messy user reviews",
      "Estimating revenue without private developer data",
      "Category tables alone do not guide a developer",
    ],
    solution:
      "Join and clean both datasets, build a competition matrix with revenue estimates, and turn the results into three concrete market recommendations.",
  },
  {
    slug: "autocomplete-autocorrect",
    title: "Autocomplete & Autocorrect Engine",
    subtitle: "Context-aware text prediction built from n-gram models",
    category: "AI / NLP",
    year: "2026",
    featured: true,
    summary:
      "A text prediction and spelling correction engine built from first principles on The Adventures of Sherlock Holmes, with a Streamlit demo.",
    impact:
      "Reaches 0.2652 Precision@3 (5,233 top-3 hits out of 19,732) and ships autocomplete and autocorrect in one demo.",
    problem:
      "Autocomplete and autocorrect are everyday features. Building them from scratch shows how language models work before deep learning enters the picture.",
    contribution:
      "Built unigram, bigram, trigram and interpolated context-aware autocomplete models, a custom Levenshtein corrector, a library baseline and a full evaluation suite.",
    approach: [
      "Tokenise a 607,504-character corpus into 7,100-word vocabulary and 4,968 sentences.",
      "Build n-gram counts with an 80/20 sentence-level train/test split.",
      "Interpolate unigram, bigram and trigram context for top-3 suggestions.",
      "Compare a custom Levenshtein corrector against pyspellchecker on held-out test cases.",
      "Wrap both engines in a Streamlit interface.",
    ],
    features: [
      "Four autocomplete methods compared on Precision@3 and Recall@3.",
      "Custom vs library autocorrect with confusion matrices.",
      "Bigram and trigram artefacts saved for reuse.",
      "Interactive Streamlit demo and pytest test suite.",
    ],
    results: [
      { value: "0.2652", label: "Precision@3 — context-aware model" },
      { value: "5,233", label: "Top-3 hits out of 19,732" },
      { value: "83.3%", label: "Library autocorrect accuracy" },
      { value: "7,100", label: "Vocabulary size" },
    ],
    stack: ["Python", "NLTK", "Streamlit", "pytest", "Pandas"],
    github: "https://github.com/BasaSohan/DataAnalytics-L2-AutocompleteAutocorrect",
    visual: "text",
    accent: "#6ef2a0",
    complexity: "Medium",
    challenges: [
      "High-order n-gram counts are sparse",
      "Choosing how much context each suggestion should use",
      "Correcting typos without a spell library",
    ],
    solution:
      "Interpolate unigram, bigram and trigram context, implement a Levenshtein corrector, and benchmark every model on Precision@3.",
  },
  {
    slug: "wine-quality-prediction",
    title: "Wine Quality Prediction",
    subtitle: "Physicochemical features to quality class",
    category: "Machine Learning",
    year: "2026",
    featured: true,
    summary:
      "Compares Random Forest, SGD and SVC classifiers on the UCI Wine Quality dataset with feature importance and an interactive predictor.",
    impact:
      "Compares 3 classifiers on UCI wine data and selects SGD at 0.9205 accuracy and 0.9040 F1.",
    problem:
      "Wine quality is scored by tasters. Can physicochemical measurements predict the score, and which features matter?",
    contribution:
      "Built the classification pipeline, handled class imbalance, trained and compared three model families, and produced feature importance and permutation importance analysis.",
    approach: [
      "Load the UCI red and white wine datasets and inspect class imbalance.",
      "Preprocess features and balance classes.",
      "Train and evaluate SGD, Random Forest and SVC classifiers.",
      "Explain the models with feature importance and permutation importance.",
      "Ship an interactive prediction interface.",
    ],
    features: [
      "Three classifier families compared on accuracy, precision, recall and F1.",
      "Correlation heatmap and feature-by-quality analysis.",
      "Model artefact ready for prediction.",
      "QA report and comparison figures.",
    ],
    results: [
      { value: "0.9205", label: "Best accuracy (SGD)" },
      { value: "0.9040", label: "Best F1 score" },
      { value: "3", label: "Models compared" },
      { value: "UCI", label: "Dataset source" },
    ],
    stack: ["Python", "scikit-learn", "Pandas", "NumPy", "Matplotlib", "Jupyter"],
    github: "https://github.com/BasaSohan/DataAnalytics-L2-WineQualityPrediction",
    visual: "wine",
    accent: "#6ef2a0",
    complexity: "Low",
    challenges: [
      "Quality classes are imbalanced",
      "Physicochemical features differ between red and white wine",
      "The model needs readable drivers, not only a score",
    ],
    solution:
      "Combine the red and white datasets, balance classes, compare SGD, Random Forest and SVC, and explain them with feature and permutation importance.",
  },
  {
    slug: "nexus-saas",
    title: "Nexus — Multi-Tenant SaaS Platform",
    subtitle: "Organisations, RBAC, billing and analytics in one product",
    category: "Full-Stack Engineering",
    year: "2026",
    featured: true,
    summary:
      "A full-stack SaaS project management platform with multi-tenancy, Stripe billing, role-based access control and real-time analytics.",
    impact:
      "Ships 2 applications (web + API) with multi-tenant RBAC, Stripe billing and a Dockerised stack.",
    problem:
      "A B2B SaaS product needs tenant isolation, secure auth, billing lifecycle handling and analytics before any core feature is useful.",
    contribution:
      "Architected a Next.js and TypeScript frontend with a Node.js and Express REST API, modelled multi-tenant data in PostgreSQL, added Redis for caching, and integrated Stripe billing with webhook handling.",
    approach: [
      "Structure the repo as two apps: a Next.js frontend and a Node.js + Express REST API.",
      "Model organisations, members, projects, tasks and billing in PostgreSQL 16.",
      "Add JWT authentication with refresh token rotation (family tracking) and RBAC middleware.",
      "Handle Stripe checkout, billing portal and webhooks for subscription lifecycle events.",
      "Use Redis 7 for sessions, caching and per-IP and per-user rate limiting, and expose analytics endpoints for the dashboard.",
    ],
    features: [
      "Multi-tenant organisation and member management.",
      "Role-based access control across projects and tasks.",
      "Stripe subscriptions and webhook processing.",
      "Kanban tasks, comments, attachments and real-time dashboard analytics.",
    ],
    results: [
      { value: "2", label: "Applications (web + API)" },
      { value: "RBAC", label: "Role-based access control" },
      { value: "Stripe", label: "Subscription billing" },
      { value: "Docker", label: "Containerised stack" },
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Node.js", "Express", "PostgreSQL", "Redis", "Stripe", "Docker"],
    github: "https://github.com/BasaSohan/nexus-saas",
    visual: "mesh",
    accent: "#7a6bff",
    complexity: "High",
    challenges: [
      "Tenant isolation and role-based access",
      "Subscription lifecycle events arrive asynchronously",
      "Access tokens must expire without locking users out",
    ],
    solution:
      "Model organisations and members in PostgreSQL, enforce RBAC middleware, rotate refresh-token families, and handle Stripe webhooks with Redis rate limits.",
  },
  {
    slug: "ecommerce-microservices",
    title: "E-Commerce Microservices Platform",
    subtitle: "Seven Spring Boot services with Kafka and service discovery",
    category: "Distributed Systems",
    year: "2026",
    featured: true,
    summary:
      "An event-driven e-commerce backend split into independent services behind a gateway, with service discovery, JWT auth and circuit breakers.",
    impact:
      "Splits the backend into 7 Spring Boot services with Kafka events, Eureka discovery and circuit breakers.",
    problem:
      "A monolith couples deployments and fails as one unit under load. Checkout, inventory and payment need independent scaling and fault isolation.",
    contribution:
      "Designed service boundaries, configured Spring Cloud Gateway for routing, auth and rate limiting, wired Eureka for service discovery and Kafka for asynchronous service events.",
    approach: [
      "Define services: gateway, product, order, payment, inventory, user and notification.",
      "Register services with Eureka and route traffic through Spring Cloud Gateway.",
      "Protect endpoints with JWT auth, Redis rate limiting and logging filters.",
      "Run the order flow as a Saga orchestration with an Outbox pattern and Kafka events (with dead letter topics).",
      "Add Resilience4j circuit breakers, retries and Feign fallbacks for downstream failures.",
    ],
    features: [
      "API gateway with JWT auth, rate limiting, retry and circuit breaker filters.",
      "Service discovery and load balancing with Eureka.",
      "CQRS in the product service, Saga orchestration and an Outbox table in the order service.",
      "Idempotent payment handling with automatic refund and multi-stage Dockerfiles.",
    ],
    results: [
      { value: "7", label: "Microservices" },
      { value: "Kafka", label: "Async events" },
      { value: "Eureka", label: "Service discovery" },
      { value: "Docker", label: "Containerised" },
    ],
    stack: ["Java", "Spring Boot", "Spring Cloud Gateway", "Eureka", "Apache Kafka", "Resilience4j", "JWT", "Docker"],
    github: "https://github.com/BasaSohan/week11-ecommerce-microservices",
    visual: "orbit",
    accent: "#ff7a52",
    complexity: "High",
    challenges: [
      "Checkout spans seven independent services",
      "A downstream failure must not lose an order",
      "Payment events can arrive more than once",
    ],
    solution:
      "Use Saga orchestration with an Outbox table and Kafka events, add Resilience4j circuit breakers with Feign fallbacks, and make payment handling idempotent.",
  },
];

export const moreProjects = [
  { name: "Production Deployment & DevOps Pipeline", desc: "E-commerce stack on AWS EKS with GitHub Actions CI/CD, RDS PostgreSQL and ElastiCache Redis.", url: "https://github.com/BasaSohan/week12-production-deployment", tech: "AWS · Kubernetes · GitHub Actions" },
  { name: "Data Cleaning & Quality Pipeline", desc: "Messy Titanic dataset (895×13) cleaned to 891×15 with 17 logged steps and a DQ score of 95.4/100.", url: "https://github.com/BasaSohan/DataAnalytics-L1-DataCleaning", tech: "Python · Pandas" },
  { name: "Retail Sales Exploratory Analysis", desc: "Revenue trends, cohorts, Pareto and seasonality on 34,500 retail transactions.", url: "https://github.com/BasaSohan/DataAnalytics-L1-EDARetailSales", tech: "Python · Jupyter" },
  { name: "Sales Forecasting", desc: "SARIMA, Prophet and XGBoost forecasts with anomaly detection and demand segmentation.", url: "https://github.com/BasaSohan/SalesForecasting_-Sohan_Basa-", tech: "Python · Prophet · XGBoost" },
  { name: "Portfolio — High-Tech 3D Site", desc: "This portfolio: Next.js 16, React Three Fiber scenes, motion and animated case studies.", url: "https://github.com/BasaSohan/portfolio-hightech", tech: "Next.js · TypeScript · Three.js" },
  { name: "MalCL — Continual Malware Classification", desc: "Continual-learning experiments for malware classification with documented benchmark results.", url: "https://github.com/BasaSohan/MalCL", tech: "Python" },
  { name: "Lenword — Founder Platform", desc: "TypeScript web platform with a PostgreSQL backend.", url: "https://github.com/BasaSohan/Lenword_founder.org", tech: "TypeScript · PL/pgSQL" },
  { name: "Secure E-Commerce Platform", desc: "Spring Security with JWT, RBAC, OAuth2, TOTP 2FA and tenant isolation.", url: "https://github.com/BasaSohan/week9-secure-ecommerce", tech: "Java · Spring Security" },
  { name: "Task Manager — Full Stack", desc: "React 18 + TypeScript frontend and Spring Boot 3 backend with WebSocket updates.", url: "https://github.com/BasaSohan/week8-task-manager-fullstack", tech: "React · Spring Boot" },
  { name: "12-Week Engineering Series", desc: "Portfolio, task manager, library system, weather app, e-commerce frontend and backend, Spring Boot blog API and enterprise dashboard.", url: "https://github.com/BasaSohan?tab=repositories", tech: "Java · JavaScript · TypeScript" },
];

export const contactLinks = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}`, icon: "mail" as const },
  { label: "GitHub", value: "github.com/BasaSohan", href: profile.github, icon: "github" as const },
  { label: "LinkedIn", value: "linkedin.com/in/sohanbasa", href: profile.linkedin, icon: "linkedin" as const },
];
