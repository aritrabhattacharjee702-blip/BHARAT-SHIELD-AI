
// =================================
// BHARAT SHIELD AI - RESULTS SYSTEM
// =================================

// Get uploaded file information
const fileName = sessionStorage.getItem("mediaFileName");
const fileType = sessionStorage.getItem("mediaFileType");

// Get dashboard elements
const mediaTypeElement = document.getElementById("mediaType");
const fileNameElement = document.getElementById("fileName");
const statusElement = document.getElementById("analysisStatus");

const resultTitle = document.getElementById("resultTitle");
const resultDescription = document.getElementById("resultDescription");

// Identify media type
function identifyMediaType(type) {

    if (!type) return "Unknown";

    if (type.startsWith("image/")) return "Image";

    if (type.startsWith("video/")) return "Video";

    if (type.startsWith("audio/")) return "Audio";

    return "Unknown";
}

// Display uploaded information
if (fileName && fileType) {

    mediaTypeElement.textContent = identifyMediaType(fileType);

    fileNameElement.textContent = fileName;

    statusElement.textContent = "Awaiting AI";

    resultTitle.textContent = "Media Received";

    resultDescription.textContent =
        "Your media file has been received successfully. " +
        "The AI detection engine will provide its verification " +
        "result after backend integration.";

} else {

    resultTitle.textContent = "No Media Selected";

    resultDescription.textContent =
        "Please return to the detection page and upload a media file.";

    mediaTypeElement.textContent = "Not available";

    fileNameElement.textContent = "Not available";

    statusElement.textContent = "No file";
}
