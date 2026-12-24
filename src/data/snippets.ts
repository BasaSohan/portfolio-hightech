// Real code excerpts from github.com/BasaSohan repositories.
// Each excerpt is cut to a short block so Code Mode and terminal views stay readable.

export interface CodeSnippet {
  file: string;
  lang: string;
  repo: string;
  url: string;
  code: string;
}

export const snippets: Record<string, CodeSnippet> = {
  "neuro-agent": {
    "file": "backend/policy.py",
    "lang": "python",
    "repo": "Neuro-Agent",
    "url": "https://github.com/BasaSohan/Neuro-Agent/blob/main/backend/policy.py",
    "code": "def decide(validation: ValidationReport, quality: QualityReport | None,\n           classification: ClassificationReport | None,\n           recheck: RecheckState | None = None,\n           thresholds: PolicyThresholds = DEFAULT_THRESHOLDS) -> Decision:\n    \"\"\"The verdict, in strict order of precedence. Every branch is reachable.\"\"\"\n    state = recheck or RecheckState(limit=thresholds.recheck_limit)\n    if validation.status != \"valid\":\n        return \"REJECT_INVALID_INPUT\"\n    if quality is None or quality.status == \"poor\":\n        return \"RECHECK_QUALITY\" if state.remaining > 0 else \"REQUEST_HUMAN_REVIEW\"\n    if classification is None or classification.status != \"classified\":\n        return \"RETURN_UNCERTAIN\"\n    if classification.trial_count < thresholds.minimum_trials:\n        return \"RETURN_UNCERTAIN\"\n    if quality.status == \"warning\":\n        return \"ACCEPT_WITH_WARNING\"\n    if classification.agreement is not None and classification.agreement < thresholds.minimum_agreement:\n        return \"ACCEPT_WITH_WARNING\"\n    if not confidence_is_trustworthy(classification):\n        return \"ACCEPT_WITH_WARNING\"\n    return \"ACCEPT\""
  },
  "maven-asd-detection": {
    "file": "train_video.py",
    "lang": "python",
    "repo": "-MAVEN-Motion-Aware-Visual-Evaluation-Network",
    "url": "https://github.com/BasaSohan/-MAVEN-Motion-Aware-Visual-Evaluation-Network/blob/main/train_video.py",
    "code": "def compute_metrics(labels, probs):\n    preds  = (np.array(probs) >= 0.5).astype(int)\n    labels = np.array(labels)\n    tn, fp, fn, tp = confusion_matrix(labels, preds, labels=[0, 1]).ravel()\n    acc  = (tp + tn) / (tp + tn + fp + fn + 1e-9)\n    sens = tp / (tp + fn + 1e-9)\n    spec = tn / (tn + fp + 1e-9)\n    f1   = 2 * tp / (2 * tp + fp + fn + 1e-9)\n    try:\n        auc = roc_auc_score(labels, probs)\n    except Exception:\n        auc = 0.5\n    return dict(acc=acc, auc=auc, sens=sens, spec=spec, f1=f1)\n\n\n# ─────────────────────────────────────────────────────────────────────────────\n@torch.no_grad()"
  },
  "fraud-detection": {
    "file": "src/data_preprocessing.py",
    "lang": "python",
    "repo": "DataAnalytics-L2-FraudDetection",
    "url": "https://github.com/BasaSohan/DataAnalytics-L2-FraudDetection/blob/main/src/data_preprocessing.py",
    "code": "def validate_transactions(df: pd.DataFrame) -> dict:\n    \"\"\"Structural validation of the transaction table.\"\"\"\n    expected_cols = {TARGET} | {f'v{i}' for i in range(1, 29)} | {'amount', 'time'}\n    missing = sorted(c for c in expected_cols if c not in df.columns)\n    return {\n        'n_rows': int(len(df)),\n        'n_cols': int(df.shape[1]),\n        'n_duplicate_rows': int(df.duplicated().sum()),\n        'n_null_cells': int(df.isna().sum().sum()),\n        'missing_expected_cols': missing,\n        'n_nonfinite_numeric': int(\n            (~np.isfinite(df.select_dtypes('number').to_numpy())).sum()),\n        'class_values': sorted(df[TARGET].unique().tolist()),\n        'ok': bool(not missing and df[TARGET].isin([0, 1]).all()\n                   and df.isna().sum().sum() == 0),\n    }"
  },
  "house-price-prediction": {
    "file": "src/data_preprocessing.py",
    "lang": "python",
    "repo": "DataAnalytics-L2-HousePricePrediction",
    "url": "https://github.com/BasaSohan/DataAnalytics-L2-HousePricePrediction/blob/main/src/data_preprocessing.py",
    "code": "def profile_quality(df: pd.DataFrame) -> dict:\n    \"\"\"Row/column health: nulls, duplicates, dtypes, constants.\"\"\"\n    nulls = df.isna().sum()\n    return {\n        'n_rows': int(len(df)),\n        'n_cols': int(df.shape[1]),\n        'n_duplicate_rows': int(df.duplicated().sum()),\n        'n_null_cells': int(nulls.sum()),\n        'nulls_by_col': nulls[nulls > 0].sort_values(ascending=False),\n        'constant_numeric_cols': [c for c in df.select_dtypes('number').columns\n                                  if df[c].nunique(dropna=True) <= 1],\n        'constant_categorical_cols': [c for c in df.select_dtypes('object').columns\n                                      if df[c].nunique(dropna=True) <= 1],\n    }"
  },
  "sentiment-analysis": {
    "file": "src/model_training.py",
    "lang": "python",
    "repo": "DataAnalytics-L1-SentimentAnalysis",
    "url": "https://github.com/BasaSohan/DataAnalytics-L1-SentimentAnalysis/blob/main/src/model_training.py",
    "code": "def _base_estimators() -> dict:\n    \"\"\"Candidate final estimators, keyed by a short name.\"\"\"\n    return {\n        'multinomial_nb': MultinomialNB(),\n        # 'lbfgs' is the fast native-multiclass L2 solver; 'liblinear' only\n        # supports binary, so it cannot be used for the 3-class problem.\n        'logistic_regression': LogisticRegression(\n            max_iter=2000, C=1.0, solver='lbfgs'),\n        # LinearSVC is one-vs-rest multiclass out of the box.\n        'linear_svm': LinearSVC(C=1.0, max_iter=5000, random_state=RANDOM_SEED),\n    }"
  },
  "customer-segmentation": {
    "file": "src/preprocessing.py",
    "lang": "python",
    "repo": "DataAnalytics-L1-CustomerSegmentation",
    "url": "https://github.com/BasaSohan/DataAnalytics-L1-CustomerSegmentation/blob/main/src/preprocessing.py",
    "code": "def compute_amount(df: pd.DataFrame) -> pd.DataFrame:\n    \"\"\"\n    Compute transaction amount as Quantity × UnitPrice.\n\n    The UCI dataset does not provide an Amount column.\n    \"\"\"\n    df = df.copy()\n    df['Amount'] = df['Quantity'] * df['UnitPrice']\n    return df"
  },
  "google-play-market-intelligence": {
    "file": "src/category_analysis.py",
    "lang": "python",
    "repo": "DataAnalytics-L2-GooglePlayStoreAnalysis",
    "url": "https://github.com/BasaSohan/DataAnalytics-L2-GooglePlayStoreAnalysis/blob/main/src/category_analysis.py",
    "code": "def category_distribution(apps: pd.DataFrame) -> pd.DataFrame:\n    \"\"\"App counts + share per category, sorted by count.\"\"\"\n    dist = (apps.groupby(\"category\")\n            .agg(n_apps=(\"app\", \"nunique\"))\n            .sort_values(\"n_apps\", ascending=False)\n            .reset_index())\n    dist[\"share_pct\"] = (100 * dist[\"n_apps\"] / dist[\"n_apps\"].sum()).round(2)\n    return dist"
  },
  "autocomplete-autocorrect": {
    "file": "src/ngram_model.py",
    "lang": "python",
    "repo": "DataAnalytics-L2-AutocompleteAutocorrect",
    "url": "https://github.com/BasaSohan/DataAnalytics-L2-AutocompleteAutocorrect/blob/main/src/ngram_model.py",
    "code": "def get_unigrams(sentences: List[List[str]]) -> Counter:\n    \"\"\"Extract unigram counts from tokenized sentences.\"\"\"\n    counts = Counter()\n    for s in sentences:\n        counts.update(s)\n    return counts"
  },
  "wine-quality-prediction": {
    "file": "src/preprocessing.py",
    "lang": "python",
    "repo": "DataAnalytics-L2-WineQualityPrediction",
    "url": "https://github.com/BasaSohan/DataAnalytics-L2-WineQualityPrediction/blob/main/src/preprocessing.py",
    "code": "def load_all_wines() -> pd.DataFrame:\n    \"\"\"Concatenate red and white wines. Use `combine=True` parameter in training.\"\"\"\n    red = load_red_wine()\n    white = load_white_wine()\n    df = pd.concat([red, white], ignore_index=True)\n    return df"
  },
  "nexus-saas": {
    "file": "apps/api/src/middleware/authenticate.ts",
    "lang": "typescript",
    "repo": "nexus-saas",
    "url": "https://github.com/BasaSohan/nexus-saas/blob/main/apps/api/src/middleware/authenticate.ts",
    "code": "export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {\n  const authHeader = req.headers.authorization;\n  if (!authHeader?.startsWith('Bearer ')) throw new AuthenticationError();\n\n  const token = authHeader.substring(7);\n\n  let payload: JWTPayload;\n  try {\n    payload = jwt.verify(token, config.JWT_SECRET) as JWTPayload;\n  } catch {\n    throw new AuthenticationError('Invalid or expired token');\n  }\n\n  if (payload.type !== 'access') throw new AuthenticationError('Invalid token type');\n\n  // Check blacklist\n  const isBlacklisted = await cache.get<boolean>(`blacklist:${token}`);"
  },
  "ecommerce-microservices": {
    "file": "api-gateway/src/main/java/com/ecommerce/gateway/config/GatewayConfig.java",
    "lang": "java",
    "repo": "week11-ecommerce-microservices",
    "url": "https://github.com/BasaSohan/week11-ecommerce-microservices/blob/main/api-gateway/src/main/java/com/ecommerce/gateway/config/GatewayConfig.java",
    "code": "    @Bean\n    public KeyResolver userKeyResolver() {\n        return exchange -> {\n            String authHeader = exchange.getRequest()\n                    .getHeaders()\n                    .getFirst(\"Authorization\");\n            if (authHeader != null && authHeader.startsWith(\"Bearer \")) {\n                return Mono.just(authHeader.substring(7, Math.min(authHeader.length(), 27)));\n            }\n            return Mono.just(exchange.getRequest()\n                    .getRemoteAddress()\n                    .getAddress()\n                    .getHostAddress());\n        };\n    }\n}"
  }
};
