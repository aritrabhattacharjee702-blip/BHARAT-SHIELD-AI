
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

// Open IndexedDB
const request = indexedDB.open("BharatShieldDB", 1);

request.onsuccess = () => {
    const db = request.result;

    if (!db.objectStoreNames.contains("media")) {
        db.close();
        showError();
        return;
    }

    const transaction = db.transaction("media", "readonly");
    const store = transaction.objectStore("media");
    const getRequest = store.get("currentMedia");

    getRequest.onsuccess = () => {
        const file = getRequest.result;
        db.close();

        if (!file || !mediaType || !fileName) {
            showError();
            return;
        }

        previewURL = URL.createObjectURL(file);

        displayMedia(file);
        startDemoAnimation();
    };

    getRequest.onerror = () => {
        db.close();
        showError();
    };
};

request.onerror = showError;


// Display media information
function displayFileInformation(file) {
    const size = (file.size / (1024 * 1024)).toFixed(2);

    fileInformation.textContent =
        `File: ${fileName} | Size: ${size} MB | Format: ${file.type}`;
}


// IMAGE ANALYSIS
function showImageAnalysis(file) {

    scanTitle.textContent = "IMAGE FORENSIC ANALYSIS";
    scanDescription.textContent =
        "Inspecting the uploaded image through visual analysis modules.";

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
                    VISUAL INSPECTION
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
            <p>Image received for inspection</p>
        </div>

        <div class="analysis-module">
            <h3>FACIAL LANDMARKS</h3>
            <div class="module-animation">
                <span></span><span></span><span></span>
                <span></span><span></span>
            </div>
            <p>Illustrative facial tracking</p>
        </div>

        <div class="analysis-module">
            <h3>IMAGE INTEGRITY</h3>
            <p>Awaiting AI backend</p>
        </div>

        <div class="analysis-module">
            <h3>MEDIA INFORMATION</h3>
            <p id="fileInformation"></p>
        </div>
    `;

    fileInformation = document.getElementById("fileInformation");
    displayFileInformation(file);
}


// VIDEO ANALYSIS
function showVideoAnalysis(file) {

    scanTitle.textContent = "VIDEO FORENSIC ANALYSIS";
    scanDescription.textContent =
        "Inspecting the uploaded video and its visual frames.";

    scanStatus.textContent = "VIDEO ANALYSIS INITIALIZED";
    mediaLabel.textContent = "VIDEO INPUT";

    scanVisual.innerHTML = `
        <div class="video-forensic-layout">

            <div class="forensic-video">
                <video src="${previewURL}" controls muted autoplay playsinline></video>

                <div class="video-detection-frame"></div>

                <div class="media-scan-line"></div>

                <span class="image-overlay-label">
                    FRAME INSPECTION
                </span>
            </div>

            <div class="video-frame-timeline">
                <span>FRAME 01</span>
                <span>FRAME 02</span>
                <span>FRAME 03</span>
                <span>FRAME 04</span>
                <span>FRAME 05</span>
            </div>

        </div>
    `;

    analysisModules.innerHTML = `
        <div class="analysis-module">
            <h3>VIDEO PREVIEW</h3>
            <p>Uploaded video loaded</p>
        </div>

        <div class="analysis-module">
            <h3>FRAME ANALYSIS</h3>
            <div class="module-animation">
                <span></span><span></span><span></span>
                <span></span><span></span>
            </div>
            <p>Illustrative frame inspection</p>
        </div>

        <div class="analysis-module">
            <h3>TEMPORAL ANALYSIS</h3>
            <p>Awaiting AI backend</p>
        </div>

        <div class="analysis-module">
            <h3>MEDIA INFORMATION</h3>
            <p id="fileInformation"></p>
        </div>
    `;

    fileInformation = document.getElementById("fileInformation");
    displayFileInformation(file);
}


// AUDIO ANALYSIS
function showAudioAnalysis(file) {

    scanTitle.textContent = "AUDIO FORENSIC ANALYSIS";
    scanDescription.textContent =
        "Inspecting the uploaded audio signal.";

    scanStatus.textContent = "AUDIO ANALYSIS INITIALIZED";
    mediaLabel.textContent = "AUDIO INPUT";

    scanVisual.innerHTML = `
        <div class="audio-forensic-layout">

            <div class="audio-icon">♫</div>

            <h2>AUDIO SIGNAL INSPECTION</h2>

            <div class="audio-wave">
                ${Array.from({ length: 45 }, () =>
        "<span></span>"
    ).join("")}
            </div>

            <audio src="${previewURL}" controls></audio>

            <p>FREQUENCY VISUALIZATION</p>

        </div>
    `;

    analysisModules.innerHTML = `
        <div class="analysis-module">
            <h3>AUDIO SIGNAL</h3>
            <p>Uploaded audio loaded</p>
        </div>

        <div class="analysis-module">
            <h3>FREQUENCY ANALYSIS</h3>
            <div class="module-animation">
                <span></span><span></span><span></span>
                <span></span><span></span>
            </div>
            <p>Illustrative frequency display</p>
        </div>

        <div class="analysis-module">
            <h3>VOICE INTEGRITY</h3>
            <p>Awaiting AI backend</p>
        </div>

        <div class="analysis-module">
            <h3>MEDIA INFORMATION</h3>
            <p id="fileInformation"></p>
        </div>
    `;

    fileInformation = document.getElementById("fileInformation");
    displayFileInformation(file);
}


// SELECT MEDIA TYPE
function displayMedia(file) {

    if (mediaType.startsWith("image/")) {
        showImageAnalysis(file);

    } else if (mediaType.startsWith("video/")) {
        showVideoAnalysis(file);

    } else if (mediaType.startsWith("audio/")) {
        showAudioAnalysis(file);

    } else {
        showError();
    }
}


// DEMONSTRATION PROGRESS
function startDemoAnimation() {

    let progress = 0;

    const scanTimer = setInterval(() => {

        progress += 1;

        scanProgress.style.width = progress + "%";
        scanPercentage.textContent = progress + "%";

        if (progress >= 100) {

            clearInterval(scanTimer);

            scanStatus.textContent = "VISUAL DEMONSTRATION COMPLETE";

            scanDescription.textContent =
                "Visual demonstration finished. AI verification is not connected yet.";

            setTimeout(() => {
                window.location.href = "/results.html";
            }, 2500);
        }

    }, 100);
}


// ERROR MESSAGE
function showError() {

    scanTitle.textContent = "MEDIA NOT FOUND";

    scanDescription.textContent =
        "Please return to the detection page and upload your media again.";

    scanStatus.textContent = "SCAN UNAVAILABLE";

    scanVisual.textContent = "Unable to retrieve uploaded media.";

    scanProgress.style.width = "0%";
    scanPercentage.textContent = "0%";
}
