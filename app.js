(() => {
  "use strict";

  const startScreen = document.querySelector("#start-screen");
  const examScreen = document.querySelector("#exam-screen");
  const resultScreen = document.querySelector("#result-screen");
  const startButton = document.querySelector("#start-button");
  const restartButton = document.querySelector("#restart-button");
  const backButton = document.querySelector("#back-button");
  const nextButton = document.querySelector("#next-button");
  const questionCard = document.querySelector("#question-card");
  const questionTitle = document.querySelector("#question-title");
  const questionEyebrow = document.querySelector("#question-eyebrow");
  const questionHint = document.querySelector("#question-hint");
  const questionType = document.querySelector("#question-type");
  const questionPoints = document.querySelector("#question-points");
  const answerArea = document.querySelector("#answer-area");
  const questionCounter = document.querySelector("#question-counter");
  const progressBar = document.querySelector("#progress-bar");
  const progress = document.querySelector(".progress");
  const questionDots = document.querySelector("#question-dots");

  const typeNames = {
    text: "Freitext",
    multiText: "Mehrere Antworten",
    criteriaText: "Freitext",
    mc: "Multiple Choice",
    fill: "Lückentext",
    mapping: "Zuordnung",
    tf: "Richtig / Falsch",
    map: "Kartenaufgabe"
  };

  let state = { questions: [], answers: {}, index: 0 };

  document.querySelector("#question-count").textContent = String(window.QUESTIONS.length);

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function prepareQuestions() {
    return shuffle(window.QUESTIONS.map((source) => {
      const question = structuredClone(source);
      if (question.options) question.options = shuffle(question.options);
      if (question.pairs) question.optionOrder = shuffle(question.pairs.map((pair) => pair[1]));
      return question;
    }));
  }

  function blankAnswer(question) {
    if (["text", "criteriaText", "mc"].includes(question.type)) return "";
    if (question.type === "multiText") return Array(question.inputCount).fill("");
    if (question.type === "fill") return Array(question.blanks.length).fill("");
    if (["mapping", "map", "tf"].includes(question.type)) return {};
    return "";
  }

  function startTest() {
    state = { questions: prepareQuestions(), answers: {}, index: 0 };
    state.questions.forEach((question) => { state.answers[question.id] = blankAnswer(question); });
    startScreen.classList.add("is-hidden");
    resultScreen.classList.add("is-hidden");
    examScreen.classList.remove("is-hidden");
    renderQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setOptionalText(element, text) {
    element.textContent = text || "";
    element.classList.toggle("is-hidden", !text);
  }

  function renderQuestion() {
    const question = state.questions[state.index];
    questionCard.classList.remove("question-change");
    void questionCard.offsetWidth;
    questionCard.classList.add("question-change");

    questionCounter.textContent = `Frage ${state.index + 1} von ${state.questions.length}`;
    questionTitle.textContent = question.prompt;
    setOptionalText(questionEyebrow, question.eyebrow);
    setOptionalText(questionHint, question.hint);
    questionType.textContent = typeNames[question.type];
    questionPoints.textContent = `${question.points} ${question.points === 1 ? "Punkt" : "Punkte"}`;

    const percent = ((state.index + 1) / state.questions.length) * 100;
    progressBar.style.width = `${percent}%`;
    progress.setAttribute("aria-valuemax", String(state.questions.length));
    progress.setAttribute("aria-valuenow", String(state.index + 1));

    answerArea.replaceChildren(renderAnswer(question));
    backButton.disabled = state.index === 0;
    nextButton.textContent = state.index === state.questions.length - 1 ? "Test abschließen" : "Weiter";
    renderDots();
  }

  function renderAnswer(question) {
    const renderers = {
      text: renderText,
      criteriaText: renderCriteriaText,
      multiText: renderMultiText,
      mc: renderMultipleChoice,
      fill: renderFill,
      mapping: renderMapping,
      tf: renderTrueFalse,
      map: renderMap
    };
    return renderers[question.type](question);
  }

  function makeInput(id, value, placeholder = "Antwort eingeben") {
    const input = document.createElement("input");
    input.type = "text";
    input.id = id;
    input.className = "text-input";
    input.value = value || "";
    input.placeholder = placeholder;
    input.autocomplete = "off";
    input.spellcheck = true;
    return input;
  }

  function renderText(question) {
    const input = makeInput(`answer-${question.id}`, state.answers[question.id]);
    input.setAttribute("aria-label", "Deine Antwort");
    input.addEventListener("input", () => {
      state.answers[question.id] = input.value;
      renderDots();
    });
    return input;
  }

  function renderCriteriaText(question) {
    const textarea = document.createElement("textarea");
    textarea.id = `answer-${question.id}`;
    textarea.className = "long-input";
    textarea.placeholder = "Erkläre deine Antwort in einem Satz.";
    textarea.value = state.answers[question.id];
    textarea.setAttribute("aria-label", "Deine Begründung");
    textarea.addEventListener("input", () => {
      state.answers[question.id] = textarea.value;
      renderDots();
    });
    return textarea;
  }

  function renderMultiText(question) {
    const container = document.createElement("div");
    container.className = "multi-inputs";
    state.answers[question.id].forEach((value, index) => {
      const row = document.createElement("label");
      row.className = "input-with-number";
      const number = document.createElement("span");
      number.className = "input-number";
      number.textContent = String(index + 1);
      const input = makeInput(`${question.id}-${index}`, value, `Antwort ${index + 1}`);
      input.addEventListener("input", () => {
        state.answers[question.id][index] = input.value;
        renderDots();
      });
      row.append(number, input);
      container.append(row);
    });
    return container;
  }

  function renderMultipleChoice(question) {
    const container = document.createElement("div");
    container.className = "choice-list";
    question.options.forEach((option, index) => {
      const label = document.createElement("label");
      label.className = "choice";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = `answer-${question.id}`;
      input.value = option;
      input.checked = state.answers[question.id] === option;
      input.addEventListener("change", () => {
        state.answers[question.id] = option;
        renderDots();
      });
      const text = document.createElement("span");
      text.textContent = option;
      label.append(input, text);
      container.append(label);
      if (index === 0) input.setAttribute("aria-describedby", "question-title");
    });
    return container;
  }

  function renderFill(question) {
    const container = document.createElement("div");
    container.className = "fill-sentence";
    question.sentence.forEach((part, index) => {
      container.append(document.createTextNode(part));
      if (index < question.blanks.length) {
        const input = makeInput(`${question.id}-blank-${index}`, state.answers[question.id][index], `Lücke ${index + 1}`);
        input.className = "fill-input";
        input.setAttribute("aria-label", `Lücke ${index + 1}`);
        input.addEventListener("input", () => {
          state.answers[question.id][index] = input.value;
          renderDots();
        });
        container.append(input);
      }
    });
    return container;
  }

  function makeSelect(question, key, options, labelText) {
    const select = document.createElement("select");
    select.setAttribute("aria-label", labelText);
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Bitte auswählen";
    select.append(placeholder);
    options.forEach((option) => {
      const item = document.createElement("option");
      item.value = option;
      item.textContent = option;
      select.append(item);
    });
    select.value = state.answers[question.id][key] || "";
    select.addEventListener("change", () => {
      state.answers[question.id][key] = select.value;
      renderDots();
    });
    return select;
  }

  function renderMapping(question) {
    const container = document.createElement("div");
    container.className = "mapping-list";
    question.pairs.forEach(([left]) => {
      const row = document.createElement("div");
      row.className = "answer-row";
      const label = document.createElement("span");
      label.className = "answer-row__label";
      label.textContent = left;
      row.append(label, makeSelect(question, left, question.optionOrder, `${left} zuordnen`));
      container.append(row);
    });
    return container;
  }

  function renderTrueFalse(question) {
    const container = document.createElement("div");
    container.className = "tf-list";
    question.statements.forEach(([statement], index) => {
      const row = document.createElement("div");
      row.className = "tf-row";
      const text = document.createElement("p");
      text.textContent = statement;
      const options = document.createElement("div");
      options.className = "tf-options";
      ["Richtig", "Falsch"].forEach((value) => {
        const label = document.createElement("label");
        label.className = "tf-option";
        const input = document.createElement("input");
        input.type = "radio";
        input.name = `${question.id}-${index}`;
        input.value = value;
        input.checked = state.answers[question.id][index] === value;
        input.addEventListener("change", () => {
          state.answers[question.id][index] = value;
          renderDots();
        });
        const visible = document.createElement("span");
        visible.textContent = value;
        label.append(input, visible);
        options.append(label);
      });
      row.append(text, options);
      container.append(row);
    });
    return container;
  }

  function renderMap(question) {
    const container = document.createElement("div");
    const mapWrap = document.createElement("div");
    mapWrap.className = "map-wrap";
    const canvas = document.createElement("canvas");
    canvas.className = "map-canvas";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Karte der fünf Großlandschaften Österreichs mit den Zahlen 1 bis 5");
    const image = new Image();
    image.alt = "";
    image.onload = () => drawMapWithoutLegend(image, canvas, mapWrap);
    image.onerror = () => renderMapFallback(image.src, mapWrap);
    image.src = question.image;
    mapWrap.append(canvas);
    container.append(mapWrap, renderMapping(question));
    return container;
  }

  function drawMapWithoutLegend(image, canvas, wrapper) {
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0);
    try {
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      const boxes = [
        [52, 24, 180, 66], [52, 68, 250, 110], [52, 112, 470, 158],
        [52, 158, 320, 202], [52, 202, 475, 246]
      ];
      boxes.forEach(([x1, y1, x2, y2]) => {
        for (let y = y1; y < y2; y += 1) {
          for (let x = x1; x < x2; x += 1) {
            const offset = (y * canvas.width + x) * 4;
            const r = pixels.data[offset];
            const g = pixels.data[offset + 1];
            const b = pixels.data[offset + 2];
            const spread = Math.max(r, g, b) - Math.min(r, g, b);
            if (spread > 7 && Math.max(r, g, b) > 65) {
              pixels.data[offset] = 255;
              pixels.data[offset + 1] = 255;
              pixels.data[offset + 2] = 255;
              pixels.data[offset + 3] = 255;
            }
          }
        }
      });
      context.putImageData(pixels, 0, 0);
    } catch (error) {
      renderMapFallback(image.src, wrapper);
    }
  }

  function renderMapFallback(source, wrapper) {
    wrapper.replaceChildren();
    const fallback = document.createElement("div");
    fallback.className = "map-fallback-wrap";
    const image = document.createElement("img");
    image.src = source;
    image.alt = "Karte der fünf Großlandschaften Österreichs mit den Zahlen 1 bis 5";
    image.className = "map-fallback";
    fallback.append(image);
    for (let i = 1; i <= 5; i += 1) {
      const mask = document.createElement("span");
      mask.className = `legend-mask legend-mask--${i}`;
      fallback.append(mask);
    }
    wrapper.append(fallback);
  }

  function renderDots() {
    questionDots.replaceChildren();
    state.questions.forEach((question, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "question-dot";
      dot.classList.toggle("is-current", index === state.index);
      dot.classList.toggle("is-answered", isComplete(question, state.answers[question.id]));
      dot.setAttribute("aria-label", `Zu Frage ${index + 1}`);
      if (index === state.index) dot.setAttribute("aria-current", "step");
      dot.addEventListener("click", () => {
        state.index = index;
        renderQuestion();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      questionDots.append(dot);
    });
  }

  function isComplete(question, answer) {
    if (typeof answer === "string") return answer.trim().length > 0;
    if (Array.isArray(answer)) return answer.every((value) => value.trim().length > 0);
    const expected = question.type === "tf" ? question.statements.length : question.pairs?.length || 0;
    return Object.values(answer).filter(Boolean).length === expected;
  }

  function goNext() {
    if (state.index < state.questions.length - 1) {
      state.index += 1;
      renderQuestion();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const incomplete = state.questions.filter((q) => !isComplete(q, state.answers[q.id])).length;
    if (incomplete > 0 && !window.confirm(`${incomplete} ${incomplete === 1 ? "Frage ist" : "Fragen sind"} noch nicht vollständig beantwortet. Möchtest du den Test trotzdem abschließen?`)) return;
    finishTest();
  }

  function normalize(value) {
    return String(value || "")
      .toLocaleLowerCase("de-AT")
      .replace(/ß/g, "ss")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\b(der|die|das|ein|eine|einer|einem|den|dem)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function levenshtein(a, b) {
    const rows = Array.from({ length: b.length + 1 }, (_, index) => index);
    for (let i = 1; i <= a.length; i += 1) {
      let previous = rows[0];
      rows[0] = i;
      for (let j = 1; j <= b.length; j += 1) {
        const temp = rows[j];
        rows[j] = Math.min(rows[j] + 1, rows[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
        previous = temp;
      }
    }
    return rows[b.length];
  }

  function isClose(userValue, acceptedValue) {
    const user = normalize(userValue);
    const accepted = normalize(acceptedValue);
    if (!user || !accepted) return false;
    if (user === accepted) return true;
    if (accepted.length >= 5 && user.includes(accepted)) return true;
    const threshold = accepted.length <= 4 ? 1 : accepted.length <= 10 ? 2 : 3;
    return levenshtein(user, accepted) <= threshold;
  }

  function matchesAny(value, accepted) {
    return accepted.some((candidate) => isClose(value, candidate));
  }

  function gradeQuestion(question, answer) {
    let earned = 0;
    if (question.type === "text") earned = matchesAny(answer, question.accepted) ? 1 : 0;
    if (question.type === "mc") earned = answer === question.correct ? 1 : 0;
    if (question.type === "fill") {
      earned = question.blanks.reduce((sum, accepted, index) => sum + (matchesAny(answer[index], accepted) ? 1 : 0), 0);
    }
    if (question.type === "multiText") {
      const usedGroups = new Set();
      answer.filter((value) => value.trim()).forEach((value) => {
        const match = question.accepted.findIndex((group, index) => !usedGroups.has(index) && matchesAny(value, group));
        if (match >= 0) usedGroups.add(match);
      });
      earned = Math.min(question.points, usedGroups.size);
    }
    if (question.type === "criteriaText") {
      earned = question.criteria.reduce((sum, criterion) => sum + (matchesAny(answer, criterion.accepted) ? 1 : 0), 0);
    }
    if (["mapping", "map"].includes(question.type)) {
      earned = question.pairs.reduce((sum, [left, right]) => sum + (answer[left] === right ? 1 : 0), 0);
    }
    if (question.type === "tf") {
      earned = question.statements.reduce((sum, [, right], index) => sum + (answer[index] === right ? 1 : 0), 0);
    }
    return {
      earned,
      max: question.points,
      status: earned === question.points ? "correct" : earned === 0 ? "wrong" : "partial"
    };
  }

  function finishTest() {
    const results = state.questions.map((question) => ({
      question,
      answer: state.answers[question.id],
      ...gradeQuestion(question, state.answers[question.id])
    }));
    const earned = results.reduce((sum, result) => sum + result.earned, 0);
    const maximum = results.reduce((sum, result) => sum + result.max, 0);
    const percentage = Math.round((earned / maximum) * 100);

    document.querySelector("#score-percent").textContent = `${percentage} %`;
    document.querySelector("#score-points").textContent = `${earned} von ${maximum} Punkten`;
    document.querySelector("#score-ring").style.setProperty("--score", `${percentage}%`);
    document.querySelector("#score-message").textContent = scoreMessage(percentage);
    document.querySelector("#correct-count").textContent = String(results.filter((result) => result.status === "correct").length);
    document.querySelector("#partial-count").textContent = String(results.filter((result) => result.status === "partial").length);
    document.querySelector("#wrong-count").textContent = String(results.filter((result) => result.status === "wrong").length);
    renderReview(results);

    examScreen.classList.add("is-hidden");
    resultScreen.classList.remove("is-hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function scoreMessage(percentage) {
    if (percentage >= 90) return "Ausgezeichnet – du bist sehr gut vorbereitet!";
    if (percentage >= 75) return "Sehr gut – nur noch ein paar Details festigen.";
    if (percentage >= 60) return "Gute Grundlage – wiederhole die markierten Fragen.";
    return "Bleib dran – die Übersicht zeigt dir, was du noch üben kannst.";
  }

  function formatOwnAnswer(question, answer) {
    if (typeof answer === "string") return answer.trim() || "Keine Antwort";
    if (Array.isArray(answer)) return answer.filter((item) => item.trim()).join("; ") || "Keine Antwort";
    if (question.type === "tf") {
      return question.statements.map(([statement], index) => `${statement}: ${answer[index] || "keine Antwort"}`).join(" | ");
    }
    return question.pairs.map(([left]) => `${left}: ${answer[left] || "keine Antwort"}`).join(" | ");
  }

  function formatSolution(question) {
    if (question.solution) return question.solution;
    if (question.type === "text") return question.accepted[0];
    if (question.type === "mc") return question.correct;
    if (["mapping", "map"].includes(question.type)) return question.pairs.map(([left, right]) => `${left}: ${right}`).join(" | ");
    if (question.type === "tf") return question.statements.map(([statement, right]) => `${statement}: ${right}`).join(" | ");
    if (question.type === "criteriaText") return question.solution;
    return "";
  }

  function renderReview(results) {
    const reviewList = document.querySelector("#review-list");
    reviewList.replaceChildren();
    results.forEach((result, index) => {
      const details = document.createElement("details");
      details.className = `review-item review-item--${result.status}`;
      if (result.status !== "correct") details.open = true;

      const summary = document.createElement("summary");
      const number = document.createElement("span");
      number.className = "review-number";
      number.textContent = String(index + 1);
      const title = document.createElement("span");
      title.className = "review-question";
      title.textContent = result.question.prompt;
      const score = document.createElement("span");
      score.className = "review-score";
      score.textContent = `${result.earned} / ${result.max} P.`;
      summary.append(number, title, score);

      const body = document.createElement("div");
      body.className = "review-body";
      body.append(
        makeReviewAnswer("Deine Antwort", formatOwnAnswer(result.question, result.answer), "own"),
        makeReviewAnswer("Richtige Lösung", formatSolution(result.question), "solution")
      );
      details.append(summary, body);
      reviewList.append(details);
    });
  }

  function makeReviewAnswer(label, value, variant) {
    const box = document.createElement("div");
    box.className = `review-answer review-answer--${variant}`;
    const heading = document.createElement("strong");
    heading.textContent = label;
    const text = document.createElement("span");
    text.textContent = value;
    box.append(heading, text);
    return box;
  }

  startButton.addEventListener("click", startTest);
  restartButton.addEventListener("click", startTest);
  backButton.addEventListener("click", () => {
    if (state.index === 0) return;
    state.index -= 1;
    renderQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  nextButton.addEventListener("click", goNext);
})();
