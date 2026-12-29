
import os
import json
import joblib
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report
)

BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(BASE, "data")
MODELS = os.path.join(BASE, "models")
CHARTS = os.path.join(BASE, "charts")

os.makedirs(MODELS, exist_ok=True)
os.makedirs(CHARTS, exist_ok=True)

print("Loading datasets...")

train = pd.read_csv(os.path.join(DATA, "train_clean.csv"))
test = pd.read_csv(os.path.join(DATA, "test_clean.csv"))

train["clean"] = train["clean"].fillna("").astype(str)
test["clean"] = test["clean"].fillna("").astype(str)

train = train[train["clean"].str.strip() != ""].copy()
test = test[test["clean"].str.strip() != ""].copy()

train["label"] = train["label"].astype(int)
test["label"] = test["label"].astype(int)

X_train_text = train["clean"]
X_test_text = test["clean"]

y_train = train["label"]
y_test = test["label"]

print("Training samples:", len(train))
print("Testing samples:", len(test))

print("\nTraining labels:")
print(y_train.value_counts().sort_index())

print("\nTesting labels:")
print(y_test.value_counts().sort_index())

print("\nConverting text into TF-IDF features...")

tfidf = TfidfVectorizer(
    max_features=15000,
    ngram_range=(1, 2),
    min_df=2,
    max_df=0.95,
    sublinear_tf=True
)

X_train = tfidf.fit_transform(X_train_text)
X_test = tfidf.transform(X_test_text)

models = {
    "Naive Bayes": MultinomialNB(),
    "Logistic Regression": LogisticRegression(
        max_iter=1000,
        class_weight="balanced"
    ),
    "SVM": LinearSVC(
        class_weight="balanced"
    )
}

results = {}
best_name = ""
best_f1 = -1
best_model = None
best_pred = None

print("\nStarting model training...")

for name, model in models.items():

    print("\nTraining:", name)

    model.fit(X_train, y_train)

    pred = model.predict(X_test)

    accuracy = accuracy_score(y_test, pred)
    precision = precision_score(
        y_test, pred, average="weighted", zero_division=0
    )
    recall = recall_score(
        y_test, pred, average="weighted", zero_division=0
    )
    f1 = f1_score(
        y_test, pred, average="weighted", zero_division=0
    )

    results[name] = {
        "accuracy": float(accuracy),
        "precision": float(precision),
        "recall": float(recall),
        "f1": float(f1)
    }

    print("Accuracy:", round(accuracy, 4))
    print("Precision:", round(precision, 4))
    print("Recall:", round(recall, 4))
    print("F1 Score:", round(f1, 4))

    cm = confusion_matrix(y_test, pred)

    plt.figure(figsize=(7, 5))
    sns.heatmap(
        cm,
        annot=True,
        fmt="d",
        cmap="Blues"
    )
    plt.title(name + " Confusion Matrix")
    plt.xlabel("Predicted")
    plt.ylabel("Actual")
    plt.tight_layout()

    plt.savefig(
        os.path.join(
            CHARTS,
            "cm_" + name.replace(" ", "_") + ".png"
        )
    )

    plt.close()

    if f1 > best_f1:
        best_name = name
        best_f1 = f1
        best_model = model
        best_pred = pred.copy()

print("\nCreating model comparison chart...")

df = pd.DataFrame(results).T

df.plot(
    kind="bar",
    figsize=(9, 5),
    ylim=(0, 1)
)

plt.title("Model Comparison")
plt.ylabel("Score")
plt.xticks(rotation=0)
plt.tight_layout()

plt.savefig(
    os.path.join(CHARTS, "model_comparison.png")
)
plt.close()

wrong = test[best_pred != y_test.to_numpy()].copy()
wrong["predicted"] = best_pred[best_pred != y_test.to_numpy()]

wrong[["text", "label", "predicted"]].head(20).to_csv(
    os.path.join(CHARTS, "errors.csv"),
    index=False
)

joblib.dump(best_model, os.path.join(MODELS, "model.pkl"))
joblib.dump(tfidf, os.path.join(MODELS, "tfidf.pkl"))

with open(os.path.join(MODELS, "metrics.json"), "w") as f:
    json.dump(
        {
            "best": best_name,
            "results": results,
            "labels": sorted(y_train.unique().tolist())
        },
        f,
        indent=2
    )

print("\nClassification Report:")
print(classification_report(y_test, best_pred, zero_division=0))

print("\nBest model:", best_name)
print("Best F1 Score:", round(best_f1, 4))
print("Training completed successfully!")
print("Saved model, charts and metrics.")
