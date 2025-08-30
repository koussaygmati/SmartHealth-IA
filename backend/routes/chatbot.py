from flask import Blueprint, request, jsonify
import os
from sentence_transformers import SentenceTransformer
import faiss
import numpy as np

chatbot_bp = Blueprint("chatbot", __name__)

# Charger le corpus une seule fois
def load_corpus():
    path = os.path.join(os.path.dirname(__file__), '../medical_context.txt')
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as f:
        return [line.strip() for line in f if line.strip()]

corpus_lines = load_corpus()

# Charger modèle sentence-transformers
model = SentenceTransformer('all-MiniLM-L6-v2')  # petit et rapide

# Encoder le corpus
corpus_embeddings = model.encode(corpus_lines, convert_to_numpy=True)

# Construire l'index FAISS (L2 distance)
dimension = corpus_embeddings.shape[1]
index = faiss.IndexFlatL2(dimension)
index.add(corpus_embeddings)

def find_best_response(query, top_k=1):
    query_embedding = model.encode([query], convert_to_numpy=True)
    distances, indices = index.search(query_embedding, top_k)
    idx = indices[0][0]
    if idx < len(corpus_lines):
        return corpus_lines[idx]
    return None

@chatbot_bp.route("", methods=["POST"])
def chatbot():
    data = request.get_json()
    user_message = data.get("message", "").strip()

    if not user_message:
        return jsonify({"response": "Veuillez entrer une question."}), 400

    response = find_best_response(user_message)

    if response:
        return jsonify({"response": response}), 200
    else:
        return jsonify({"response": "Je ne comprends pas encore cette question 😅"}), 200
