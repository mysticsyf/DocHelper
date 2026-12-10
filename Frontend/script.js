
// ===================================
// DOM Elements
// ===================================

const chatArea = document.getElementById("chatArea");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");

const fileInput = document.getElementById("fileInput");
const attachmentPreview = document.getElementById("attachmentPreview");

const newChatBtn = document.getElementById("newChatBtn");

const navItems = document.querySelectorAll(".nav-item");

const chatPage = document.getElementById("chatPage");
const documentsPage = document.getElementById("documentsPage");
const historyPage = document.getElementById("historyPage");

const documentList = document.getElementById("documentList");
const documentSearch = document.getElementById("documentSearch");

const createFolderBtn = document.getElementById("createFolderBtn");
const customFolderList = document.getElementById("customFolderList");

// ===================================
// Application State
// ===================================

// Files selected for chat
let selectedFiles = [];

// Files displayed in My Documents
let documents = [];

// Custom folders
let customFolders = [];

// Current folder filter
let currentFolder = "All";

// ===================================
// Page Navigation
// ===================================

function showPage(pageName) {

    chatPage.classList.add("hidden");
    documentsPage.classList.add("hidden");
    historyPage.classList.add("hidden");

    navItems.forEach(item => {
        item.classList.remove("active");
    });

    if (pageName === "chat") {
        chatPage.classList.remove("hidden");
    }

    else if (pageName === "documents") {
        documentsPage.classList.remove("hidden");
        renderDocuments();
        renderCustomFolders();
    }

    else if (pageName === "history") {
        historyPage.classList.remove("hidden");
    }

    const activeItem = document.querySelector(
        `.nav-item[data-page="${pageName}"]`
    );

    if (activeItem) {
        activeItem.classList.add("active");
    }
}

navItems.forEach(item => {

    item.addEventListener("click", function () {
        showPage(item.dataset.page);
    });

});

// ===================================
// File Attachment
// ===================================

const allowedExtensions = [
    "doc", "docx",
    "pdf",
    "xls", "xlsx", "csv",
    "txt",
    "png", "jpg", "jpeg", "webp"
];

fileInput.addEventListener("change", function () {

    const files = Array.from(fileInput.files);

    files.forEach(file => {

        const extension = file.name.split(".").pop().toLowerCase();

        if (!allowedExtensions.includes(extension)) {
            alert(`${file.name} is not a supported file type.`);
            return;
        }

        // Maximum file size: 20MB
        if (file.size > 20 * 1024 * 1024) {
            alert(`${file.name} exceeds the 20MB file size limit.`);
            return;
        }

        // Avoid duplicate attachments
        const alreadySelected = selectedFiles.some(
            existing =>
                existing.name === file.name &&
                existing.size === file.size &&
                existing.lastModified === file.lastModified
        );

        if (!alreadySelected) {

            selectedFiles.push(file);

            // Add file to My Documents if not already there
            addDocument(file);

        }
    });

    renderAttachments();
    renderDocuments();

    // Allow selecting the same file again later
    fileInput.value = "";

});

// ===================================
// Add Document
// ===================================

function addDocument(file) {

    const alreadyExists = documents.some(
        doc =>
            doc.name === file.name &&
            doc.size === file.size &&
            doc.lastModified === file.lastModified
    );

    if (alreadyExists) return;

    documents.push({
        name: file.name,
        size: file.size,
        lastModified: file.lastModified,
        type: getFileCategory(file.name),
        folder: getFileCategory(file.name),
        file: file
    });

}

// ===================================
// File Categories
// ===================================

function getFileCategory(filename) {

    const extension = filename.split(".").pop().toLowerCase();

    if (["doc", "docx", "pdf", "txt"].includes(extension)) {
        return "Documents";
    }

    if (["xls", "xlsx", "csv"].includes(extension)) {
        return "Spreadsheets";
    }

    if (["png", "jpg", "jpeg", "webp"].includes(extension)) {
        return "Images";
    }

    return "Other";
}

// ===================================
// File Type Icons
// ===================================

