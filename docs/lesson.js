"use strict";

const quiz = document.querySelector("#quiz-form");
const score = document.querySelector("#score");
const questions = Array.from(quiz.querySelectorAll("fieldset"));

function grade(points) {
  if (points >= 6) return "отлично";
  if (points >= 4) return "хорошо";
  if (points >= 3) return "удовлетворительно";
  return "требуется повторное изучение теории";
}

quiz.addEventListener("submit", (event) => {
  event.preventDefault();
  let total = 0;
  for (const question of questions) {
    const correct = question.querySelector("input:checked").value === question.dataset.key;
    if (correct) total += 1;
    const feedback = question.querySelector(".feedback");
    const answer = question.querySelector('input[value="' + question.dataset.key + '"]');
    feedback.textContent = correct ? "Верно." : "Правильный ответ — " + answer.labels[0].textContent;
    feedback.hidden = false;
  }
  score.textContent = "Ваш результат — " + total + " из " + questions.length + ". Оценка — " + grade(total) + ".";
});

quiz.addEventListener("change", () => {
  score.textContent = "";
  for (const question of questions) question.querySelector(".feedback").hidden = true;
});

for (const note of document.querySelectorAll("textarea")) {
  const key = "museum-pedagogy-v1-" + note.id;
  try { note.value = localStorage.getItem(key) ?? ""; } catch {}
  note.addEventListener("input", () => {
    note.form.querySelector(".status").textContent = "";
    try { localStorage.setItem(key, note.value); } catch {}
  });
}

for (const button of document.querySelectorAll("[data-download]")) {
  button.addEventListener("click", () => {
    const form = button.form;
    const fields = Array.from(form.querySelectorAll("textarea"));
    const status = form.querySelector(".status");
    if (!fields.some((field) => field.value.trim())) {
      status.textContent = "Сначала внесите запись в форму.";
      fields[0].focus();
      return;
    }
    const title = form.getAttribute("aria-label");
    const sections = fields.map((field) => field.labels[0].textContent + "\r\n" + field.value.trim());
    const content = [title, ...sections].join("\r\n\r\n");
    const file = new Blob(["\uFEFF", content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = title + ".txt";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = "Запись подготовлена для скачивания.";
  });
}
