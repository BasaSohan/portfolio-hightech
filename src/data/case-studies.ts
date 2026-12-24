// Extended case-study content. All facts come from the GitHub repository
// READMEs and evaluation outputs of github.com/BasaSohan (read Dec 2026).

export type Track = "AI & ML" | "Data Analytics" | "Full-Stack";

export interface ArchLayer {
  title: string;
  note?: string;
  items: string[];
}

export interface WorkflowStep {
  title: string;
  detail: string;
}

export interface Challenge {
  challenge: string;
  solution: string;
}

export interface GalleryItem {
  src: string;
  caption: string;
}

export interface CaseStudy {
  slug: string;
  track: Track;
  spotlight?: boolean;
  objectives: string[];
  contributions: string[];
  architectureSummary: string;
  architecture: ArchLayer[];
  stackGroups: { label: string; items: string[] }[];
  workflow: WorkflowStep[];
  challenges: Challenge[];
  outcome: string;
  gallery: GalleryItem[];
  demo?: string;
}

export const trackLabel: Record<Track, string> = {
  "AI & ML": "AI & Machine Learning",
  "Data Analytics": "Data Analytics",
  "Full-Stack": "Full-Stack Engineering",
};

export const caseStudies: Record<string, CaseStudy> = {
  "neuro-agent": {
    slug: "neuro-agent",
    track: "AI & ML",
    spotlight: true,
    objectives: [
      "Turn an uploaded EEG recording into a review-ready report by running five bounded agents in order.",
      "Keep the acceptance rule deterministic so no agent can quietly redefine what is acceptable.",
      "Score left/right motor-imagery trials with a trained FBCNet model and calibrated confidence.",
      "Trace every number in the report to the stage that produced it.",
      "Record the human reviewer decision beside the automated verdict without overwriting it.",
    ],
    contributions: [
      "Built the FastAPI backend and the five-node LangGraph pipeline: validation, signal, prediction, decision and report.",
      "Implemented deterministic policy v2.1 with six gates, six verdicts, frozen thresholds and a bounded recheck budget.",
      "Trained FBCNet v1 and added temperature calibration (T = 1.6995) plus a CSP+LDA baseline on the same split.",
      "Built the React 19 review workspace: upload, evidence checks, animated agent pipeline, Signal Lens and review brief.",
      "Added a Docker Compose demo, an n8n step-wise HTTP API, a JSONL reviewer feedback store and 13 test modules.",
    ],
    architectureSummary:
      "One FastAPI process serves the JSON API and the built React app. An upload is stored and hashed, then passes through validation, MNE signal cleaning, FBCNet prediction, the deterministic policy and the evidence report. The review workspace polls each stage and shows the automated verdict beside the human decision.",
    architecture: [
      { title: "Ingestion", note: "FastAPI + Pydantic", items: ["Multipart upload (.edf, .fif, .bdf)", "Stored unchanged and hashed first", "/jobs, /live-jobs and /internal/* step routes"] },
      { title: "Signal", note: "MNE + NumPy", items: ["160 Hz, 8–30 Hz band-pass", "Average reference, 0.5–3.5 s trials locked to T1/T2", "Per-epoch quality: >25% above 300 µV or flat channel = poor"] },
      { title: "Prediction", note: "PyTorch", items: ["FBCNet v1 (64 ch, 481 samples)", "Temperature calibration (T = 1.6995)", "CSP+LDA baseline (0.5537)"] },
      { title: "Policy", note: "v2.1, deterministic", items: ["6 gates: input_valid · signal_quality · classification_available · enough_trials · trial_agreement · confidence_discriminative", "6 verdicts with a bounded recheck budget"] },
      { title: "Evidence & review", note: "Audit trail", items: ["Immutable EvidenceBundle (schema 1.0)", "Human approve / mark_uncertain / override", "JSONL feedback store"] },
    ],
    stackGroups: [
      { label: "Backend", items: ["Python", "FastAPI", "uvicorn", "Pydantic", "LangGraph"] },
      { label: "Signal & model", items: ["MNE", "NumPy", "PyTorch", "FBCNet v1", "CSP+LDA baseline", "Temperature calibration"] },
      { label: "Frontend", items: ["React 19", "Vite 8", "Tailwind CSS 4", "Three.js", "Radix UI", "Lucide"] },
      { label: "Platform & QA", items: ["Docker Compose", "n8n webhook", "13 test modules"] },
    ],
    workflow: [
      { title: "Upload and validate", detail: "The recording is stored unchanged and hashed before any stage reads it; validation checks channels, sampling rate and T1/T2 events." },
      { title: "Clean and measure", detail: "The signal stage applies 160 Hz resampling, an 8–30 Hz band-pass and average reference, then cuts 0.5–3.5 s trials locked to T1/T2." },
      { title: "Predict with calibration", detail: "FBCNet v1 scores the trials and returns the predicted hand, per-class probabilities, vote counts and calibration metadata." },
      { title: "Apply the policy", detail: "Six deterministic gates run in strict order and return ACCEPT, ACCEPT_WITH_WARNING, RECHECK_QUALITY, RETURN_UNCERTAIN, REQUEST_HUMAN_REVIEW or REJECT_INVALID_INPUT." },
      { title: "Build the evidence report", detail: "Provenance, measurements, signals, gates and allowed actions go into an immutable evidence bundle and JobReport; the workspace polls live updates." },
      { title: "Human review", detail: "A reviewer records approve, mark_uncertain or override with a comment; the automated verdict is preserved beside it." },
    ],
    challenges: [
      {
        challenge: "The model was overconfident: mean confidence was 0.7225 while test accuracy was 0.6102.",
        solution: "Fit temperature scaling on validation (T = 1.6995). On 708 held-out epochs ECE fell from 0.1226 to 0.0785 and Brier score from 0.521 to 0.4944.",
      },
      {
        challenge: "One noisy epoch or a flat channel can corrupt the verdict.",
        solution: "Gate on per-epoch quality: more than 25% of epochs above 300 µV or any flat EEG channel is poor quality, which triggers a recheck or human review.",
      },
      {
        challenge: "A language model should not be able to rewrite the acceptance rule.",
        solution: "Keep policy v2.1 deterministic with frozen thresholds recorded in evidence.provenance.thresholds, and authorise actions only from the evidence allowlist.",
      },
      {
        challenge: "Live progress stayed on working when only the final report held completed updates.",
        solution: "Merge the report's completed agent updates into the polled list on the client when the live entry settles, without changing the stored server state.",
      },
    ],
    outcome:
      "Ships a five-agent EEG review pipeline on FastAPI with deterministic policy v2.1, FBCNet v1 at 0.6102 test accuracy on 708 held-out epochs, calibrated confidence (ECE 0.0785), a 13-module test suite and a Docker Compose demo.",
    gallery: [],
  },

  "maven-asd-detection": {
    slug: "maven-asd-detection",
    track: "AI & ML",
    spotlight: true,
    objectives: [
      "Classify behavioural video clips as ASD or typically developing (TD) with high sensitivity.",
      "Combine spatial appearance cues and temporal motion cues in one end-to-end model.",
      "Keep the visual backbone lightweight by using MobileNetV3-Small.",
      "Expose frame-level attention weights so predictions can be inspected.",
      "Publish a reproducible training and evaluation pipeline.",
    ],
    contributions: [
      "Designed the video classifier: MobileNetV3-Small CNN backbone feeding a 2-layer Bidirectional LSTM.",
      "Added a multi-head self-attention head (4 heads) that outputs frame importance weights with each prediction.",
      "Trained the backbone at a lower learning rate than the LSTM head (ImageNet transfer learning, BCE loss).",
      "Tracked validation accuracy, sensitivity, specificity and AUC-ROC through training and kept the best epoch.",
      "Published the model, evaluation code and supporting modules on GitHub.",
    ],
    architectureSummary:
      "A clip passes through a pretrained CNN for frame features, a Bi-LSTM for motion dynamics and a self-attention head for interpretable classification. The model returns an ASD probability together with frame attention weights.",
    architecture: [
      { title: "Input", note: "Behavioural video", items: ["Video clip", "Sampled frame sequence (224×224)"] },
      { title: "Spatial encoder", note: "Per-frame features", items: ["MobileNetV3-Small (ImageNet pretrained)", "Fine-tuned at 0.1× learning rate"] },
      { title: "Temporal encoder", note: "Motion dynamics", items: ["2-layer Bidirectional LSTM", "hidden = 256, output = 512"] },
      { title: "Attention head", note: "Interpretability", items: ["Multi-head self-attention (4 heads)", "Frame importance weights"] },
      { title: "Output", note: "Binary decision", items: ["ASD probability", "Attention-weighted frames"] },
    ],
    stackGroups: [
      { label: "Modelling", items: ["MobileNetV3-Small", "Bidirectional LSTM", "Multi-head Self-Attention"] },
      { label: "Training", items: ["BCE loss", "Transfer learning", "Differential learning rates"] },
      { label: "Evaluation", items: ["AUC-ROC", "Accuracy 96.00%", "Sensitivity 96.8%", "Specificity 95.2%"] },
    ],
    workflow: [
      { title: "Dataset preparation", detail: "Organise the labelled ASD/TD behavioural video data for training, validation and testing (4,840 + 4,840 clips in the anonymised dataset)." },
      { title: "Frame sampling", detail: "Turn each clip into a frame sequence that fits the spatial encoder." },
      { title: "Spatial features", detail: "Pass frames through the pretrained MobileNetV3-Small backbone." },
      { title: "Temporal modelling", detail: "Feed frame embeddings to the Bi-LSTM to learn motion patterns across time." },
      { title: "Attention and prediction", detail: "Apply multi-head self-attention and produce a binary ASD probability with frame weights." },
      { title: "Evaluation and reporting", detail: "Select the best checkpoint (epoch 68) and report AUC-ROC, accuracy, sensitivity and specificity." },
    ],
    challenges: [
      {
        challenge: "Training a deep video model on limited paediatric behavioural data can overfit quickly.",
        solution: "Start from ImageNet-pretrained MobileNetV3-Small weights and fine-tune the CNN at 10× lower learning rate than the LSTM head.",
      },
      {
        challenge: "Clinical screening cares about missed ASD cases, not just raw accuracy.",
        solution: "Report sensitivity and specificity with validation accuracy and AUC-ROC, and track the best checkpoint.",
      },
      {
        challenge: "A black-box video decision is hard for a clinician to trust.",
        solution: "Add multi-head self-attention with frame importance weights, so each prediction shows which frames drove it.",
      },
      {
        challenge: "Video sequences are expensive on GPU memory and time.",
        solution: "Use a compact MobileNetV3-Small backbone and a 2-layer Bi-LSTM (about 35 s per epoch on an RTX 3050 6 GB).",
      },
    ],
    outcome:
      "The selected checkpoint reached 96.00% validation accuracy, 0.9953 AUC-ROC, 96.8% sensitivity and 95.2% specificity, with frame-level attention weights returned for each decision.",
    gallery: [],
  },

  "fraud-detection": {
    slug: "fraud-detection",
    track: "AI & ML",
    objectives: [
      "Detect fraudulent card transactions in a dataset where only 0.173% of rows are fraud.",
      "Compare class-imbalance strategies fairly under leakage-safe validation.",
      "Choose a model on PR-AUC instead of misleading accuracy.",
      "Translate the confusion matrix into a euro business cost.",
      "Publish figures, reports and a saved model for reuse.",
    ],
    contributions: [
      "Built the scikit-learn and imbalanced-learn pipeline with preprocessing inside cross-validation.",
      "Benchmarked logistic regression (baseline, class weights, SMOTE) and Random Forest (class weights).",
      "Selected Random Forest with class weighting on PR-AUC and ran a threshold scan.",
      "Added a cost table in euros so technical metrics map to business impact.",
      "Exported figures, a model artefact and a QA report.",
    ],
    architectureSummary:
      "Raw transactions are split before any transformation, then preprocessed and fed to candidate models under several class-strategy configurations. Every model is scored on the same test split and converted into both metrics and cost.",
    architecture: [
      { title: "Data", items: ["Credit Card Fraud dataset", "284,807 rows × 31 columns", "492 fraud cases (0.173%)"] },
      { title: "Leak-safe split", items: ["Train / test split first", "Preprocessing fitted on train only"] },
      { title: "Imbalance strategies", items: ["Baseline (no rebalancing)", "class_weight", "SMOTE (imbalanced-learn)"] },
      { title: "Candidate models", items: ["Logistic Regression", "Random Forest"] },
      { title: "Evaluation", items: ["PR-AUC (primary)", "ROC-AUC, recall, precision, F1", "Cost in euros per model"] },
      { title: "Outputs", items: ["Saved model (.joblib)", "8 evaluation figures", "QA report + app entry point"] },
    ],
    stackGroups: [
      { label: "Language", items: ["Python"] },
      { label: "Modelling", items: ["scikit-learn", "imbalanced-learn", "Random Forest", "Logistic Regression", "SMOTE"] },
      { label: "Data & visualisation", items: ["Pandas", "NumPy", "Matplotlib"] },
    ],
    workflow: [
      { title: "Load and verify data", detail: "Check 284,807 × 31 records, target balance and duplicate rows." },
      { title: "Split first", detail: "Hold out a test set before any scaling or resampling to prevent leakage." },
      { title: "Compare strategies", detail: "Run logistic regression baseline, class weights and SMOTE variants, plus Random Forest with class weights." },
      { title: "Select on PR-AUC", detail: "Rank models by precision-recall AUC, then inspect ROC-AUC, recall and precision." },
      { title: "Threshold scan", detail: "Test decision thresholds and compute expected euro cost from false positives and false negatives." },
      { title: "Publish outputs", detail: "Save the selected model and generate the figure set and QA report." },
    ],
    challenges: [
      {
        challenge: "99.827% of transactions are legitimate, so accuracy is meaningless.",
        solution: "Make PR-AUC the primary selection metric and report recall, precision and F1 per class.",
      },
      {
        challenge: "Naive resampling leaks test information and inflates scores.",
        solution: "Split the data first and apply all preprocessing and resampling inside the training fold.",
      },
      {
        challenge: "SMOTE lifts recall but can flood the bank with false alarms.",
        solution: "Show the precision-recall trade-off per strategy and a euro cost table next to the statistical metrics.",
      },
      {
        challenge: "A single default threshold may not fit the business cost of errors.",
        solution: "Add a threshold scan over the selected model and include it in the figure set.",
      },
    ],
    outcome:
      "Random Forest with class weighting delivered the best PR-AUC (0.862), ROC-AUC 0.966, recall 0.796, precision 0.918 and F1 0.852, with an estimated cost of €5,185. The SMOTE baseline reached 0.908 recall but precision of 0.106, showing why PR-AUC and cost matter.",
    gallery: [
      { src: "/projects/fraud-detection/class_balance.jpg", caption: "Class balance: 492 fraud cases in 284,807 transactions." },
      { src: "/projects/fraud-detection/pr_roc_curves.jpg", caption: "Precision-recall and ROC curves for the compared models." },
      { src: "/projects/fraud-detection/confusion_matrix_best.jpg", caption: "Confusion matrix of the selected Random Forest model." },
      { src: "/projects/fraud-detection/feature_importance.jpg", caption: "Feature importance of the selected model." },
    ],
  },

  "house-price-prediction": {
    slug: "house-price-prediction",
    track: "AI & ML",
    objectives: [
      "Predict residential sale prices from property characteristics in the Ames, Iowa housing data.",
      "Keep preprocessing inside cross-validation so the evaluation stays leak-free.",
      "Compare linear baselines with regularised regression models.",
      "Report error in dollars and percent, plus uncertainty around each prediction.",
      "Document data quality and model behaviour with figures.",
    ],
    contributions: [
      "Verified the dataset on load: 2,930 rows × 82 columns, 0 duplicate rows.",
      "Explored the target distribution (median $160,000, mean $180,796, skew 1.74) and multicollinearity.",
      "Built the scikit-learn preprocessing and training pipeline, then compared Linear Regression, Ridge and Lasso.",
      "Selected Ridge (α = 100) and generated prediction intervals.",
      "Published figures, the saved model and a QA report.",
    ],
    architectureSummary:
      "The housing table goes through a verified load and preprocessing pipeline, then three linear model families are compared with cross-validation. The chosen Ridge model is used to produce point estimates with prediction intervals.",
    architecture: [
      { title: "Data", items: ["Ames, Iowa housing (parquet)", "2,930 rows × 82 columns", "Target: saleprice (USD)"] },
      { title: "Data checks", items: ["Duplicate and missing checks", "Target skew: 1.74", "Multicollinearity review"] },
      { title: "Preprocessing", items: ["scikit-learn pipeline", "Fitted inside CV folds"] },
      { title: "Models", items: ["Linear Regression (baseline)", "Ridge (α = 100)", "Lasso (α = 0.001)"] },
      { title: "Evaluation", items: ["MAE", "RMSE", "MAPE", "R²", "Prediction intervals"] },
      { title: "Outputs", items: ["Saved model (.joblib)", "9 figures", "QA report"] },
    ],
    stackGroups: [
      { label: "Language", items: ["Python"] },
      { label: "Modelling", items: ["scikit-learn", "Ridge", "Lasso", "Linear Regression"] },
      { label: "Data & visualisation", items: ["Pandas", "NumPy", "Matplotlib", "Jupyter"] },
    ],
    workflow: [
      { title: "Load and profile", detail: "Read the parquet file, confirm shape and duplicates, and profile the target." },
      { title: "Explore structure", detail: "Inspect numeric and categorical profiles, target skew and multicollinearity." },
      { title: "Build the pipeline", detail: "Put all preprocessing in a scikit-learn pipeline fitted per CV fold." },
      { title: "Cross-validate models", detail: "Compare linear regression, Ridge and Lasso on the same folds." },
      { title: "Add uncertainty", detail: "Generate prediction intervals around the best model's estimates." },
      { title: "Report", detail: "Save the model and produce comparison, residual and profile figures." },
    ],
    challenges: [
      {
        challenge: "Sale prices are strongly right-skewed, which distorts squared-error fits.",
        solution: "Profile and transform the skewed target before fitting, and compare models on both MAE and RMSE.",
      },
      {
        challenge: "82 features are correlated, so ordinary regression overfits.",
        solution: "Regularise with Ridge and Lasso, and pick the penalty with cross-validation.",
      },
      {
        challenge: "A single price estimate hides how uncertain the model is.",
        solution: "Add prediction intervals and residual plots to every evaluation.",
      },
      {
        challenge: "Feature engineering can leak validation information if done before splitting.",
        solution: "Keep the entire preprocessing chain inside the cross-validation pipeline.",
      },
    ],
    outcome:
      "Ridge (α = 100) reached R² 0.8585, MAE $15,805, RMSE $33,685 and MAPE 8.33% on 2,930 homes, ahead of linear regression (R² 0.7684) and Lasso (R² 0.8522).",
    gallery: [
      { src: "/projects/house-price-prediction/cv_comparison.jpg", caption: "Cross-validation comparison of the three regression models." },
      { src: "/projects/house-price-prediction/actual_vs_predicted_best.jpg", caption: "Actual versus predicted sale price for the selected model." },
      { src: "/projects/house-price-prediction/prediction_intervals.jpg", caption: "Prediction intervals show the uncertainty around estimates." },
    ],
  },

  "sentiment-analysis": {
    slug: "sentiment-analysis",
    track: "AI & ML",
    objectives: [
      "Classify tweets into negative, neutral and positive with a leak-safe pipeline.",
      "Compare classic estimator families under one consistent evaluation protocol.",
      "Select the final model on training-fold cross-validation only.",
      "Report per-class quality with macro-F1 as the headline metric.",
      "Protect the result with automated tests, including leakage guards.",
    ],
    contributions: [
      "Implemented preprocessing plus TF-IDF vectorisation and trained Multinomial NB, Logistic Regression and Linear SVM.",
      "Ran 5-fold stratified grid search on macro-F1 using the training data only.",
      "Opened the held-out test split once for final reporting.",
      "Built a SentimentPredictor that returns a label and three-way probabilities.",
      "Wrote 39 pytest tests, including a vocabulary leak guard.",
    ],
    architectureSummary:
      "Tweets are cleaned and vectorised with a TF-IDF pipeline that is fitted on training folds only. Three linear model families are tuned and compared, the best one is scored once on the test set, and the fitted pipeline is saved for inference.",
    architecture: [
      { title: "Dataset", items: ["TweetEval sentiment", "Train 45,615 · Val 2,000", "Test 12,284 (opened once)"] },
      { title: "Preprocessing", items: ["Text cleaning", "TF-IDF vectoriser (train-only vocabulary)"] },
      { title: "Models", items: ["Multinomial NB", "Logistic Regression", "Linear SVM"] },
      { title: "Selection", items: ["GridSearchCV", "5-fold stratified CV", "Scoring: macro-F1"] },
      { title: "Evaluation", items: ["Accuracy, macro / weighted F1", "Per-class table", "Confusion matrix + error analysis"] },
      { title: "Outputs", items: ["Pipeline (.joblib)", "SentimentPredictor API", "39 pytest tests"] },
    ],
    stackGroups: [
      { label: "Language", items: ["Python"] },
      { label: "NLP & modelling", items: ["scikit-learn", "TF-IDF", "Multinomial NB", "Logistic Regression", "Linear SVM", "NLTK"] },
      { label: "Quality", items: ["pytest (39 tests)", "Leak-guard tests", "Pandas", "NumPy", "Matplotlib"] },
    ],
    workflow: [
      { title: "Load TweetEval splits", detail: "Use the official train, validation and test splits with three balanced classes." },
      { title: "Clean text", detail: "Normalise tweets and prepare tokens for vectorisation." },
      { title: "Fit TF-IDF", detail: "Fit vocabulary only on training folds to keep the pipeline leak-free." },
      { title: "Tune three families", detail: "Run 5-fold stratified grid search on macro-F1 for NB, Logistic Regression and Linear SVM." },
      { title: "Score once", detail: "Select the cross-validation winner and evaluate it on the held-out test split exactly once." },
      { title: "Analyse errors", detail: "Inspect genuine misclassifications, class recall and confusion matrices." },
    ],
    challenges: [
      {
        challenge: "Neutral tweets dominate the data, so accuracy rewards the majority class.",
        solution: "Use macro-F1 for tuning and selection, plus per-class recall in the report.",
      },
      {
        challenge: "TF-IDF fitted on all text leaks test information and inflates scores.",
        solution: "Fit the vectoriser inside the training folds and add a pytest leak guard that verifies a train-only vocabulary.",
      },
      {
        challenge: "Tweets are short, noisy and full of slang.",
        solution: "Use word and character signals through TF-IDF with classic linear models, and inspect errors by class and length.",
      },
      {
        challenge: "Repeated tuning on the test set turns it into a validation set.",
        solution: "Run all model selection on cross-validation and score the test split once." ,
      },
    ],
    outcome:
      "Logistic Regression gave the best cross-validated macro-F1 (0.5617; accuracy 0.5721), just ahead of Linear SVM (0.5615) and Multinomial NB (0.5372). All 39 tests pass, including the leakage guard.",
    gallery: [
      { src: "/projects/sentiment-analysis/model_comparison.jpg", caption: "Model comparison: accuracy and F1 across estimator families." },
      { src: "/projects/sentiment-analysis/confusion_matrix_best.jpg", caption: "Confusion matrix of the selected Logistic Regression pipeline." },
      { src: "/projects/sentiment-analysis/cv_boxplot.jpg", caption: "Cross-validation score distribution for model selection." },
    ],
  },
  "customer-segmentation": {
    slug: "customer-segmentation",
    track: "Data Analytics",
    objectives: [
      "Understand purchasing behaviour across 12 months of e-commerce transactions.",
      "Group customers with RFM features and K-Means clustering.",
      "Choose the number of clusters with evidence, not by guess.",
      "Turn each segment into a concrete marketing action.",
    ],
    contributions: [
      "Cleaned the UCI Online Retail dataset (541,909 transactions, Dec 2010 – Dec 2011).",
      "Engineered recency, frequency and monetary value per customer.",
      "Compared elbow and silhouette diagnostics to select k for K-Means.",
      "Profiled clusters by size and revenue share and projected them in PCA space.",
      "Wrote retention and win-back recommendations per segment.",
    ],
    architectureSummary:
      "Raw invoices become customer-level RFM features, then K-Means assigns segments. Diagnostics justify the cluster count and the profiles translate into marketing actions.",
    architecture: [
      { title: "Source", items: ["UCI Online Retail (ID 352)", "541,909 rows × 8 columns"] },
      { title: "Cleaning", items: ["Remove invalid transactions", "Build customer-level view"] },
      { title: "Features", items: ["Recency", "Frequency", "Monetary value"] },
      { title: "Clustering", items: ["Elbow method", "Silhouette score", "K-Means", "PCA projection"] },
      { title: "Outputs", items: ["Cluster profiles", "Revenue share per segment", "Marketing actions"] },
    ],
    stackGroups: [
      { label: "Language", items: ["Python"] },
      { label: "Analytics", items: ["Pandas", "NumPy", "RFM analysis"] },
      { label: "Machine learning", items: ["scikit-learn", "K-Means", "PCA", "Elbow & silhouette"] },
      { label: "Visualisation", items: ["Matplotlib", "Jupyter"] },
    ],
    workflow: [
      { title: "Load transactions", detail: "Read 12 months of invoices and inspect returns, missing IDs and outliers." },
      { title: "Build RFM table", detail: "Aggregate per customer: days since last order, order count and total spend." },
      { title: "Choose k", detail: "Use elbow and silhouette charts to pick a defensible cluster count." },
      { title: "Fit K-Means", detail: "Cluster customers on RFM features and project them to 2D with PCA." },
      { title: "Translate to action", detail: "Profile each segment by size and revenue and write retention, win-back and growth actions." },
    ],
    challenges: [
      {
        challenge: "Transaction logs include cancellations, missing customer IDs and extreme orders.",
        solution: "Clean and aggregate to a customer-level table before any feature scaling or clustering.",
      },
      {
        challenge: "Choosing k by eye is arbitrary and hard to defend.",
        solution: "Use both elbow and silhouette diagnostics and show the evidence.",
      },
      {
        challenge: "Clusters are only useful if a business team can act on them.",
        solution: "Profile revenue share per cluster and attach marketing actions to each segment.",
      },
    ],
    outcome:
      "Customers were segmented from 541,909 raw transactions using RFM and K-Means, with elbow and silhouette evidence, revenue share per cluster and a written marketing action for each segment.",
    gallery: [
      { src: "/projects/customer-segmentation/fig_pca.jpg", caption: "Customer clusters projected into two dimensions with PCA." },
      { src: "/projects/customer-segmentation/fig_cluster_revenue.jpg", caption: "Revenue contribution by cluster." },
      { src: "/projects/customer-segmentation/fig_cluster_profile.jpg", caption: "RFM profile of each customer segment." },
    ],
  },

  "google-play-market-intelligence": {
    slug: "google-play-market-intelligence",
    track: "Data Analytics",
    objectives: [
      "Map supply and demand across Google Play Store categories.",
      "Measure ratings, installs, pricing and market saturation by category.",
      "Bring review sentiment into the market picture.",
      "Deliver three data-backed recommendations for developers.",
    ],
    contributions: [
      "Cleaned and joined two Kaggle datasets: 10,841 apps and 64,295 user reviews.",
      "Built category summaries for ratings, installs and pricing (free vs paid).",
      "Created a competition matrix, category revenue estimates and a developer opportunity map.",
      "Scored review sentiment and related it to categories and review length.",
      "Wrote three recommendations for developers entering the market and shipped a dashboard script.",
    ],
    architectureSummary:
      "App metadata and reviews are cleaned and joined, then summarised by category. Competition, pricing and sentiment analyses feed a short set of market recommendations.",
    architecture: [
      { title: "Sources", items: ["Google Play apps: 10,841 rows", "User reviews: 64,295 rows"] },
      { title: "Cleaning & join", items: ["apps_clean.csv", "apps_reviews_joined.csv", "reviews_scored.csv"] },
      { title: "Category analysis", items: ["Ratings", "Installs", "Pricing (free vs paid)", "Competition matrix"] },
      { title: "Market analysis", items: ["Revenue estimates", "Developer opportunity", "Review sentiment by category"] },
      { title: "Outputs", items: ["Dashboard script", "Figure set", "Three recommendations"] },
    ],
    stackGroups: [
      { label: "Language", items: ["Python"] },
      { label: "Analytics", items: ["Pandas", "NumPy", "Jupyter"] },
      { label: "Text analysis", items: ["Review sentiment scoring"] },
      { label: "Visualisation", items: ["Matplotlib", "Interactive dashboard script"] },
    ],
    workflow: [
      { title: "Prepare both datasets", detail: "Clean app metadata and reviews, fix types and handle missing values." },
      { title: "Join apps with reviews", detail: "Create one analysis table linking reviews to their categories and app attributes." },
      { title: "Summarise categories", detail: "Compare ratings, installs and free vs paid share across categories." },
      { title: "Measure competition", detail: "Build a competition matrix and estimate category revenue." },
      { title: "Score sentiment", detail: "Run sentiment scoring on reviews and slice it by category." },
      { title: "Recommend", detail: "Turn the findings into three recommendations and the dashboard entry point." },
    ],
    challenges: [
      {
        challenge: "Installs are shown as text ranges and prices as strings in the raw data.",
        solution: "Parse both columns into numeric values during cleaning before any aggregation." ,
      },
      {
        challenge: "High ratings do not show whether a category is crowded.",
        solution: "Combine ratings with a competition matrix and revenue estimates to find gaps.",
      },
      {
        challenge: "Review text adds signal that numeric columns miss.",
        solution: "Join the two datasets and score review sentiment by category.",
      },
    ],
    outcome:
      "The analysis covered 10,841 apps and 64,295 reviews, produced category summaries, a competition matrix, revenue estimates and sentiment scores, and ended with three recommendations for developers entering the market.",
    gallery: [
      { src: "/projects/google-play-market-intelligence/avg_rating_by_category.jpg", caption: "Average rating by category." },
      { src: "/projects/google-play-market-intelligence/developer_opportunity.jpg", caption: "Developer opportunity by category." },
      { src: "/projects/google-play-market-intelligence/free_vs_paid.jpg", caption: "Free versus paid app distribution." },
    ],
  },

  "autocomplete-autocorrect": {
    slug: "autocomplete-autocorrect",
    track: "AI & ML",
    objectives: [
      "Build autocomplete and autocorrect from first principles on a real corpus.",
      "Compare unigram, bigram, trigram and interpolated context models.",
      "Measure autocorrect quality against a standard library baseline.",
      "Ship an interactive demo and automated tests.",
    ],
    contributions: [
      "Tokenised The Adventures of Sherlock Holmes into 4,968 sentences and a 7,100-word vocabulary.",
      "Built unigram, bigram, trigram and interpolated context-aware autocomplete engines.",
      "Evaluated Precision@3 and Recall@3 on a held-out sentence-level test split.",
      "Implemented a custom Levenshtein corrector and benchmarked it against pyspellchecker.",
      "Wrapped both engines in a Streamlit app and added pytest tests.",
    ],
    architectureSummary:
      "A Project Gutenberg corpus is tokenised and split 80/20 by sentence. N-gram counts drive four autocomplete methods; edit distance drives autocorrect; a Streamlit UI exposes both.",
    architecture: [
      { title: "Corpus", items: ["Project Gutenberg #1661", "607,504 characters · ~107k words", "4,968 sentences (≥2 tokens)"] },
      { title: "Split & counts", items: ["80 / 20 sentence split (seed 42)", "3,974 train · 994 test sentences", "~27k bigrams · ~34k trigrams"] },
      { title: "Autocomplete", items: ["Unigram frequency", "Bigram", "Trigram", "Interpolated context-aware"] },
      { title: "Autocorrect", items: ["Custom Levenshtein + unigram", "Library baseline (pyspellchecker)"] },
      { title: "Evaluation", items: ["Precision@3 / Recall@3", "Hits out of 19,732", "Confusion matrices"] },
      { title: "Interface", items: ["Streamlit app", "pytest tests"] },
    ],
    stackGroups: [
      { label: "Language", items: ["Python"] },
      { label: "NLP", items: ["NLTK", "N-gram language models", "Levenshtein distance", "pyspellchecker"] },
      { label: "App & QA", items: ["Streamlit", "pytest", "Pandas"] },
    ],
    workflow: [
      { title: "Prepare corpus", detail: "Normalise text, tokenise sentences and words, and drop one-token sentences." },
      { title: "Split and count", detail: "Make an 80/20 sentence split and build unigram, bigram and trigram count tables." },
      { title: "Autocomplete engines", detail: "Implement frequency, bigram, trigram and interpolated context models for top-3 suggestions." },
      { title: "Autocorrect engines", detail: "Implement a Levenshtein + unigram corrector and run pyspellchecker on the same test cases." },
      { title: "Evaluate", detail: "Score suggestions with Precision@3 and Recall@3 and correctors with accuracy and confusion matrices." },
      { title: "Wrap in Streamlit", detail: "Expose both engines in an interactive app and keep behaviour covered with pytest." },
    ],
    challenges: [
      {
        challenge: "Higher-order n-grams are sparse and often unseen in the 103k-token training set.",
        solution: "Interpolate unigram, bigram and trigram context scores, which beat every single-order model (Precision@3 0.2652 vs 0.2450 for bigrams).",
      },
      {
        challenge: "A from-scratch Levenshtein corrector is limited on real typos.",
        solution: "Compare it against pyspellchecker on held-out cases (83.3% library accuracy vs 37.5% custom) and keep both paths.",
      },
      {
        challenge: "Measuring next-word quality needs a clean, repeatable protocol.",
        solution: "Use a fixed sentence-level split and report Precision@3, Recall@3 and hit counts over 19,732 evaluated tokens.",
      },
    ],
    outcome:
      "The context-aware interpolated model reached Precision@3 of 0.2652 (5,233 top-3 hits out of 19,732), ahead of bigram 0.2450, trigram 0.2208 and unigram 0.1057. The library corrector reached 83.3% accuracy.",
    gallery: [
      { src: "/projects/autocomplete-autocorrect/autocomplete_comparison.jpg", caption: "Precision@3 for the four autocomplete methods." },
      { src: "/projects/autocomplete-autocorrect/autocorrect_comparison.jpg", caption: "Custom versus library autocorrect accuracy." },
      { src: "/projects/autocomplete-autocorrect/top20_words.jpg", caption: "Most frequent words in the Sherlock Holmes corpus." },
    ],
  },
  "wine-quality-prediction": {
    slug: "wine-quality-prediction",
    track: "AI & ML",
    objectives: [
      "Predict wine quality class from physicochemical measurements.",
      "Handle class imbalance in the quality scores.",
      "Compare three classifier families under one protocol.",
      "Explain which features drive the predictions.",
      "Ship a reusable model and an interactive predictor.",
    ],
    contributions: [
      "Loaded the UCI red and white wine datasets and analysed class imbalance.",
      "Built the preprocessing and class-balancing pipeline.",
      "Trained and compared SGD, Random Forest and SVC classifiers.",
      "Analysed feature importance, permutation importance and correlations.",
      "Saved the model artefact and added an interactive prediction interface.",
    ],
    architectureSummary:
      "Physicochemical columns are preprocessed and balanced, then three classifiers are trained and compared. Feature importance and permutation importance explain the selected model, which is served through an interactive predictor.",
    architecture: [
      { title: "Data", items: ["UCI Wine Quality", "Red + white wine samples", "Physicochemical features → quality class"] },
      { title: "Preparation", items: ["Feature preprocessing", "Class balancing", "EDA: correlation, feature by quality"] },
      { title: "Models", items: ["SGD classifier", "Random Forest (100 trees)", "Support Vector Classifier"] },
      { title: "Evaluation", items: ["Accuracy, precision, recall, F1", "Confusion matrices"] },
      { title: "Explanation & app", items: ["Feature importance", "Permutation importance", "Interactive predictor"] },
    ],
    stackGroups: [
      { label: "Language", items: ["Python"] },
      { label: "Modelling", items: ["scikit-learn", "SGD", "Random Forest", "SVC"] },
      { label: "Data & visualisation", items: ["Pandas", "NumPy", "Matplotlib", "Jupyter"] },
    ],
    workflow: [
      { title: "Explore data", detail: "Inspect quality distribution, imbalance and correlation heatmap." },
      { title: "Preprocess", detail: "Scale physicochemical features and balance the quality classes." },
      { title: "Train candidates", detail: "Fit SGD, Random Forest (100 trees) and SVC on the same split." },
      { title: "Compare", detail: "Evaluate accuracy, precision, recall and F1 and inspect confusion matrices." },
      { title: "Explain and ship", detail: "Compute feature and permutation importance, save the model and expose a prediction app." },
    ],
    challenges: [
      {
        challenge: "Quality scores are heavily imbalanced across red and white wines.",
        solution: "Balance the training classes and compare models with precision, recall and F1 instead of accuracy alone.",
      },
      {
        challenge: "Linear and kernel models behave very differently on this feature space.",
        solution: "Train three families and pick the winner on measured F1: SGD reached 0.9205 accuracy and 0.9040 F1.",
      },
      {
        challenge: "Physicochemical effects are hard to read from raw coefficients.",
        solution: "Report feature importance and permutation importance for the selected model.",
      },
    ],
    outcome:
      "SGD delivered the best result (accuracy 0.9205, precision 0.8919, F1 0.9040), ahead of Random Forest (accuracy 0.8617, F1 0.8809) and SVC (accuracy 0.6500, F1 0.7385).",
    gallery: [
      { src: "/projects/wine-quality-prediction/correlation_heatmap.jpg", caption: "Correlation heatmap of wine physicochemical features." },
      { src: "/projects/wine-quality-prediction/confusion_matrices.jpg", caption: "Confusion matrices for the three classifiers." },
      { src: "/projects/wine-quality-prediction/feature_importance.jpg", caption: "Feature importance for the Random Forest model." },
    ],
  },

  "nexus-saas": {
    slug: "nexus-saas",
    track: "Full-Stack",
    spotlight: true,
    objectives: [
      "Build a multi-tenant SaaS project management platform with organisations, projects and tasks.",
      "Secure accounts with JWT access tokens and refresh token rotation.",
      "Enforce role-based access control across every organisation.",
      "Run subscription billing with Stripe checkout, portal and webhooks.",
      "Serve a real-time analytics dashboard and ship the whole stack in Docker.",
    ],
    contributions: [
      "Structured the repo as a monorepo: Next.js 14 frontend (apps/web) and Node.js + Express REST API (apps/api).",
      "Modelled organisations, members, projects, tasks, notifications and billing in PostgreSQL 16.",
      "Implemented JWT auth with refresh token rotation and token family tracking, plus RBAC middleware.",
      "Integrated Stripe subscriptions, billing portal and webhook handling in the billing module.",
      "Cached sessions and analytics in Redis 7, added per-IP and per-user rate limiting, and containerised the stack with Docker Compose.",
    ],
    architectureSummary:
      "A Next.js App Router frontend talks to a modular Express REST API. Auth and RBAC middleware guard every organisation scope. PostgreSQL 16 stores the multi-tenant data, Redis 7 handles sessions, caching and rate limits, and background workers run email and notifications.",
    architecture: [
      { title: "Web app", note: "apps/web", items: ["Next.js 14 App Router", "React 18 + TypeScript", "Tailwind CSS", "Zustand (auth) · React Query (server state)"] },
      { title: "REST API", note: "apps/api", items: ["Node.js + Express + TypeScript", "JWT auth + refresh rotation", "RBAC middleware · rate limiting", "Structured validation and error middleware"] },
      { title: "Domain modules", items: ["auth · users", "organizations · projects · tasks", "billing · analytics · notifications"] },
      { title: "Data & jobs", items: ["PostgreSQL 16 (UUID, partitioning, GIN indexes)", "Redis 7 (sessions, cache, rate limits)", "BullMQ workers · Nodemailer SMTP"] },
      { title: "Infrastructure", items: ["Docker + Docker Compose", "Nginx reverse proxy with rate limiting"] },
    ],
    stackGroups: [
      { label: "Frontend", items: ["Next.js 14", "React 18", "TypeScript", "Tailwind CSS", "Zustand", "React Query", "Axios"] },
      { label: "Backend", items: ["Node.js", "Express", "TypeScript", "JWT + refresh rotation", "Bcrypt", "Nodemailer"] },
      { label: "Data & billing", items: ["PostgreSQL 16", "Redis 7", "Stripe (checkout, portal, webhooks)", "BullMQ"] },
      { label: "DevOps", items: ["Docker", "Docker Compose", "Nginx"] },
    ],
    workflow: [
      { title: "Design multi-tenancy", detail: "Every organisation gets a slug; projects, tasks, members and billing belong to one organisation." },
      { title: "Build authentication", detail: "Issue short-lived JWT access tokens and rotating refresh tokens with family tracking to detect reuse." },
      { title: "Add RBAC", detail: "Middleware checks the member role before any organisation endpoint runs." },
      { title: "Implement billing", detail: "Stripe Checkout creates subscriptions; the webhook handler keeps plan limits in sync; portal and invoices are exposed in the dashboard." },
      { title: "Add analytics and jobs", detail: "Aggregate dashboard metrics, cache results in Redis with short TTLs, and run email and notification work in BullMQ workers." },
      { title: "Containerise", detail: "One docker-compose file starts PostgreSQL, Redis, the API, the web app and Nginx." },
    ],
    challenges: [
      {
        challenge: "One shared database must never leak data between organisations.",
        solution: "Scope every query by organisation membership and enforce roles in dedicated RBAC middleware.",
      },
      {
        challenge: "Long-lived sessions are easy to steal and hard to revoke.",
        solution: "Use short-lived access tokens plus refresh token rotation with token family tracking to detect reuse.",
      },
      {
        challenge: "Dashboard analytics queries are slow when computed on every request.",
        solution: "Cache aggregated dashboard results in Redis with 60–300 s TTLs and update plan limits from Stripe webhooks.",
      },
      {
        challenge: "Automated abuse and bursty clients can exhaust the API.",
        solution: "Apply Redis-based per-IP and per-user rate limiting in the API and additional limiting at Nginx.",
      },
    ],
    outcome:
      "Delivered a two-application SaaS platform with multi-tenant organisations, JWT refresh rotation, RBAC, Stripe subscription billing, cached analytics, background workers and a one-command Docker Compose stack.",
    gallery: [],
  },

  "ecommerce-microservices": {
    slug: "ecommerce-microservices",
    track: "Full-Stack",
    objectives: [
      "Split checkout into independent services behind one API gateway.",
      "Keep the order workflow consistent across services without distributed locks.",
      "Protect the platform from cascading failures and abusive traffic.",
      "Make the system observable and easy to run locally.",
    ],
    contributions: [
      "Defined seven services: API Gateway, Product, Order, Payment, Inventory, User and Notification.",
      "Configured Spring Cloud Gateway for routing, JWT auth, rate limiting, retries and circuit breakers.",
      "Implemented order processing as a Saga with an Outbox table and Kafka events, including dead-letter topics.",
      "Applied CQRS in the product service with Redis caching, pessimistic locking in inventory and idempotent payment with automatic refund.",
      "Added Eureka discovery, Feign clients with fallbacks, OpenAPI docs, multi-stage Dockerfiles and integration tests.",
    ],
    architectureSummary:
      "Clients reach services only through an API Gateway that validates JWT tokens, applies Redis token-bucket rate limiting and wraps routes with Resilience4j circuit breakers. Order Service coordinates a Saga: it writes to an Outbox table, publishes to Kafka, and reacts to inventory and payment events. Eureka handles discovery and a supporting stack provides config, tracing, metrics and dashboards.",
    architecture: [
      { title: "Client & edge", items: ["Spring Cloud API Gateway :8080", "JWT validation (JJWT HS256)", "Redis token-bucket rate limiter", "Resilience4j circuit breaker · retry · logging filter"] },
      { title: "Domain services", items: ["Product :8081 — CQRS + Redis cache", "Order :8084 — Saga orchestration + Outbox", "Payment :8086 — idempotent, auto-refund", "Inventory :8090 — pessimistic locking", "User :8088 — Spring Security + BCrypt", "Notification :8092 — JavaMail"] },
      { title: "Messaging", items: ["Apache Kafka ×3 · order-events", "Dead letter topics (.DLT) with exponential backoff", "Feign clients with fallbacks"] },
      { title: "Platform", items: ["Eureka :8761 · Config :8888", "Zipkin :9411 tracing", "Prometheus :9090 · Grafana :3000 · ELK", "Redis · Mailhog / Kafka UI (dev)"] },
    ],
    stackGroups: [
      { label: "Java & Spring", items: ["Java", "Spring Boot", "Spring Cloud Gateway", "Spring Security", "Resilience4j"] },
      { label: "Messaging & discovery", items: ["Apache Kafka", "Netflix Eureka", "Feign", "Config server"] },
      { label: "Data & caching", items: ["PostgreSQL", "Redis"] },
      { label: "Observability", items: ["Zipkin", "Prometheus", "Grafana", "OpenAPI v3"] },
      { label: "DevOps & QA", items: ["Docker multi-stage builds", "Docker Compose", "14+ test classes (unit, integration, saga, JWT)"] },
    ],
    workflow: [
      { title: "Route every request through the gateway", detail: "The gateway validates the JWT, applies rate limits, logs the request and wraps downstream calls with Resilience4j." },
      { title: "Place an order", detail: "Order Service creates a pending order, writes an OrderCreated event to the outbox table and publishes it to Kafka (order-events)." },
      { title: "Reserve inventory and take payment", detail: "Inventory reserves stock under pessimistic locking; Payment processes the transaction with idempotent handling and automatic refund on failure." },
      { title: "Finish the saga", detail: "OrderSaga listens to inventory and payment events, then marks the order complete or triggers compensating actions." },
      { title: "Notify", detail: "Notification Service sends the confirmation email through JavaMail." },
      { title: "Observe and test", detail: "Traces flow through Zipkin, metrics to Prometheus and Grafana, and unit, integration, saga and JWT tests run against the services." },
    ],
    challenges: [
      {
        challenge: "A crash between the database commit and the Kafka publish can lose an order event.",
        solution: "Use the Outbox pattern: the event is saved in outbox_events in the same transaction and a scheduled publisher relays it to Kafka.",
      },
      {
        challenge: "Orders span inventory, payment and order databases, so ACID transactions cannot work.",
        solution: "Coordinate with a Saga (OrderSaga) that reacts to inventory and payment events and compensates with automatic refund.",
      },
      {
        challenge: "A slow downstream service can cascade into timeouts across the system.",
        solution: "Wrap routes and Feign clients with Resilience4j circuit breakers, retries and fallbacks; publish failed messages to dead-letter topics with backoff.",
      },
      {
        challenge: "Product reads dominate traffic while stock updates must not oversell.",
        solution: "Use CQRS with Redis caching (10 min TTL, evicted on write) in Product and pessimistic locking in Inventory.",
      },
      {
        challenge: "Debugging asynchronous failures across services is hard.",
        solution: "Add Zipkin tracing, Prometheus metrics, Grafana dashboards, ELK logging and Kafka UI for local inspection.",
      },
    ],
    outcome:
      "Built a seven-service event-driven platform with gateway security, Saga and Outbox consistency, Redis rate limiting, circuit breakers, dead-letter topics and full observability. The codebase includes 14+ test classes covering units, integration, saga flows and JWT.",
    gallery: [],
  },
};