function getFileIcon(filename) {

    const extension = filename.split(".").pop().toLowerCase();

    if (["doc", "docx"].includes(extension)) return "📄";
    if (extension === "pdf") return "📕";
    if (["xls", "xlsx", "csv"].includes(extension)) return "📊";
    if (["png", "jpg", "jpeg", "webp"].includes(extension)) return "🖼️";
    if (extension === "txt") return "📝";

    return "📎";
}

// ===================================
// Display Attachments
// ===================================

function renderAttachments() {

    attachmentPreview.replaceChildren();

    selectedFiles.forEach((file, index) => {

        const item = document.createElement("div");
        item.className = "attachment-item";

        const icon = document.createElement("span");
        icon.textContent = getFileIcon(file.name);

        const name = document.createElement("span");
        name.className = "attachment-name";
        name.textContent = file.name;
        name.title = file.name;

        const removeBtn = document.createElement("button");
        removeBtn.className = "remove-file";
        removeBtn.textContent = "×";
        removeBtn.type = "button";
        removeBtn.title = "Remove attachment";

        removeBtn.addEventListener("click", () => {
            selectedFiles.splice(index, 1);
            renderAttachments();
        });

        item.append(icon, name, removeBtn);

        attachmentPreview.appendChild(item);

    });

}

// ===================================
// Render Documents
// ===================================


function renderDocuments() {

    documentList.replaceChildren();

    const searchText = documentSearch.value.trim().toLowerCase();

    const filteredDocuments = documents.filter(doc => {

        const matchesSearch = doc.name.toLowerCase().includes(searchText);

        const matchesFolder =
            currentFolder === "All" ||
            doc.folder === currentFolder;

        return matchesSearch && matchesFolder;
    });

    if (filteredDocuments.length === 0) {

        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No documents found.";

        documentList.appendChild(emptyMessage);
        return;
    }

    filteredDocuments.forEach(doc => {

        const row = document.createElement("div");
        row.className = "document-row";

        const name = document.createElement("span");
        name.textContent = `${getFileIcon(doc.name)} ${doc.name}`;

        const type = document.createElement("span");
        type.textContent = doc.type;

        const location = document.createElement("span");
        location.textContent = doc.folder;

        // Create folder selection dropdown
        const moveSelect = document.createElement("select");

        const availableFolders = [
            "Documents",
            "Spreadsheets",
            "Images",
            "Other",
            "Generated",
            ...customFolders
        ];

        availableFolders.forEach(folderName => {

            const option = document.createElement("option");
            option.value = folderName;
            option.textContent = folderName;

            if (folderName === doc.folder) {
                option.selected = true;
            }

            moveSelect.appendChild(option);

        });

        moveSelect.addEventListener("change", function () {

            doc.folder = moveSelect.value;

            renderDocuments();

        });

        row.append(name, type, location, moveSelect);

        documentList.appendChild(row);

    });

}

// ===================================
// Folder Selection
// ===================================

document.querySelectorAll(".folder-card").forEach(folder => {

    folder.addEventListener("click", function () {

        currentFolder = folder.dataset.folder;

        renderDocuments();

    });

});

// ===================================
// Search Documents
// ===================================

documentSearch.addEventListener("input", function () {

    renderDocuments();

});

// ===================================
// Create Custom Folder
// ===================================

createFolderBtn.addEventListener("click", function () {

    const folderName = prompt("Enter your new folder name:");

    if (!folderName || !folderName.trim()) {
        return;
    }

    const cleanName = folderName.trim();

    const alreadyExists = customFolders.some(
        folder => folder.toLowerCase() === cleanName.toLowerCase()
    );

    if (alreadyExists) {
        alert("This folder already exists.");
        return;
    }

    customFolders.push(cleanName);

    renderCustomFolders();

});

// ===================================
// Render Custom Folders
// ===================================


