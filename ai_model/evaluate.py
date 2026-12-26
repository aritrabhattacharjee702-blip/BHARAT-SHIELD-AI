
import torch
import torch.nn as nn
from torchvision import datasets, transforms, models
from torch.utils.data import DataLoader
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report
)
from pathlib import Path

# ==========================================
# BHARAT SHIELD AI - MODEL EVALUATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_DIR = BASE_DIR / "archive" / "real_vs_fake" / "real-vs-fake"
MODEL_PATH = BASE_DIR / "ai_model" / "models" / "bharat_shield_resnet18.pth"

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

print("=" * 55)
print("       BHARAT SHIELD AI")
print("       MODEL EVALUATION")
print("=" * 55)

print("Device:", device)

# ==========================================
# LOAD CHECKPOINT
# ==========================================

checkpoint = torch.load(
    MODEL_PATH,
    map_location=device,
    weights_only=False
)

class_to_idx = checkpoint["class_to_idx"]
image_size = checkpoint["image_size"]

idx_to_class = {
    value: key for key, value in class_to_idx.items()
}

print("Classes:", class_to_idx)

# ==========================================
# IMAGE TRANSFORMATION
# ==========================================

test_transform = transforms.Compose([
    transforms.Resize((image_size, image_size)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

# ==========================================
# LOAD TEST DATASET
# ==========================================

print("\nLoading test dataset...")

test_dataset = datasets.ImageFolder(
    DATA_DIR / "test",
    transform=test_transform
)

test_loader = DataLoader(
    test_dataset,
    batch_size=32,
    shuffle=False,
    num_workers=0
)

print("Test images:", len(test_dataset))
print("Test classes:", test_dataset.class_to_idx)

# ==========================================
# LOAD MODEL
# ==========================================

print("\nLoading trained model...")

model = models.resnet18(weights=None)

model.fc = nn.Linear(
    model.fc.in_features,
    len(class_to_idx)
)

model.load_state_dict(checkpoint["model_state_dict"])
model = model.to(device)
model.eval()

print("Model loaded successfully!")
print("\nEvaluating model...")

# ==========================================
# MODEL PREDICTIONS
# ==========================================

all_predictions = []
all_labels = []

with torch.no_grad():

    for batch_index, (images, labels) in enumerate(test_loader):

        images = images.to(device)

        outputs = model(images)

        predictions = torch.argmax(outputs, dim=1)

        all_predictions.extend(predictions.cpu().tolist())
        all_labels.extend(labels.tolist())

        if (batch_index + 1) % 100 == 0:
            print(
                f"Processed batches: "
                f"{batch_index + 1}/{len(test_loader)}"
            )

# ==========================================
# CALCULATE METRICS
# ==========================================

accuracy = accuracy_score(all_labels, all_predictions)

precision = precision_score(
    all_labels,
    all_predictions,
    pos_label=class_to_idx["fake"],
    zero_division=0
)

recall = recall_score(
    all_labels,
    all_predictions,
    pos_label=class_to_idx["fake"],
    zero_division=0
)

f1 = f1_score(
    all_labels,
    all_predictions,
    pos_label=class_to_idx["fake"],
    zero_division=0
)

cm = confusion_matrix(
    all_labels,
    all_predictions,
    labels=[
        class_to_idx["fake"],
        class_to_idx["real"]
    ]
)

# ==========================================
# DISPLAY RESULTS
# ==========================================

print("\n" + "=" * 55)
print("             FINAL TEST RESULTS")
print("=" * 55)

print(f"Test Accuracy:  {accuracy * 100:.2f}%")
print(f"Fake Precision: {precision * 100:.2f}%")
print(f"Fake Recall:    {recall * 100:.2f}%")
print(f"Fake F1-Score:  {f1 * 100:.2f}%")

print("\nConfusion Matrix:")
print("Rows = Actual | Columns = Predicted")
print("Order: Fake, Real")
print(cm)

print("\nDetailed Classification Report:")

print(
    classification_report(
        all_labels,
        all_predictions,
        labels=[
            class_to_idx["fake"],
            class_to_idx["real"]
        ],
        target_names=["Fake", "Real"],
        zero_division=0
    )
)

print("=" * 55)
print("EVALUATION COMPLETED!")
print("=" * 55)
