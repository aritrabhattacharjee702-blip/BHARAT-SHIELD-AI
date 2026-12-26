
const imageInput = document.getElementById("imageInput");
const videoInput = document.getElementById("videoInput");
const audioInput = document.getElementById("audioInput");

const mediaPreview = document.getElementById("mediaPreview");
const analyzeButton = document.getElementById("analyzeButton");

let selectedFile = null;
let previewURL = null;

// Handle media selection

function handleMediaSelection(file, type) {

    if (!file) return;

    // Check media format
    if (!file.type.startsWith(type + "/")) {
        alert("Invalid file format. Please select a valid " + type + " file.");
        return;
    }

    // Maximum file sizes in bytes
    const sizeLimits = {
        image: 10 * 1024 * 1024,
        video: 100 * 1024 * 1024,
        audio: 20 * 1024 * 1024
    };

    // Check file size
    if (file.size > sizeLimits[type]) {

        const maxSize = sizeLimits[type] / (1024 * 1024);

        alert(
            "File is too large!\n\n" +
            "Maximum allowed size: " + maxSize + " MB"
        );

        return;
    }

    // Reject empty files
    if (file.size === 0) {
        alert("This file is empty. Please select another file.");
        return;
    }

    // Remove previous preview URL
    if (previewURL) {
        URL.revokeObjectURL(previewURL);
    }

    selectedFile = file;
    previewURL = URL.createObjectURL(file);

    mediaPreview.innerHTML = "";

    if (type === "image") {
        mediaPreview.innerHTML = `
            <h3>Image Preview</h3>
            <img src="${previewURL}" alt="Selected image">
        `;
    }

    else if (type === "video") {
        mediaPreview.innerHTML = `
            <h3>Video Preview</h3>
            <video controls>
                <source src="${previewURL}" type="${file.type}">
            </video>
        `;
    }

    else if (type === "audio") {
        mediaPreview.innerHTML = `
            <h3>Audio Preview</h3>
            <audio controls>
                <source src="${previewURL}" type="${file.type}">
            </audio>
        `;
    }

    const fileSize = (file.size / (1024 * 1024)).toFixed(2);

    mediaPreview.innerHTML += `
    <div class="file-information">
        <p>Selected: ${file.name}</p>
        <p>File Size: ${fileSize} MB</p>

        <button id="removeFileButton" type="button">
            REMOVE FILE ✕
        </button>
    </div>
`;

    document.getElementById("removeFileButton")
        .addEventListener("click", removeSelectedFile);

    analyzeButton.disabled = false;
}


// Image selection
imageInput.addEventListener("change", () => {
    handleMediaSelection(imageInput.files[0], "image");
});

// Video selection
videoInput.addEventListener("change", () => {
    handleMediaSelection(videoInput.files[0], "video");
});

// Audio selection
audioInput.addEventListener("change", () => {
    handleMediaSelection(audioInput.files[0], "audio");
});

// Analysis button

analyzeButton.addEventListener("click", async () => {
    if (!selectedFile) return;

    sessionStorage.setItem("mediaFileName", selectedFile.name);
    sessionStorage.setItem("mediaFileType", selectedFile.type);

    const request = indexedDB.open("BharatShieldDB", 1);

    request.onupgradeneeded = () => {
        const db = request.result;

        if (!db.objectStoreNames.contains("media")) {
            db.createObjectStore("media");
        }
    };

    request.onsuccess = () => {
        const db = request.result;

        const transaction = db.transaction("media", "readwrite");
        const store = transaction.objectStore("media");

        store.put(selectedFile, "currentMedia");

        transaction.oncomplete = () => {
            db.close();
            window.location.href = "/scanning.html";
        };

        transaction.onerror = () => {
            db.close();
            alert("Unable to store the uploaded media. Please try again.");
        };
    };

    request.onerror = () => {
        alert("Media storage failed. Please try again.");
    };
});

// =================================
// DRAG AND DROP FUNCTIONALITY
// =================================

const dropZone = document.getElementById("dropZone");
const dropInput = document.getElementById("dropInput");

// Browse files
dropInput.addEventListener("change", () => {
    const file = dropInput.files[0];

    if (!file) return;

    if (file.type.startsWith("image/")) {
        handleMediaSelection(file, "image");
    } else if (file.type.startsWith("video/")) {
        handleMediaSelection(file, "video");
    } else if (file.type.startsWith("audio/")) {
        handleMediaSelection(file, "audio");
    } else {
        alert("Please select a valid image, video or audio file.");
    }

    dropInput.value = "";
});

// Prevent default browser behavior
["dragenter", "dragover", "dragleave", "drop"].forEach(eventName => {
    dropZone.addEventListener(eventName, event => {
        event.preventDefault();
        event.stopPropagation();
    });
});

// Highlight upload zone while dragging
["dragenter", "dragover"].forEach(eventName => {
    dropZone.addEventListener(eventName, () => {
        dropZone.classList.add("drag-over");
    });
});

// Remove highlight
["dragleave", "drop"].forEach(eventName => {
    dropZone.addEventListener(eventName, () => {
        dropZone.classList.remove("drag-over");
    });
});

// Handle dropped file
dropZone.addEventListener("drop", event => {
    const file = event.dataTransfer.files[0];

    if (!file) return;

    if (file.type.startsWith("image/")) {
        handleMediaSelection(file, "image");
    } else if (file.type.startsWith("video/")) {
        handleMediaSelection(file, "video");
    } else if (file.type.startsWith("audio/")) {
        handleMediaSelection(file, "audio");
    } else {
        alert("Unsupported file. Please upload image, video or audio.");
    }
});
// REMOVE SELECTED MEDIA

function removeSelectedFile() {

    selectedFile = null;

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }

    imageInput.value = "";
    videoInput.value = "";
    audioInput.value = "";
    dropInput.value = "";

    mediaPreview.innerHTML = "";

    analyzeButton.disabled = true;
}