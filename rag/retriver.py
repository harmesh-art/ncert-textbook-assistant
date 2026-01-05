import faiss
import json
import numpy as np
from sentence_transformers import SentenceTransformer

# ---------------- CONFIG ---------------- #

import os
# Get the project root directory (two levels up from rag/)
PROJECT_ROOT = os.path.join(os.path.dirname(__file__), '..')
VECTOR_STORE_DIR = os.path.join(PROJECT_ROOT, 'vector_store')
FAISS_INDEX_PATH = os.path.join(VECTOR_STORE_DIR, 'faiss.index')
METADATA_PATH = os.path.join(VECTOR_STORE_DIR, 'metadata.json')

EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"
TOP_K = 5


# ---------------- LOAD EVERYTHING ---------------- #

print("[INFO] Loading embedding model...")
model = SentenceTransformer(EMBEDDING_MODEL_NAME)

print("[INFO] Loading FAISS index...")
index = faiss.read_index(FAISS_INDEX_PATH)

print("[INFO] Loading metadata...")
with open(METADATA_PATH, "r", encoding="utf-8") as f:
    metadata = json.load(f)

print(f"[INFO] Vector DB size: {index.ntotal}")


# ---------------- RETRIEVAL FUNCTION ---------------- #

def retrieve_context(query, top_k=TOP_K):
    # embed query
    query_embedding = model.encode(
        [query],
        normalize_embeddings=True
    )

    # search FAISS
    scores, indices = index.search(query_embedding, top_k)

    results = []

    for rank, idx in enumerate(indices[0]):
        if idx == -1:
            continue

        chunk = metadata[idx]

        results.append({
            "rank": rank + 1,
            "score": float(scores[0][rank]),
            "class": chunk["class"],
            "subject": chunk["subject"],
            "page_range": chunk["page_range"],
            "text": chunk["text"]
        })

    return results


# ---------------- QUICK TEST ---------------- #

if __name__ == "__main__":
    query = input("Ask a question: ")

    retrieved = retrieve_context(query)

    print("\n--- Retrieved Context ---\n")

    for r in retrieved:
        print(f"[{r['rank']}] Class {r['class']} | {r['subject']} | Pages {r['page_range']}")
        print(r["text"][:500])
        print("-" * 80)
