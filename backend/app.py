from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input, decode_predictions
from tensorflow.keras.preprocessing import image
import numpy as np
from PIL import Image
import io
import base64

app = Flask(__name__)
CORS(app)

# Load pretrained MobileNetV2 model (downloads once, then cached)
print("Loading MobileNetV2 model...")
model = MobileNetV2(weights="imagenet")
print("Model loaded successfully!")


def predict_image(img: Image.Image):
    """Preprocess image and return top 5 predictions."""
    img = img.convert("RGB")
    img = img.resize((224, 224))
    img_array = image.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0)
    img_array = preprocess_input(img_array)

    predictions = model.predict(img_array)
    decoded = decode_predictions(predictions, top=5)[0]

    results = []
    for _, label, confidence in decoded:
        results.append({
            "label": label.replace("_", " ").title(),
            "confidence": round(float(confidence) * 100, 2)
        })
    return results


@app.route("/predict", methods=["POST"])
def predict():
    try:
        if "image" not in request.files:
            return jsonify({"error": "No image file provided"}), 400

        file = request.files["image"]
        img_bytes = file.read()
        img = Image.open(io.BytesIO(img_bytes))

        predictions = predict_image(img)

        return jsonify({
            "success": True,
            "predictions": predictions,
            "top_label": predictions[0]["label"],
            "top_confidence": predictions[0]["confidence"]
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "running", "model": "MobileNetV2", "dataset": "ImageNet (1000 classes)"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
