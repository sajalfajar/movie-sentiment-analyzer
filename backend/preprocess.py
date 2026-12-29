
import os
import re
import pandas as pd
from sklearn.model_selection import train_test_split

BASE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(BASE, "data")


def clean_text(text):
    text = text.lower()
    text = re.sub(r"<.*?>", " ", text)
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


if __name__ == "__main__":

    data = pd.read_csv(os.path.join(DATA, "train.tsv"), sep="\t")

    data = data[["Phrase", "Sentiment"]].copy()

    data.columns = ["text", "label"]

    data["label"] = data["label"].replace({
        0: 0,
        1: 0,
        2: 1,
        3: 2,
        4: 2
    })

    data["clean"] = data["text"].apply(clean_text)

    train, test = train_test_split(
        data,
        test_size=0.2,
        random_state=42,
        stratify=data["label"]
    )

    train.to_csv(os.path.join(DATA, "train_clean.csv"), index=False)
    test.to_csv(os.path.join(DATA, "test_clean.csv"), index=False)

    print("Training data:", len(train))
    print("Testing data:", len(test))

    print("\nTraining labels:")
    print(train["label"].value_counts().sort_index())

    print("\nTesting labels:")
    print(test["label"].value_counts().sort_index())

    print("\nPreprocessing completed successfully!")
