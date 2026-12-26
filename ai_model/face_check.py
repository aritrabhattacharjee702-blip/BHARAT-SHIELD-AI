
import cv2
from pathlib import Path
import sys

# BHARAT SHIELD AI
# Initial Face Detection Module

BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "dataset" / "processed"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

def detect_faces(image_path):

    image = cv2.imread(str(image_path))

    if image is None:
        print("ERROR: Cannot read image.")
        return

    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    cascade_path = (
        cv2.data.haarcascades
        + "haarcascade_frontalface_default.xml"
    )

    face_detector = cv2.CascadeClassifier(cascade_path)

    faces = face_detector.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(40, 40)
    )

    print("Faces detected:", len(faces))

    for index, (x, y, w, h) in enumerate(faces):

        face = image[y:y+h, x:x+w]

        output_path = OUTPUT_DIR / f"face_{index+1}.jpg"

        cv2.imwrite(str(output_path), face)

        cv2.rectangle(
            image,
            (x, y),
            (x+w, y+h),
            (0, 255, 0),
            2
        )

    preview_path = OUTPUT_DIR / "face_preview.jpg"

    cv2.imwrite(str(preview_path), image)

    print("Face crops saved in:", OUTPUT_DIR)
    print("Preview saved:", preview_path)

if __name__ == "__main__":

    if len(sys.argv) < 2:
        print("Usage: python face_check.py image.jpg")
    else:
        detect_faces(sys.argv[1])