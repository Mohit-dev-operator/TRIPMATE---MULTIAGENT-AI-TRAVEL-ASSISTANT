let currentThreadId = localStorage.getItem("travel_thread_id") || null;
let latestAnswerMarkdown = "";
function setPrompt(text) {
    const input = document.getElementById("userInput");
    input.value = text;
    input.focus();
}
function setLoading(isLoading) {
    const sendBtn = document.getElementById("sendBtn");
    const btnText = document.getElementById("btnText");
    const btnLoader = document.getElementById("btnLoader");
    sendBtn.disabled = isLoading;
    if (isLoading) {
        btnText.classList.add("hidden");
        btnLoader.classList.remove("hidden");
    } else {
        btnText.classList.remove("hidden");
        btnLoader.classList.add("hidden");
    }
}
function showError(message) {
    const errorBox = document.getElementById("errorBox");
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
}
function hideError() {
    const errorBox = document.getElementById("errorBox");
    errorBox.classList.add("hidden");
    errorBox.textContent = "";
}
function showResult(answer, threadId, flightResults, hotelResults) {
    latestAnswerMarkdown = answer;
    const resultSection = document.getElementById("resultSection");
    const resultBox = document.getElementById("resultBox");
    const threadInfo = document.getElementById("threadInfo");
    let html = "";

    if (typeof marked !== "undefined") {
        html += marked.parse(answer);
    } else {
        html += `<pre>${answer}</pre>`;
    }

    if (flightResults) {
        html += `\n\n<div class="extra-section"><h3>Flight Results</h3><pre>${flightResults}</pre></div>`;
    }

    if (hotelResults) {
        html += `\n\n<div class="extra-section"><h3>Hotel Results</h3><pre>${hotelResults}</pre></div>`;
    }

    resultBox.innerHTML = html;
    threadInfo.textContent = `Thread ID: ${threadId}`;
    resultSection.classList.remove("hidden");
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
}
async function sendMessage() {
    hideError();
    const input = document.getElementById("userInput");
    const message = input.value.trim();
    if (!message) {
        showError("Please enter your travel request first.");
        return;
    }
    setLoading(true);
    try {
        const response = await fetch("/api/travel", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message, thread_id: currentThreadId })
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
            throw new Error(data.error || "Something went wrong.");
        }
        currentThreadId = data.thread_id;
        localStorage.setItem("travel_thread_id", currentThreadId);
        showResult(data.answer, data.thread_id, data.flight_results, data.hotel_results);
    } catch (error) {
        showError(error.message || "Unable to fetch the travel plan.");
    } finally {
        setLoading(false);
    }
}
function copyResult() {
    const resultBox = document.getElementById("resultBox");
    const text = resultBox.innerText.trim();
    if (!text) {
        return;
    }
    navigator.clipboard.writeText(text)
        .then(() => {
            const copyBtn = document.getElementById("copyBtn");
            const oldText = copyBtn.textContent;
            copyBtn.textContent = "Copied!";
            setTimeout(() => {
                copyBtn.textContent = oldText;
            }, 1400);
        })
        .catch(() => {
            showError("Could not copy result.");
        });
}
function downloadPDF() {
    const pdfContent = document.getElementById("pdfContent");
    if (!latestAnswerMarkdown || !pdfContent) {
        showError("No travel plan available to download.");
        return;
    }
    const downloadBtn = document.getElementById("downloadBtn");
    const oldText = downloadBtn.textContent;
    downloadBtn.textContent = "Preparing PDF...";
    downloadBtn.disabled = true;
    const options = {
        margin: 0.5,
        filename: "ai-travel-plan.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
        jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["avoid-all", "css", "legacy"] }
    };
    html2pdf()
        .set(options)
        .from(pdfContent)
        .save()
        .then(() => {
            downloadBtn.textContent = oldText;
            downloadBtn.disabled = false;
        })
        .catch(() => {
            downloadBtn.textContent = oldText;
            downloadBtn.disabled = false;
            showError("Could not download PDF.");
        });
}
document.addEventListener("DOMContentLoaded", () => {
    const promptButtons = document.querySelectorAll(".quick-prompts button");
    promptButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const prompt = button.dataset.prompt;
            if (prompt) {
                setPrompt(prompt);
            }
        });
    });
    document.getElementById("sendBtn").addEventListener("click", sendMessage);
    document.getElementById("copyBtn").addEventListener("click", copyResult);
    document.getElementById("downloadBtn").addEventListener("click", downloadPDF);
    document.getElementById("currentYear").textContent = new Date().getFullYear();
});
document.addEventListener("keydown", (event) => {
    if (event.ctrlKey && event.key === "Enter") {
        sendMessage();
    }
});
