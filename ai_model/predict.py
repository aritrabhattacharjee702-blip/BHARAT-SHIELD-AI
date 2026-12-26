
import torch
import torch.nn as nn
from torchvision import transforms, models
from PIL import Image
from pathlib import Path
import sys

# ==========================================
# BHARAT SHIELD AI - PREDICTION SYSTEM
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = (
    BASE_DIR
    / "ai_model"
    / "models"
    / "bharat_shield_resnet18.pth"
)

IMAGE_SIZE = 224

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

print("=" * 50)
print("       BHARAT SHIELD AI")
print("       DEEPFAKE DETECTION")
print("=" * 50)

print("Device:", device)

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
# LOAD TRAINED MODEL
# ==========================================

print("\nLoading trained model...")

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"Model not found: {MODEL_PATH}"
    )

checkpoint = torch.load(
    MODEL_PATH,
    map_location=device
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

model = model.to(device)
model.eval()

print("Model loaded successfully!")

# ==========================================
# PREDICT IMAGE
# ==========================================

def predict_image(image_path):

    image_path = Path(image_path)

    if not image_path.exists():
        print("\nERROR: Image file not found!")
        return

    try:
        image = Image.open(image_path).convert("RGB")

    except Exception as error:
        print("\nERROR: Cannot open image:", error)
        return

    image_tensor = transform(image).unsqueeze(0)
    image_tensor = image_tensor.to(device)

    with torch.no_grad():

        outputs = model(image_tensor)

        probabilities = torch.softmax(outputs, dim=1)

        confidence, predicted = torch.max(
            probabilities, 1
        )

    predicted_class = idx_to_class[predicted.item()]

    confidence_score = confidence.item() * 100

    print("\n" + "=" * 50)
    print("         ANALYSIS RESULT")
    print("=" * 50)

    print("Image:", image_path.name)

    print("Prediction:", predicted_class.upper())

    print(f"Model confidence: {confidence_score:.2f}%")

    print("=" * 50)

    return predicted_class, confidence_score


# ==========================================
# MAIN PROGRAM
# ==========================================

if __name__ == "__main__":

    if len(sys.argv) > 1:

        image_path = sys.argv[1]

    else:

        image_path = input(
            "\nEnter image path: "
        ).strip().strip('"')

    predict_image(image_path)
