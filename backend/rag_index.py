"""Adapted from MrGAN12009/pcef9 backend/rag_index.py @ 908dcaafc7f3690ddfa483271f78b5e4dd03d58d."""
import json
import faiss
import numpy as np

def load_faq_data(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)

def search_similar(index, metadata, query_vec, k=3):
    distances, indices = index.search(query_vec, k)
    return [(metadata[i],float(d)) for i,d in zip(indices[0],distances[0]) if 0 <= i < len(metadata)]

def build(vectors):
    x=np.ascontiguousarray(vectors,dtype='float32')
    faiss.normalize_L2(x)
    index=faiss.IndexFlatL2(x.shape[1])
    index.add(x)
    return index
