
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms, models
from pathlib import Path

# ==========================================
# BHARAT SHIELD AI - CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_DIR = BASE_DIR / "archive" / "real_vs_fake" / "real-vs-fake"
MODEL_DIR = BASE_DIR / "ai_model" / "models"
OUTPUT_DIR = BASE_DIR / "ai_model" / "outputs"

MODEL_DIR.mkdir(parents=True, exist_ok=True)
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

BATCH_SIZE = 16
EPOCHS = 5
LEARNING_RATE = 0.0001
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
# IMAGE TRANSFORMATIONS
# ==========================================

train_transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
    transforms.RandomHorizontalFlip(),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

valid_transform = transforms.Compose([
    transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

# ==========================================
# LOAD DATASET
# ==========================================

print("\nLoading datasets...")

train_dataset = datasets.ImageFolder(
    DATA_DIR / "train",
    transform=train_transform
)

valid_dataset = datasets.ImageFolder(
    DATA_DIR / "valid",
    transform=valid_transform
)

print("Classes:", train_dataset.class_to_idx)
print("Training images:", len(train_dataset))
print("Validation images:", len(valid_dataset))

train_loader = DataLoader(
    train_dataset,
    batch_size=BATCH_SIZE,
    shuffle=True,
    num_workers=0
)

valid_loader = DataLoader(
    valid_dataset,
    batch_size=BATCH_SIZE,
    shuffle=False,
    num_workers=0
)

# ==========================================
# CREATE RESNET18 MODEL
# ==========================================

print("\nLoading ResNet18 model...")

model = models.resnet18(weights=None)

model.fc = nn.Linear(
    model.fc.in_features,
    len(train_dataset.classes)
)

model = model.to(device)

criterion = nn.CrossEntropyLoss()

optimizer = torch.optim.Adam(
    model.parameters(),
    lr=LEARNING_RATE
)

# ==========================================
# TRAINING FUNCTION
# ==========================================

for epoch in range(EPOCHS):

    model.train()

    running_loss = 0.0
    train_correct = 0
    train_total = 0

    print(f"\nEpoch {epoch + 1}/{EPOCHS}")

    for batch_index, (images, labels) in enumerate(train_loader):

        images = images.to(device)
        labels = labels.to(device)

        optimizer.zero_grad()

        outputs = model(images)

        loss = criterion(outputs, labels)

        loss.backward()

        optimizer.step()

        running_loss += loss.item()

        _, predicted = torch.max(outputs, 1)

        train_total += labels.size(0)

        train_correct += (predicted == labels).sum().item()

        if (batch_index + 1) % 100 == 0:
            print(
                f"Batch {batch_index + 1}/{len(train_loader)} "
                f"| Loss: {loss.item():.4f}"
            )

    train_accuracy = (
        100 * train_correct / train_total
    )

    # ======================================
    # VALIDATION
    # ======================================

    model.eval()

    val_correct = 0
    val_total = 0
    val_loss = 0.0

    with torch.no_grad():

        for images, labels in valid_loader:

            images = images.to(device)
            labels = labels.to(device)

            outputs = model(images)

            loss = criterion(outputs, labels)

            val_loss += loss.item()

            _, predicted = torch.max(outputs, 1)

            val_total += labels.size(0)

            val_correct += (predicted == labels).sum().item()

    val_accuracy = (
        100 * val_correct / val_total
    )

    print("\nEpoch Results:")
    print(f"Training Loss: {running_loss / len(train_loader):.4f}")
    print(f"Training Accuracy: {train_accuracy:.2f}%")
    print(f"Validation Loss: {val_loss / len(valid_loader):.4f}")
    print(f"Validation Accuracy: {val_accuracy:.2f}%")

# ==========================================
# SAVE MODEL
# ==========================================

save_path = MODEL_DIR / "bharat_shield_resnet18.pth"

torch.save(
    {
        "model_state_dict": model.state_dict(),
        "class_to_idx": train_dataset.class_to_idx,
        "image_size": IMAGE_SIZE
    },
    save_path
)

print("\n" + "=" * 50)
print("TRAINING COMPLETED!")
print("Model saved successfully:")
print(save_path)
print("=" * 50)
