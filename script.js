
const STORAGE_KEY = "sipha_jabess_private_journal_v1";

const form = document.getElementById("journalForm");
const authorInput = document.getElementById("author");
const moodInput = document.getElementById("mood");
const titleInput = document.getElementById("title");
const messageInput = document.getElementById("message");

const entriesContainer = document.getElementById("entries");
const entryCount = document.getElementById("entryCount");
const searchInput = document.getElementById("searchInput");
const filterAuthor = document.getElementById("filterAuthor");

const count = document.getElementById("count");
const saveButton = document.getElementById("saveButton");
const cancelEdit = document.getElementById("cancelEdit");
const toast = document.getElementById("toast");

let entries = loadEntries();
let editingId = null;

function loadEntries() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Could not load journal:", error);
    return [];
  }
}

function saveEntries() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    return true;
  } catch (error) {
    console.error("Could not save journal:", error);
    showToast("Storage is unavailable or full.");
    return false;
  }
}

function createId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return Date.now().toString(36) +
    Math.random().toString(36).slice(2);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function formatDate(dateString) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

messageInput.addEventListener("input", () => {
  count.textContent = messageInput.value.length;
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const author = authorInput.value;
  const mood = moodInput.value;
  const title = titleInput.value.trim();
  const message = messageInput.value.trim();

  if (!title || !message) {
    showToast("Please complete your title and message.");
    return;
  }

  if (editingId) {
    const index = entries.findIndex(
      entry => entry.id === editingId
    );

    if (index === -1) {
      showToast("Entry could not be found.");
      resetForm();
      return;
    }

    const previousEntry = entries[index];

    entries[index] = {
      ...previousEntry,
      author,
      mood,
      title,
      message,
      updatedAt: new Date().toISOString()
    };

    if (!saveEntries()) return;

    showToast("Your entry has been updated ❤️");
  } else {
    const newEntry = {
      id: createId(),
      author,
      mood,
      title,
      message,
      createdAt: new Date().toISOString()
    };

    entries.unshift(newEntry);

    if (!saveEntries()) {
      entries.shift();
      return;
    }

    showToast("Your journal entry is saved ❤️");
  }

  resetForm();
  renderEntries();
});

function resetForm() {
  form.reset();
  count.textContent = "0";
  editingId = null;
  saveButton.innerHTML = "<span>♥</span> Save journal entry";
  cancelEdit.classList.add("hidden");
}

cancelEdit.addEventListener("click", resetForm);

function editEntry(id) {
  const entry = entries.find(item => item.id === id);

  if (!entry) return;

  editingId = id;

  authorInput.value = entry.author;
  moodInput.value = entry.mood;
  titleInput.value = entry.title;
  messageInput.value = entry.message;

  count.textContent = entry.message.length;

  saveButton.innerHTML = "<span>♥</span> Update journal entry";
  cancelEdit.classList.remove("hidden");

  form.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  titleInput.focus();
}

function deleteEntry(id) {
  const confirmed = confirm(
    "Are you sure you want to delete this journal entry?"
  );

  if (!confirmed) return;

  const previousEntries = entries;
  entries = entries.filter(entry => entry.id !== id);

  if (!saveEntries()) {
    entries = previousEntries;
    return;
  }

  if (editingId === id) {
    resetForm();
  }

  renderEntries();
  showToast("Journal entry deleted.");
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

function renderEntries() {
  const search = searchInput.value.toLowerCase().trim();
  const selectedAuthor = filterAuthor.value;

  const filteredEntries = entries.filter(entry => {
    const matchesAuthor =
      selectedAuthor === "all" ||
      entry.author === selectedAuthor;

    const searchableText =
      `${entry.title} ${entry.message} ${entry.mood} ${entry.author}`
        .toLowerCase();

    return matchesAuthor && searchableText.includes(search);
  });

  entryCount.textContent =
    `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;

  entriesContainer.replaceChildren();

  if (filteredEntries.length === 0) {
    const empty = makeElement("div", "empty-state");

    empty.append(
      makeElement("div", "empty-heart", "♡"),
      makeElement(
        "h3",
        "",
        entries.length ? "No matching entries." : "Your story starts here."
      ),
      makeElement(
        "p",
        "",
        entries.length
          ? "Try another search or filter."
          : "Write your first journal entry above."
      )
    );

    entriesContainer.append(empty);
    return;
  }

  filteredEntries.forEach(entry => {
    const card = makeElement("article", "entry-card");

    const top = makeElement("div", "entry-top");
    const author = makeElement("span", "author-tag", entry.author);
    const date = makeElement(
      "span",
      "entry-date",
      formatDate(entry.updatedAt || entry.createdAt)
    );

    top.append(author, date);

    const title = makeElement("h3", "", entry.title);
    const mood = makeElement("span", "entry-mood", entry.mood);
    const message = makeElement(
      "p",
      "entry-message",
      entry.message
    );

    const actions = makeElement("div", "entry-actions");

    const editButton = makeElement("button", "", "Edit");
    editButton.type = "button";
    editButton.addEventListener("click", () => {
      editEntry(entry.id);
    });

    const deleteButton = makeElement(
      "button",
      "delete",
      "Delete"
    );
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => {
      deleteEntry(entry.id);
    });

    actions.append(editButton, deleteButton);
    card.append(top, title, mood, message, actions);

    entriesContainer.append(card);
  });
}

searchInput.addEventListener("input", renderEntries);
filterAuthor.addEventListener("change", renderEntries);

renderEntries();
