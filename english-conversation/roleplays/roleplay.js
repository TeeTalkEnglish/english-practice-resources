document.querySelectorAll("[data-dialogue-toggle]").forEach((button) => {
  const dialogueId = button.getAttribute("aria-controls");
  const dialogue = dialogueId && document.getElementById(dialogueId);
  const status = button.parentElement.querySelector("[data-practice-status]");

  if (!dialogue || !status) {
    throw new Error("Roleplay dialogue toggle is missing its dialogue or status element.");
  }

  button.addEventListener("click", () => {
    const hideDialogue = !dialogue.hidden;
    dialogue.hidden = hideDialogue;
    button.setAttribute("aria-expanded", String(!hideDialogue));
    button.textContent = hideDialogue ? "Show dialogue" : "Practise without reading";
    status.textContent = hideDialogue
      ? "Dialogue hidden. Use the prompts to practise from memory."
      : "Dialogue shown. Read it together, then practise again without looking.";
  });
});