function renderCustomFolders() {

    customFolderList.replaceChildren();

    if (customFolders.length === 0) {

        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No custom folders yet.";

        customFolderList.appendChild(emptyMessage);
        return;
    }

    customFolders.forEach(folderName => {

        const folder = document.createElement("button");
        folder.className = "folder-card";
        folder.type = "button";

        const icon = document.createElement("span");
        icon.textContent = "📁";

        const name = document.createElement("strong");
        name.textContent = folderName;

        const fileCount = documents.filter(
            doc => doc.folder === folderName
        ).length;

        const description = document.createElement("small");
        description.textContent = `${fileCount} file(s)`;

        folder.append(icon, name, description);

        folder.addEventListener("click", function () {

            currentFolder = folderName;

            renderDocuments();

        });

        customFolderList.appendChild(folder);

    });

}


// ===================================
// Send Message
// ===================================

function sendMessage() {

    const message = messageInput.value.trim();

    if (!message && selectedFiles.length === 0) {
        return;
    }

    const welcomeScreen = document.getElementById("welcomeScreen");

    if (welcomeScreen) {
        welcomeScreen.remove();
    }

    addMessage(
        message || "Please analyze my attached files.",
        "user"
    );

    if (selectedFiles.length > 0) {

        const fileNames = selectedFiles
            .map(file => file.name)
            .join("\n");

        addMessage("Attached files:\n" + fileNames, "user");

    }

    messageInput.value = "";

    selectedFiles = [];
    renderAttachments();

    setTimeout(() => {

        addMessage(
            "Your message has been received!\n\n" +
            "The AI backend has not been connected yet. " +
            "Once we implement the backend, I will be able to " +
            "read your documents and assist with your request.",
            "assistant"
        );

    }, 500);

}

// ===================================
// Display Chat Messages
// ===================================

function addMessage(text, sender) {

    const messageWrapper = document.createElement("div");
    messageWrapper.className = `message ${sender}`;

    const content = document.createElement("div");
    content.className = "message-content";

    content.textContent = text;

    messageWrapper.appendChild(content);
    chatArea.appendChild(messageWrapper);

    chatArea.scrollTop = chatArea.scrollHeight;

}

// ===================================
// Send Button
// ===================================

sendBtn.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendMessage();

    }

});

// ===================================
// New Chat
// ===================================

newChatBtn.addEventListener("click", function () {

    chatArea.replaceChildren();

    selectedFiles = [];

    messageInput.value = "";

    renderAttachments();

    const welcome = document.createElement("div");
    welcome.className = "welcome-screen";
    welcome.id = "welcomeScreen";

    welcome.innerHTML = `
        <div class="welcome-icon">✦</div>

        <h1>How can I help you?</h1>

        <p>
            Upload your documents or describe what you
            would like me to create.
        </p>

        <div class="suggestion-container">

            <button class="suggestion-card"
                data-prompt="Create a professional Word report using my uploaded documents.">
                <span>📄</span>
                <strong>Create a document</strong>
                <small>Generate Word, PDF and Excel files</small>
            </button>

            <button class="suggestion-card"
                data-prompt="Analyze my uploaded documents and summarize the important information.">
                <span>🔍</span>
                <strong>Analyze documents</strong>
                <small>Read and understand uploaded files</small>
            </button>

            <button class="suggestion-card"
                data-prompt="Check my uploaded spreadsheet and verify its calculations.">
                <span>🧮</span>
                <strong>Calculate and analyze</strong>
                <small>Work with numbers and formulas</small>
            </button>

            <button class="suggestion-card"
                data-prompt="Help me correct and modify my existing document.">
                <span>✏️</span>
                <strong>Edit a document</strong>
                <small>Correct errors and modify content</small>
            </button>

        </div>
    `;

    chatArea.appendChild(welcome);

    showPage("chat");

});

// ===================================
// Suggested Prompts
// ===================================

chatArea.addEventListener("click", function (event) {

    const card = event.target.closest(".suggestion-card");

    if (!card) return;

    messageInput.value = card.dataset.prompt;

    messageInput.focus();

});

// ===================================
// Initial Setup
// ===================================

renderAttachments();
renderDocuments();
renderCustomFolders();
showPage("chat");
