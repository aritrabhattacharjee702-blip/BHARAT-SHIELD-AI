import io
from pathlib import Path

import torch
import torch.nn as nn
from torchvision import models, transforms
from PIL import Image, UnidentifiedImageError

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# ==========================================
# BHARAT SHIELD AI - BACKEND API
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = (
    BASE_DIR
    / "ai_model"
    / "models"
    / "bharat_shield_resnet18.pth"
)

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

app = FastAPI(
    title="BHARAT SHIELD AI",
    description="AI-powered image deepfake detection API",
    version="1.0.0"
)
# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# ==========================================
# LOAD TRAINED MODEL
# ==========================================

if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model not found: {MODEL_PATH}")

checkpoint = torch.load(
    MODEL_PATH,
    map_location=device,
    weights_only=False
)

class_to_idx = checkpoint["class_to_idx"]
IMAGE_SIZE = checkpoint["image_size"]

idx_to_class = {
    value: key
    for key, value in class_to_idx.items()
}

model = models.resnet18(weights=None)

model.fc = nn.Linear(
    model.fc.in_features,
    len(class_to_idx)
)

model.load_state_dict(checkpoint["model_state_dict"])
del checkpoint

import gc
gc.collect()
model = model.to(device)
model.eval()


# ==========================================
# IMAGE TRANSFORMATION
# ==========================================

transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


# ==========================================
# HOME ENDPOINT
# ==========================================

@app.get("/")
def home():
    return {
        "project": "BHARAT SHIELD AI",
        "message": "Deepfake Detection API is running!",
        "device": str(device),
        "status": "Online"
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": True,
        "device": str(device)
    }


# ==========================================
# IMAGE PREDICTION
# ==========================================

@app.post("/predict")
async def predict(file: UploadFile = File(...)):

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image."
        )

    image_bytes = await file.read(MAX_FILE_SIZE + 1)

    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must be 10 MB or less."
        )

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    try:
        image = Image.open(io.BytesIO(image_bytes))
        image.load()
        image = image.convert("RGB")

    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise HTTPException(
            status_code=400,
            detail="Unable to read the uploaded image."
        )

    image_tensor = transform(image).unsqueeze(0).to(device)

    with torch.inference_mode():

        outputs = model(image_tensor)

        probabilities = torch.softmax(outputs, dim=1)

        confidence, predicted = torch.max(probabilities, dim=1)

    predicted_class = idx_to_class[predicted.item()]
    confidence_score = round(confidence.item() * 100, 2)

    return {
        "project": "BHARAT SHIELD AI",
        "filename": file.filename,
        "prediction": predicted_class.upper(),
        "confidence": confidence_score,
        "device": str(device),
        "message": (
            "Image classified as " + predicted_class.upper()
        ),
        "disclaimer": (
            "Model confidence is not a guarantee of authenticity. "
            "Results should be treated as an AI-assisted assessment."
        )
    }