// ==========================================
// BHARAT SHIELD AI - REAL AI SCANNING SYSTEM
// ==========================================

const API_URL = "https://acrylic-comparing-fitted-pieces.trycloudflare.com/predict";

const scanTitle = document.getElementById("scanTitle");
const scanDescription = document.getElementById("scanDescription");
const scanStatus = document.getElementById("scanStatus");
const scanProgress = document.getElementById("scanProgress");
const scanPercentage = document.getElementById("scanPercentage");
const scanVisual = document.getElementById("scanVisual");

const mediaLabel = document.getElementById("mediaLabel");
let fileInformation = document.getElementById("fileInformation");
const analysisModules = document.getElementById("analysisModules");

const mediaType = sessionStorage.getItem("mediaFileType");
const fileName = sessionStorage.getItem("mediaFileName");

let previewURL = null;


// ==========================================
// OPEN INDEXED DATABASE
// ==========================================

const request = indexedDB.open("BharatShieldDB", 2);

request.onsuccess = () => {

    const db = request.result;

    if (!db.objectStoreNames.contains("media")) {
        db.close();
        showError("Uploaded media storage not found.");
        return;
    }

    const transaction = db.transaction("media", "readonly");
    const store = transaction.objectStore("media");
    const getRequest = store.get("currentMedia");

    getRequest.onsuccess = async () => {

        const file = getRequest.result;
        db.close();

        if (!file || !mediaType || !fileName) {
            showError("Uploaded image not found.");
            return;
        }

        if (!mediaType.startsWith("image/")) {
            showError("Currently, only image detection is available.");
            return;
        }

        previewURL = URL.createObjectURL(file);

        displayImage(file);

        await startRealAnalysis(file);
    };

    getRequest.onerror = () => {
        db.close();
        showError("Unable to retrieve uploaded image.");
    };
};

request.onerror = () => {
    showError("Unable to open media storage.");
};


// ==========================================
// DISPLAY IMAGE
// ==========================================

function displayFileInformation(file) {

    const size = (file.size / (1024 * 1024)).toFixed(2);

    fileInformation.textContent =
        `File: ${fileName} | Size: ${size} MB | Format: ${file.type}`;
}


function displayImage(file) {

    scanTitle.textContent = "IMAGE FORENSIC ANALYSIS";

    scanDescription.textContent =
        "Your uploaded image is being analyzed by BHARAT SHIELD AI.";

    scanStatus.textContent = "IMAGE ANALYSIS INITIALIZED";

    mediaLabel.textContent = "IMAGE INPUT";

    scanVisual.innerHTML = `
        <div class="image-forensic-layout">
            <div class="forensic-image">
                <img src="${previewURL}" alt="Uploaded image">
                <div class="face-mesh">
                    <div class="mesh-points"></div>
                </div>
                <div class="media-scan-line"></div>
                <span class="image-overlay-label">
                    AI VISUAL INSPECTION
                </span>
            </div>
        </div>
    `;

    analysisModules.innerHTML = `
        <div class="analysis-module">
            <h3>VISUAL ANALYSIS</h3>
            <div class="analysis-mini-image">
                <img src="${previewURL}" alt="Image preview">
            </div>
            <p>Image received successfully</p>
        </div>

        <div class="analysis-module">
            <h3>AI MODEL</h3>
            <div class="module-animation">
                <span></span><span></span><span></span>
                <span></span><span></span>
            </div>
            <p>ResNet18 model processing</p>
        </div>

        <div class="analysis-module">
            <h3>IMAGE INTEGRITY</h3>
            <p id="aiModuleStatus">Awaiting AI prediction</p>
        </div>

        <div class="analysis-module">
            <h3>MEDIA INFORMATION</h3>
            <p id="fileInformation"></p>
        </div>
    `;

    fileInformation = document.getElementById("fileInformation");

    displayFileInformation(file);
}


// ==========================================
// REAL AI PREDICTION
// ==========================================

async function startRealAnalysis(file) {

    let progress = 0;

    scanStatus.textContent = "CONNECTING TO AI BACKEND";

    const progressTimer = setInterval(() => {

        if (progress < 90) {
            progress += 1;
            scanProgress.style.width = progress + "%";
            scanPercentage.textContent = progress + "%";
        }

    }, 150);

    try {

        const formData = new FormData();
        formData.append("file", file, fileName);

        scanStatus.textContent = "AI MODEL ANALYZING IMAGE";

        document.getElementById("aiModuleStatus").textContent =
            "ResNet18 prediction in progress";

        const response = await fetch(API_URL, {
            method: "POST",
            body: formData
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.detail || "AI prediction failed.");
        }

        // SAVE ACTUAL AI RESULT
        sessionStorage.setItem(
            "aiResult",
            JSON.stringify(result)
        );

        clearInterval(progressTimer);

        scanProgress.style.width = "100%";
        scanPercentage.textContent = "100%";

        scanStatus.textContent = "AI ANALYSIS COMPLETE";

        scanDescription.textContent =
            "Your image has been successfully analyzed by the AI model.";

        document.getElementById("aiModuleStatus").textContent =
            "AI prediction completed successfully";

        setTimeout(() => {
            window.location.href = "/results.html";
        }, 1200);

    } catch (error) {

        clearInterval(progressTimer);

        showError("AI analysis failed: " + error.message);
    }
}


// ==========================================
// ERROR HANDLING
// ==========================================

function showError(message) {

    scanTitle.textContent = "ANALYSIS FAILED";
    scanDescription.textContent = message;
    scanStatus.textContent = "SCAN UNAVAILABLE";

    scanVisual.textContent = message;

    scanProgress.style.width = "0%";
    scanPercentage.textContent = "0%";

    if (analysisModules) {
        analysisModules.innerHTML = `
            <div class="analysis-module">
                <h3>AI ANALYSIS</h3>
                <p>${message}</p>
            </div>
        `;
    }

}