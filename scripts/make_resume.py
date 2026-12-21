#!/usr/bin/env python3
"""Generate public/resume.pdf from verified LinkedIn + GitHub data.

Uses only the Python standard library: builds a clean A4 PDF with
Helvetica base fonts. Run:  python3 scripts/make_resume.py
"""
from pathlib import Path

W, H = 595.28, 841.89
ML, MR = 46.0, 46.0
CW = W - ML - MR
TOP = 828.0
BOTTOM = 46.0

INK = (0.06, 0.09, 0.16)
BODY = (0.16, 0.19, 0.25)
SOFT = (0.38, 0.42, 0.5)
ACCENT = (0.37, 0.25, 0.72)
RULE = (0.82, 0.84, 0.88)

FONTS = {"R": "F1", "B": "F2", "I": "F3"}


def esc(text: str) -> str:
    return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


class Doc:
    def __init__(self):
        self.pages = []
        self.ops = []
        self.y = TOP

    def new_page(self):
        self.ops = []
        self.pages.append(self.ops)
        self.y = TOP

    def text(self, x, y, s, font="R", size=9.5, color=BODY):
        r, g, b = color
        self.ops.append(
            f"BT /{FONTS[font]} {size:.2f} Tf {r:.3f} {g:.3f} {b:.3f} rg "
            f"{x:.2f} {y:.2f} Td ({esc(s)}) Tj ET"
        )

    def rule(self, y, x0=ML, x1=W - MR, color=RULE, width=0.6):
        r, g, b = color
        self.ops.append(
            f"{r:.3f} {g:.3f} {b:.3f} RG {width} w {x0:.2f} {y:.2f} m {x1:.2f} {y:.2f} l S"
        )

    def need(self, h):
        if self.y - h < BOTTOM:
            self.new_page()

    def section(self, title):
        self.need(34)
        self.y -= 14
        self.text(ML, self.y, title.upper(), "B", 9.2, ACCENT)
        self.y -= 5
        self.rule(self.y)
        self.y -= 12

    def wrap(self, s, size, indent=0.0):
        # Approximate Helvetica width: 0.5 * size per character on average.
        max_chars = max(20, int((CW - indent) / (size * 0.505)))
        words = s.split()
        lines, cur = [], ""
        for w in words:
            cand = w if not cur else f"{cur} {w}"
            if len(cand) <= max_chars:
                cur = cand
            else:
                lines.append(cur)
                cur = w
        if cur:
            lines.append(cur)
        return lines

    def para(self, s, size=9.3, leading=12.4, font="R", color=BODY, indent=0.0):
        for line in self.wrap(s, size, indent):
            self.need(leading)
            self.text(ML + indent, self.y, line, font, size, color)
            self.y -= leading

    def bullet(self, s, size=9.2, leading=12.0):
        lines = self.wrap(s, size, 10)
        self.need(leading)
        self.text(ML + 2, self.y, "-", "B", size, ACCENT)
        self.text(ML + 12, self.y, lines[0], "R", size, BODY)
        self.y -= leading
        for line in lines[1:]:
            self.need(leading)
            self.text(ML + 12, self.y, line, "R", size, BODY)
            self.y -= leading

    def item(self, title, meta):
        self.need(30)
        self.text(ML, self.y, title, "B", 9.9, INK)
        self.y -= 11.2
        if meta:
            self.text(ML, self.y, meta, "I", 8.7, SOFT)
            self.y -= 11.6
        else:
            self.y -= 2

    def build(self):
        objects = []

        def add(obj: bytes) -> int:
            objects.append(obj)
            return len(objects)

        font_regular = add(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>")
        font_bold = add(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>")
        font_italic = add(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>")
        pages_id = add(b"")  # placeholder, filled below

        page_ids = []
        for ops in self.pages:
            stream = ("\n".join(ops) + "\n").encode("cp1252", errors="replace")
            content_id = add(
                f"<< /Length {len(stream)} >>\nstream\n".encode() + stream + b"endstream"
            )
            page_id = add(
                (
                    f"<< /Type /Page /Parent {pages_id} 0 R /MediaBox [0 0 {W:.2f} {H:.2f}] "
                    f"/Resources << /Font << /F1 {font_regular} 0 R /F2 {font_bold} 0 R /F3 {font_italic} 0 R >> >> "
                    f"/Contents {content_id} 0 R >>"
                ).encode()
            )
            page_ids.append(page_id)

        kids = " ".join(f"{pid} 0 R" for pid in page_ids)
        objects[pages_id - 1] = f"<< /Type /Pages /Kids [{kids}] /Count {len(page_ids)} >>".encode()
        catalog_id = add(f"<< /Type /Catalog /Pages {pages_id} 0 R >>".encode())
        info_id = add(b"<< /Title (Sohan Basa - Resume) /Author (Sohan Basa) >>")

        out = bytearray("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n".encode("latin-1"))
        offsets = [0]
        for i, obj in enumerate(objects, start=1):
            offsets.append(len(out))
            out += f"{i} 0 obj\n".encode() + obj + b"\nendobj\n"
        xref = len(out)
        out += f"xref\n0 {len(objects) + 1}\n".encode()
        out += b"0000000000 65535 f \n"
        for off in offsets[1:]:
            out += f"{off:010d} 00000 n \n".encode()
        out += (
            f"trailer\n<< /Size {len(objects) + 1} /Root {catalog_id} 0 R /Info {info_id} 0 R >>\n"
            f"startxref\n{xref}\n%%EOF\n"
        ).encode()
        return bytes(out)


def main():
    d = Doc()
    d.new_page()

    # ---------- Header ----------
    d.text(ML, d.y, "SOHAN BASA", "B", 22, INK)
    d.y -= 15
    d.text(ML, d.y, "B.Tech CSE Student  |  Data Analytics - AI/ML - Software Development", "R", 10, ACCENT)
    d.y -= 13
    d.text(ML, d.y, "Hyderabad, Telangana, India  |  sohan.basa@gmail.com  |  github.com/BasaSohan  |  linkedin.com/in/sohanbasa", "R", 8.4, SOFT)
    d.y -= 8
    d.rule(d.y, color=(0.45, 0.32, 0.8), width=1.0)

    # ---------- Profile ----------
    d.section("Profile")
    d.para(
        "Third-year B.Tech Computer Science Engineering student at Keshav Memorial Institute of Technology (2024-2028). "
        "Builds data analytics, machine learning and full-stack projects with Python, SQL, Java, Spring Boot and React. "
        "Documents every decision and publishes the evaluation with the code."
    )

    # ---------- Experience ----------
    d.section("Experience")
    d.item(
        "Student Point of Contact & Mentor - Google Student Ambassadors 2026",
        "Student Tribe  |  Hyderabad  |  May 2026 - Present",
    )
    d.bullet("Serve as point of contact and mentor for the Google Student Ambassadors (GSA) 2026 program.")
    d.bullet("Coordinate and guide 150-200 students, and support program activities and communications.")
    d.bullet("Support the GSA 2026 engagement through Student Tribe and its client work with Ping Network Media.")
    d.y -= 3

    for title, meta in [
        ("Business Analyst", "Auspify Technologies  |  Oct 2026 - Nov 2026"),
        ("Developer", "ABC SynergyTech LLP  |  May 2026 - Oct 2026"),
        ("AI & Data Science Intern", "XYlofy AI  |  Jun 2026 - Jul 2026"),
        ("Email Marketing", "GEMA Services Ltd  |  Mar 2026 - May 2026"),
        ("Full Stack Java Developer Intern", "The Developers Arena  |  Feb 2026 - May 2026"),
    ]:
        d.item(title, meta)
        d.y -= 3

    # ---------- Projects ----------
    d.section("Selected Projects")
    projects = [
        ("MAVEN - ASD Detection Model", "Python, MobileNetV3-Small, Bi-LSTM, Self-Attention",
         "Spatiotemporal video classifier for early ASD screening. 96.00% validation accuracy, 0.9953 AUC-ROC, 96.8% sensitivity, 95.2% specificity."),
        ("Financial Transaction Fraud Detection", "Python, scikit-learn, imbalanced-learn",
         "Leakage-safe pipeline on 284,807 transactions (0.173% fraud). Random Forest: PR-AUC 0.862, ROC-AUC 0.966, F1 0.852."),
        ("End-to-End House Price Prediction", "Python, scikit-learn, Pandas",
         "Ames, Iowa housing (2,930 homes, 82 features). Ridge: R2 0.8585, MAE $15,805, MAPE 8.33%, with prediction intervals."),
        ("NLP Sentiment Analysis System", "Python, scikit-learn, TF-IDF, NLTK, pytest",
         "Three-class tweet sentiment on TweetEval (45,615 training tweets). Best macro-F1 0.5617, 39 tests, explicit leak guards."),
        ("Autocomplete & Autocorrect Engine", "Python, NLTK, Streamlit",
         "Context-aware n-gram autocomplete: Precision@3 0.2652 vs 0.2450 for bigram; library autocorrect accuracy 83.3%."),
        ("Retail Customer Segmentation", "Python, Pandas, scikit-learn",
         "RFM scoring and K-Means on 541,909 UCI Online Retail transactions, with cluster profiles and marketing actions."),
        ("Google Play Store Market Intelligence", "Python, Pandas, NLP",
         "Analysis of 10,841 apps and 64,295 reviews: competition matrix, revenue estimates and three market recommendations."),
        ("Nexus - Multi-Tenant SaaS Platform", "Next.js, React, TypeScript, Node.js, Express, PostgreSQL, Redis, Stripe, Docker",
         "SaaS project management platform with multi-tenancy, JWT refresh rotation, RBAC, Stripe billing webhooks and analytics."),
        ("E-Commerce Microservices Platform", "Java, Spring Boot, Spring Cloud Gateway, Eureka, Kafka, Redis, Resilience4j, Docker",
         "Seven services with CQRS, Saga orchestration, Outbox pattern, circuit breakers and Redis token-bucket rate limiting."),
    ]
    for name, stack, desc in projects:
        d.need(28)
        d.text(ML, d.y, name, "B", 9.6, INK)
        d.y -= 10.8
        d.text(ML, d.y, stack, "I", 8.4, SOFT)
        d.y -= 10.8
        d.para(desc, size=8.9, leading=11.4)
        d.y -= 3

    # ---------- Skills ----------
    d.section("Skills")
    for label, items in [
        ("Languages", "Python, Java, SQL, C, JavaScript, TypeScript, Shell, HTML, CSS"),
        ("Data Analytics", "Pandas, NumPy, SQL, Power BI, Tableau, Excel, Data Cleaning, EDA, Data Visualization, Jupyter Notebook"),
        ("AI & Machine Learning", "scikit-learn, imbalanced-learn, Deep Learning, Computer Vision, NLP, MobileNetV3, Bi-LSTM, Self-Attention"),
        ("Backend & Data", "Spring Boot, Spring Security, Spring Data JPA, REST APIs, Spring Cloud Gateway, Apache Kafka, Eureka, Node.js, Express, PostgreSQL, Redis"),
        ("Frontend", "React, Next.js, Redux Toolkit, React Query, Zustand, Tailwind CSS"),
        ("Cloud & DevOps", "Docker, Docker Compose, Kubernetes (EKS), AWS, GitHub Actions, Flyway, Nginx, Linux, Git"),
    ]:
        d.need(26)
        d.text(ML, d.y, label, "B", 9.0, INK)
        d.y -= 10.8
        d.para(items, size=8.9, leading=11.2)
        d.y -= 2

    # ---------- Education ----------
    d.section("Education")
    d.item("Keshav Memorial Institute of Technology", "B.Tech - Computer Science & Engineering  |  2024 - 2028")
    d.item("SR Junior College", "Intermediate - MPC  |  Jun 2022 - May 2024")
    d.item("St. Martin's High School", "SSC  |  Jun 2021 - May 2022")

    # ---------- Certifications ----------
    d.section("Certifications (18)")
    certs = (
        "Advance SQL (Kaggle, Jan 2026); JPMorganChase Software Engineering Job Simulation (Forage, Jan 2026); "
        "AWS Solutions Architecture Job Simulation (Forage, Jan 2026); Intro to SQL (Kaggle, Oct 2025); "
        "Tata Data Visualisation Job Simulation (Forage, Sep 2025); Machine Learning with Python (Cognitive Class, Jul 2025); "
        "SQL and Relational Databases 101 (Cognitive Class, Jul 2025); Applied Data Science with Python L2 (IBM, Jul 2025); "
        "Machine Learning with Python L1 (IBM, Jul 2025); Data Analysis with Python (Cognitive Class, Mar 2025); "
        "Data Visualization with Python (Cognitive Class, Mar 2025); Accenture Data Analytics & Visualization Job Simulation (Forage, Mar 2025); "
        "Deloitte Australia Data Analytics Job Simulation (Forage, Mar 2025); Data Analytics Essentials (Cisco, Mar 2025); "
        "Data Analysis Using Python (IBM, Mar 2025); Data Visualization Using Python (IBM, Mar 2025); "
        "Python 101 for Data Science (Cognitive Class, Feb 2025); Python for Data Science (IBM, Feb 2025)."
    )
    d.para(certs, size=8.7, leading=11.0)

    out_path = Path(__file__).resolve().parent.parent / "public" / "resume.pdf"
    out_path.write_bytes(d.build())
    print(f"Wrote {out_path} ({out_path.stat().st_size} bytes, {len(d.pages)} page(s))")


if __name__ == "__main__":
    main()
