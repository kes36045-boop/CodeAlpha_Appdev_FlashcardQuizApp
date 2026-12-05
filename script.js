const defaultCards = [
  { question: "What is the capital of France?", answer: "Paris" },
  { question: "What is 8 × 7?", answer: "56" },
  { question: "Which planet is known as the Red Planet?", answer: "Mars" },
  { question: "What language runs in a web browser?", answer: "JavaScript" },
  { question: "Who wrote Hamlet?", answer: "William Shakespeare" }
];

let cards = JSON.parse(localStorage.getItem("flashcards")) || defaultCards;
let currentIndex = 0;
let showingAnswer = false;
let editingIndex = null;

const flashcard = document.getElementById("flashcard");
const cardText = document.getElementById("cardText");
const cardTag = document.getElementById("cardTag");
const cardCount = document.getElementById("cardCount");
const cardContent = document.querySelector(".card-content");
const answerButton = document.getElementById("answerButton");
const previousButton = document.getElementById("previousButton");
const nextButton = document.getElementById("nextButton");
const modalBackdrop = document.getElementById("modalBackdrop");
const cardForm = document.getElementById("cardForm");
const questionInput = document.getElementById("questionInput");
const answerInput = document.getElementById("answerInput");
const modalTitle = document.getElementById("modalTitle");

function saveCards() {
  localStorage.setItem("flashcards", JSON.stringify(cards));
}

function renderCard(animate = false) {
  if (!cards.length) {
    cardText.textContent = "No flashcards yet";
    cardTag.textContent = "DECK";
    cardCount.textContent = "Card 0 of 0";
    answerButton.hidden = true;
    previousButton.disabled = true;
    nextButton.disabled = true;
    return;
  }

  if (animate) cardContent.classList.add("changing");

  window.setTimeout(() => {
    const card = cards[currentIndex];
    cardText.textContent = showingAnswer ? card.answer : card.question;
    cardTag.textContent = showingAnswer ? "ANSWER" : "QUESTION";
    cardCount.textContent = `Card ${currentIndex + 1} of ${cards.length}`;
    answerButton.hidden = false;
    answerButton.textContent = showingAnswer ? "Show Question" : "Show Answer";
    previousButton.disabled = cards.length < 2;
    nextButton.disabled = cards.length < 2;
    cardContent.classList.remove("changing");
  }, animate ? 140 : 0);
}

function navigate(direction) {
  if (cards.length < 2) return;
  currentIndex = (currentIndex + direction + cards.length) % cards.length;
  showingAnswer = false;
  renderCard(true);
}

answerButton.addEventListener("click", () => {
  showingAnswer = !showingAnswer;
  renderCard(true);
});

previousButton.addEventListener("click", () => navigate(-1));
nextButton.addEventListener("click", () => navigate(1));

document.getElementById("addButton").addEventListener("click", () => openModal("add"));
document.getElementById("editButton").addEventListener("click", () => openModal("edit"));
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("cancelButton").addEventListener("click", closeModal);

modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop) closeModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modalBackdrop.classList.contains("open")) closeModal();
});

function openModal(mode) {
  if (mode === "edit" && !cards.length) return;
  editingIndex = mode === "edit" ? currentIndex : null;
  modalTitle.textContent = mode === "edit" ? "Edit Flashcard" : "Add Flashcard";
  questionInput.value = mode === "edit" ? cards[currentIndex].question : "";
  answerInput.value = mode === "edit" ? cards[currentIndex].answer : "";
  modalBackdrop.classList.add("open");
  modalBackdrop.setAttribute("aria-hidden", "false");
  questionInput.focus();
}

function closeModal() {
  modalBackdrop.classList.remove("open");
  modalBackdrop.setAttribute("aria-hidden", "true");
  cardForm.reset();
  editingIndex = null;
}

cardForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const question = questionInput.value.trim();
  const answer = answerInput.value.trim();
  if (!question || !answer) return;

  if (editingIndex !== null) {
    cards[editingIndex] = { question, answer };
  } else {
    cards.push({ question, answer });
    currentIndex = cards.length - 1;
  }

  showingAnswer = false;
  saveCards();
  closeModal();
  renderCard(true);
});

document.getElementById("deleteButton").addEventListener("click", () => {
  if (!cards.length) return;
  if (!confirm("Delete this flashcard?")) return;

  cards.splice(currentIndex, 1);
  if (currentIndex >= cards.length) currentIndex = Math.max(0, cards.length - 1);
  showingAnswer = false;
  saveCards();
  renderCard(true);
});

renderCard();
