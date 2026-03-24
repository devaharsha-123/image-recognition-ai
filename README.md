# 🧠 Image Recognition AI System
### Built by Y Deva Harsha | TensorFlow · Node.js · React.js

A full-stack AI web application that identifies objects in images using a pretrained
MobileNetV2 CNN model, with a chatbot interface and a clean React frontend.

---

## 🏗 Architecture

```
[ React.js Frontend :3000 ]
         ↓  (upload image)
[ Node.js Server :3001   ]   ← API Gateway / Middleware
         ↓  (forward to AI)
[ Python Flask API :5000 ]   ← MobileNetV2 TensorFlow Model
```

---

## 📁 Folder Structure

```
image-recognition/
├── backend/           ← Python Flask + TensorFlow AI server
│   ├── app.py
│   └── requirements.txt
├── server/            ← Node.js Express middleware server
│   ├── index.js
│   └── package.json
├── frontend/          ← React.js UI
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   └── package.json
└── README.md
```

---

## 🚀 Setup & Run (Step by Step)

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm

---

### STEP 1 — Set up Python Backend

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the Flask server
python app.py
```

✅ Python server runs at: http://localhost:5000
(First run will download MobileNetV2 weights ~14MB — only once)

---

### STEP 2 — Set up Node.js Server

Open a NEW terminal:

```bash
cd server

npm install

node index.js
```

✅ Node server runs at: http://localhost:3001

---

### STEP 3 — Set up React Frontend

Open a NEW terminal:

```bash
cd frontend

npm install

npm start
```

✅ React app opens at: http://localhost:3000

---

## 🎯 How to Use

1. Open http://localhost:3000 in your browser
2. Drag & drop any image OR click to upload
3. Click "Analyze Image"
4. See top 5 predictions with confidence scores
5. Chat with the AI chatbot about the result

---

## 💬 Chatbot Commands

| You say               | Bot response                            |
|-----------------------|-----------------------------------------|
| "What do you see?"    | Tells you the detected object           |
| "How does this work?" | Explains CNN / MobileNetV2              |
| "How confident?"      | Explains model accuracy                 |
| "Hi" / "Hello"        | Greets and guides you                   |

---

## 🧠 AI Model Details

| Property       | Value                          |
|----------------|-------------------------------|
| Model          | MobileNetV2                    |
| Trained on     | ImageNet (1.2M images)         |
| Classes        | 1000 object categories         |
| Framework      | TensorFlow / Keras             |
| Input size     | 224 × 224 px                   |
| Output         | Top-5 predictions + confidence |

---

## 📦 Tech Stack

| Layer     | Technology                    |
|-----------|-------------------------------|
| Frontend  | React.js, CSS3                |
| Server    | Node.js, Express.js           |
| AI Backend| Python, Flask, TensorFlow     |
| AI Model  | MobileNetV2 (pretrained)      |
| CV Tools  | Keras, NumPy, Pillow          |

---

## 🎤 Interview Explanation (say this)

> "I built a full-stack image recognition system using a pretrained MobileNetV2 CNN
> model with TensorFlow. The Python Flask backend handles AI inference, the Node.js
> server acts as an API gateway, and React.js provides the frontend UI. Users can
> upload any image, and the system returns the top 5 predictions with confidence
> scores. I also added a chatbot interface so users can ask questions about the result."

---

## 👤 Author
**Y Deva Harsha**
devaharsha2004@gmail.com | github.com/devaharsha-123
