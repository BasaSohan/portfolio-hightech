// Skill categories built only from tools that appear in Sohan's LinkedIn data
// and public GitHub repositories (READMEs, configs and source files).

export interface SkillCategory {
  id: string;
  name: string;
  short: string;
  color: string;
  tagline: string;
  description: string;
  skills: string[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: "languages",
    name: "Programming Languages",
    short: "Languages",
    color: "#c9ff3d",
    tagline: "Core languages used across every project",
    description:
      "Python for data and ML, Java for Spring services, SQL for data work, and JavaScript / TypeScript for web applications.",
    skills: ["Python", "Java", "SQL", "C", "JavaScript", "TypeScript", "Shell"],
  },
  {
    id: "frontend",
    name: "Frontend Development",
    short: "Frontend",
    color: "#4de8b0",
    tagline: "Interfaces, state and styling",
    description:
      "React and Next.js App Router interfaces, typed state with Redux Toolkit, React Query and Zustand, styled with Tailwind CSS.",
    skills: ["React", "Next.js", "Redux Toolkit", "React Query", "Zustand", "Tailwind CSS", "HTML", "CSS"],
  },
  {
    id: "backend",
    name: "Backend Development",
    short: "Backend",
    color: "#7a6bff",
    tagline: "APIs, services and event-driven systems",
    description:
      "Spring Boot and Spring Cloud services, Express REST APIs, JWT auth, service discovery, Kafka messaging and typed Feign clients.",
    skills: [
      "Spring Boot",
      "Spring Security",
      "Spring Data JPA",
      "REST APIs",
      "Spring Cloud Gateway",
      "Netflix Eureka",
      "Apache Kafka",
      "Feign",
      "Node.js",
      "Express",
      "JWT Auth",
    ],
  },
  {
    id: "ai",
    name: "Artificial Intelligence",
    short: "AI",
    color: "#58c7ff",
    tagline: "Applied AI across vision, language and data",
    description:
      "Applied computer vision, natural language processing and machine learning, plus completed LinkedIn Learning courses in generative AI.",
    skills: ["Machine Learning", "Deep Learning", "Computer Vision", "NLP", "Generative AI"],
  },
  {
    id: "ml",
    name: "Machine Learning",
    short: "ML",
    color: "#ff7a52",
    tagline: "Models, imbalance handling and forecasting",
    description:
      "scikit-learn pipelines for classification and regression, imbalance strategies, clustering, dimensionality reduction and time-series forecasting.",
    skills: [
      "scikit-learn",
      "imbalanced-learn",
      "SMOTE",
      "Random Forest",
      "XGBoost",
      "Prophet",
      "SARIMA",
      "K-Means",
      "PCA",
    ],
  },
  {
    id: "deep-learning",
    name: "Deep Learning",
    short: "Deep Learning",
    color: "#ff5c7a",
    tagline: "Video and sequence models",
    description:
      "Built the MAVEN ASD detection model: a MobileNetV3-Small backbone, a 2-layer Bidirectional LSTM and multi-head self-attention.",
    skills: ["MobileNetV3-Small", "Bidirectional LSTM", "Multi-head Self-Attention", "Transfer Learning"],
  },
  {
    id: "databases",
    name: "Databases",
    short: "Databases",
    color: "#3dd6ad",
    tagline: "Relational storage and caching",
    description:
      "PostgreSQL 16 schemas with UUIDs and indexes, Redis 7 for cache, sessions and rate limits, and PL/pgSQL in the Lenword backend.",
    skills: ["PostgreSQL", "Redis", "PL/pgSQL", "Relational Databases"],
  },
  {
    id: "cloud",
    name: "Cloud & DevOps",
    short: "Cloud & DevOps",
    color: "#7fd4ff",
    tagline: "Build, ship and observe",
    description:
      "Docker and Compose for local and production stacks, AWS EKS deployments with GitHub Actions, Nginx, Flyway migrations and observability tools.",
    skills: [
      "Docker",
      "Docker Compose",
      "Kubernetes (EKS)",
      "AWS",
      "GitHub Actions",
      "Nginx",
      "Flyway",
      "Linux",
      "Prometheus",
      "Grafana",
      "Zipkin",
    ],
  },
  {
    id: "analytics",
    name: "Data Analytics",
    short: "Data Analytics",
    color: "#3dd6ad",
    tagline: "From raw data to decisions",
    description:
      "Exploratory analysis, cleaning pipelines, visualisation and dashboards built with Pandas, NumPy, Matplotlib, Jupyter, Power BI, Tableau and Excel.",
    skills: [
      "Pandas",
      "NumPy",
      "Power BI",
      "Tableau",
      "Excel",
      "Data Cleaning",
      "EDA",
      "Data Visualization",
      "Jupyter Notebook",
      "Matplotlib",
    ],
  },
  {
    id: "tools",
    name: "Developer Tools",
    short: "Dev Tools",
    color: "#9be6a9",
    tagline: "Everyday engineering toolkit",
    description:
      "Version control, testing, API documentation and build tooling used across the repositories.",
    skills: ["Git", "GitHub", "Streamlit", "pytest", "OpenAPI v3", "Maven"],
  },
];
