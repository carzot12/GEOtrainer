(() => {
  "use strict";

  const FIXED_START_IDS = ["bundeslaender-alle", "landeshauptstaedte"];
  const NEGATIONS = /\b(nicht|kein|keine|keinen|keinem|keiner|ohne|weder)\b(?:\s+\w+){0,3}\s*$/;

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function normalize(value) {
    return String(value || "")
      .toLocaleLowerCase("de-AT")
      .replace(/ß/g, "ss")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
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

  function distanceLimit(value) {
    if (value.length <= 4) return 1;
    if (value.length <= 10) return 2;
    if (value.length <= 22) return 3;
    return 4;
  }

  function isNegatedAt(text, startIndex) {
    return NEGATIONS.test(text.slice(Math.max(0, startIndex - 45), startIndex));
  }

  function phraseMatches(textValue, candidateValue) {
    const text = normalize(textValue);
    const candidate = normalize(candidateValue);
    if (!text || !candidate) return false;

    let directIndex = text.indexOf(candidate);
    while (directIndex >= 0) {
      if (!isNegatedAt(text, directIndex)) return true;
      directIndex = text.indexOf(candidate, directIndex + 1);
    }

    // Zahlen werden nicht unscharf verglichen, damit z. B. 8 nicht als 9 gilt.
    if (/\d/.test(candidate)) return false;

    const textTokens = text.split(" ");
    const candidateTokens = candidate.split(" ");
    const lengths = [...new Set([candidateTokens.length - 1, candidateTokens.length, candidateTokens.length + 1])]
      .filter((length) => length > 0);
    for (const length of lengths) {
      for (let i = 0; i <= textTokens.length - length; i += 1) {
        const window = textTokens.slice(i, i + length).join(" ");
        if (levenshtein(window, candidate) <= distanceLimit(candidate)) {
          const before = textTokens.slice(0, i).join(" ");
          if (!NEGATIONS.test(before.slice(-45))) return true;
        }
      }
    }
    return false;
  }

  function matchesAny(text, accepted) {
    return accepted.some((candidate) => phraseMatches(text, candidate));
  }

  function containsRejected(question, answerText) {
    return (question.rejected || []).some((candidate) => phraseMatches(answerText, candidate));
  }

  function matchedGroupIndexes(question, answerText) {
    return question.accepted.reduce((matches, group, index) => {
      if (matchesAny(answerText, group)) matches.push(index);
      return matches;
    }, []);
  }

  function calculatePercentage(correct, total) {
    return total > 0 ? (correct / total) * 100 : 0;
  }

  function scoreMessage(percentage) {
    if (percentage === 100) return "Bravo, starke Leistung! 🏆";
    if (percentage > 80) return "Sehr gut, weiter so! 🌟";
    if (percentage >= 50) return "Das wird schon noch! Weiter üben! 💪";
    return "Üben, üben, dann wird das schon! 🍀";
  }

  function gradeQuestion(question, answer) {
    const details = [];
    let correct = false;

    if (question.type === "text") {
      correct = matchesAny(answer, question.accepted) && !containsRejected(question, answer);
      details.push({ label: "Antwort", own: answer || "Keine Antwort", status: correct ? "correct" : "wrong" });
    }

    if (question.type === "mc") {
      correct = answer === question.correct;
      details.push({ label: "Auswahl", own: answer || "Keine Auswahl", expected: question.correct, status: correct ? "correct" : "wrong" });
    }

    if (question.type === "fill") {
      details.push(...question.blanks.map((accepted, index) => {
        const itemCorrect = matchesAny(answer[index], accepted);
        return { label: `Lücke ${index + 1}`, own: answer[index] || "Nicht ausgefüllt", expected: accepted[0], status: itemCorrect ? "correct" : "wrong" };
      }));
      correct = details.every((detail) => detail.status === "correct");
    }

    if (question.type === "multiText") {
      const combined = answer.filter(Boolean).join("; ");
      const matchedGroups = new Set(matchedGroupIndexes(question, combined));
      const hasContradiction = containsRejected(question, combined);
      answer.filter((value) => value.trim()).forEach((value, index) => {
        const groups = matchedGroupIndexes(question, value);
        const itemRejected = containsRejected(question, value);
        details.push({
          label: `Eingabe ${index + 1}`,
          own: value,
          expected: groups.length ? groups.map((groupIndex) => question.accepted[groupIndex][0]).join(", ") : "Keine passende richtige Antwort erkannt",
          status: groups.length > 0 && !itemRejected ? "correct" : "wrong"
        });
      });
      const missing = Math.max(0, question.inputCount - matchedGroups.size);
      if (missing > 0) {
        details.push({
          label: "Unvollständig",
          own: `${missing} ${missing === 1 ? "richtige Antwort fehlt" : "richtige Antworten fehlen"}`,
          expected: `Insgesamt ${question.inputCount} unterschiedliche richtige Antworten`,
          status: "missing"
        });
      }
      correct = matchedGroups.size >= question.inputCount && !hasContradiction;
    }

    if (question.type === "criteriaText") {
      const criteriaResults = question.criteria.map((criterion) => ({
        label: criterion.label,
        correct: matchesAny(answer, criterion.accepted)
      }));
      const hasContradiction = containsRejected(question, answer);
      correct = criteriaResults.every((criterion) => criterion.correct) && !hasContradiction;
      details.push(...criteriaResults.map((criterion) => ({
        label: criterion.label,
        own: answer || "Keine Antwort",
        status: criterion.correct && !hasContradiction ? "correct" : "wrong"
      })));
    }

    if (["mapping", "map"].includes(question.type)) {
      details.push(...question.pairs.map(([left, right]) => ({
        label: left,
        own: answer[left] || "Nicht zugeordnet",
        expected: right,
        status: answer[left] === right ? "correct" : "wrong"
      })));
      correct = details.every((detail) => detail.status === "correct");
    }

    if (question.type === "tf") {
      details.push(...question.statements.map(([statement, right], index) => ({
        label: statement,
        own: answer[index] || "Nicht beantwortet",
        expected: right,
        status: answer[index] === right ? "correct" : "wrong"
      })));
      correct = details.every((detail) => detail.status === "correct");
    }

    return { correct, details };
  }

  function prepareQuestionSet(sourceQuestions) {
    const cloned = sourceQuestions.map((source) => {
      const question = structuredClone(source);
      if (question.options) question.options = shuffle(question.options);
      if (question.pairs) question.optionOrder = shuffle(question.pairs.map((pair) => pair[1]));
      return question;
    });
    const fixed = FIXED_START_IDS.map((id) => cloned.find((question) => question.id === id)).filter(Boolean);
    const remaining = cloned.filter((question) => !FIXED_START_IDS.includes(question.id));
    return [...fixed, ...shuffle(remaining)];
  }

  window.GEO_TEST_API = { calculatePercentage, gradeQuestion, normalize, phraseMatches, prepareQuestionSet, scoreMessage };
  if (typeof document === "undefined") return;

  const startScreen = document.querySelector("#start-screen");
  const examScreen = document.querySelector("#exam-screen");
  const resultScreen = document.querySelector("#result-screen");
  const startButton = document.querySelector("#start-button");
  const restartButton = document.querySelector("#restart-button");
  const retryErrorsButton = document.querySelector("#retry-errors-button");
  const backButton = document.querySelector("#back-button");
  const nextButton = document.querySelector("#next-button");
  const questionCard = document.querySelector("#question-card");
  const questionTitle = document.querySelector("#question-title");
  const questionEyebrow = document.querySelector("#question-eyebrow");
  const questionHint = document.querySelector("#question-hint");
  const questionType = document.querySelector("#question-type");
  const answerArea = document.querySelector("#answer-area");
  const questionCounter = document.querySelector("#question-counter");
  const progressBar = document.querySelector("#progress-bar");
  const progress = document.querySelector(".progress");
  const questionDots = document.querySelector("#question-dots");
  const keyboardStatus = document.querySelector("#keyboard-status");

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

  let state = { questions: [], answers: {}, index: 0, mode: "all", lastResults: [] };
  let enterKeyDown = false;
  document.querySelector("#question-count").textContent = String(window.QUESTIONS.length);

  function blankAnswer(question) {
    if (["text", "criteriaText", "mc"].includes(question.type)) return "";
    if (question.type === "multiText") return Array(question.inputCount).fill("");
    if (question.type === "fill") return Array(question.blanks.length).fill("");
    if (["mapping", "map", "tf"].includes(question.type)) return {};
    return "";
  }

  function startTest(sourceQuestions = window.QUESTIONS, mode = "all") {
    const questions = prepareQuestionSet(sourceQuestions);
    state = { questions, answers: {}, index: 0, mode, lastResults: state.lastResults };
    questions.forEach((question) => { state.answers[question.id] = blankAnswer(question); });
    startScreen.classList.add("is-hidden");
    resultScreen.classList.add("is-hidden");
    examScreen.classList.remove("is-hidden");
    document.querySelector("#confetti").classList.add("is-hidden");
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
    const percent = ((state.index + 1) / state.questions.length) * 100;
    progressBar.style.width = `${percent}%`;
    progress.setAttribute("aria-valuemax", String(state.questions.length));
    progress.setAttribute("aria-valuenow", String(state.index + 1));
    answerArea.replaceChildren(renderAnswer(question));
    backButton.disabled = state.index === 0;
    nextButton.textContent = state.index === state.questions.length - 1 ? "Test abschließen" : "Weiter";
    renderDots();
    focusFirstTextField(question);
  }

  function focusFirstTextField(question) {
    if (!["text", "criteriaText", "multiText", "fill"].includes(question.type)) return;
    requestAnimationFrame(() => answerArea.querySelector("input, textarea")?.focus());
  }

  function renderAnswer(question) {
    return {
      text: renderText,
      criteriaText: renderCriteriaText,
      multiText: renderMultiText,
      mc: renderMultipleChoice,
      fill: renderFill,
      mapping: renderMapping,
      tf: renderTrueFalse,
      map: renderMap
    }[question.type](question);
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
    input.addEventListener("input", () => { state.answers[question.id] = input.value; renderDots(); });
    return input;
  }

  function renderCriteriaText(question) {
    const textarea = document.createElement("textarea");
    textarea.id = `answer-${question.id}`;
    textarea.className = "long-input";
    textarea.placeholder = "Erkläre deine Antwort in einem Satz.";
    textarea.value = state.answers[question.id];
    textarea.setAttribute("aria-label", "Deine Begründung");
    textarea.addEventListener("input", () => { state.answers[question.id] = textarea.value; renderDots(); });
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
      input.addEventListener("input", () => { state.answers[question.id][index] = input.value; renderDots(); });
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
      input.addEventListener("change", () => { state.answers[question.id] = option; renderDots(); });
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
        input.addEventListener("input", () => { state.answers[question.id][index] = input.value; renderDots(); });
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
    select.addEventListener("change", () => { state.answers[question.id][key] = select.value; renderDots(); });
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
        input.addEventListener("change", () => { state.answers[question.id][index] = value; renderDots(); });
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
      const boxes = [[52, 24, 180, 66], [52, 68, 250, 110], [52, 112, 470, 158], [52, 158, 320, 202], [52, 202, 475, 246]];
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
      dot.classList.toggle("is-answered", isAnswered(question, state.answers[question.id]));
      dot.setAttribute("aria-label", `Zu Frage ${index + 1}`);
      if (index === state.index) dot.setAttribute("aria-current", "step");
      dot.addEventListener("click", () => { state.index = index; renderQuestion(); window.scrollTo({ top: 0, behavior: "smooth" }); });
      questionDots.append(dot);
    });
  }

  function isAnswered(question, answer) {
    if (typeof answer === "string") return answer.trim().length > 0;
    if (question.type === "multiText") return answer.some((value) => value.trim().length > 0);
    if (Array.isArray(answer)) return answer.every((value) => value.trim().length > 0);
    const expected = question.type === "tf" ? question.statements.length : question.pairs?.length || 0;
    return Object.values(answer).filter(Boolean).length === expected;
  }

  function announce(message) {
    keyboardStatus.textContent = "";
    requestAnimationFrame(() => { keyboardStatus.textContent = message; });
  }

  function goNext(options = {}) {
    if (state.index < state.questions.length - 1) {
      state.index += 1;
      renderQuestion();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const incomplete = state.questions.filter((q) => !isAnswered(q, state.answers[q.id])).length;
    if (incomplete > 0) {
      if (options.fromEnter) {
        announce(`${incomplete} ${incomplete === 1 ? "Frage ist" : "Fragen sind"} noch nicht vollständig beantwortet.`);
        return;
      }
      if (!window.confirm(`${incomplete} ${incomplete === 1 ? "Frage ist" : "Fragen sind"} noch nicht vollständig beantwortet. Möchtest du den Test trotzdem abschließen?`)) return;
    }
    finishTest();
  }

  function handleEnter(event) {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.repeat || enterKeyDown) {
      event.preventDefault();
      return;
    }
    enterKeyDown = true;
    event.preventDefault();
    const question = state.questions[state.index];
    const controls = [...answerArea.querySelectorAll("input[type='text'], textarea, select")];
    if (["multiText", "fill", "mapping", "map"].includes(question.type)) {
      const currentIndex = controls.indexOf(document.activeElement);
      if (currentIndex >= 0 && currentIndex < controls.length - 1) {
        controls[currentIndex + 1].focus();
        return;
      }
    }
    if (question.type === "tf") {
      const rows = [...answerArea.querySelectorAll(".tf-row")];
      const activeRow = document.activeElement?.closest?.(".tf-row");
      const rowIndex = rows.indexOf(activeRow);
      if (rowIndex >= 0 && rowIndex < rows.length - 1) {
        rows[rowIndex + 1].querySelector("input")?.focus();
        return;
      }
    }
    if (!isAnswered(question, state.answers[question.id])) {
      announce("Bitte beantworte zuerst die aktuelle Frage.");
      return;
    }
    goNext({ fromEnter: true });
  }

  function finishTest() {
    const results = state.questions.map((question) => ({ question, answer: state.answers[question.id], ...gradeQuestion(question, state.answers[question.id]) }));
    state.lastResults = results;
    const correctCount = results.filter((result) => result.correct).length;
    const wrongResults = results.filter((result) => !result.correct);
    const percentage = calculatePercentage(correctCount, results.length);
    document.querySelector("#score-percent").textContent = `${Math.round(percentage)} %`;
    document.querySelector("#score-ring").style.setProperty("--score", `${percentage}%`);
    document.querySelector("#score-message").textContent = scoreMessage(percentage);
    document.querySelector("#correct-count").textContent = String(correctCount);
    document.querySelector("#wrong-count").textContent = String(wrongResults.length);
    renderReview(wrongResults);
    document.querySelector("#review-heading").classList.toggle("is-hidden", wrongResults.length === 0);
    retryErrorsButton.disabled = wrongResults.length === 0;
    examScreen.classList.add("is-hidden");
    resultScreen.classList.remove("is-hidden");
    if (percentage === 100) launchConfetti();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function formatOwnAnswer(question, answer) {
    if (typeof answer === "string") return answer.trim() || "Keine Antwort";
    if (Array.isArray(answer)) return answer.filter((item) => item.trim()).join("; ") || "Keine Antwort";
    if (question.type === "tf") return question.statements.map(([statement], index) => `${statement}: ${answer[index] || "keine Antwort"}`).join(" | ");
    return question.pairs.map(([left]) => `${left}: ${answer[left] || "keine Antwort"}`).join(" | ");
  }

  function formatSolution(question) {
    if (question.type === "text") return question.accepted.join(" • ");
    if (question.type === "multiText") {
      const variants = question.accepted.map((group) => group.slice(0, 3).join(" / ")).join("; ");
      return `${question.solution} Alternative Formulierungen: ${variants}`;
    }
    if (question.type === "criteriaText") {
      const variants = question.criteria.flatMap((criterion) => criterion.accepted).join(" • ");
      return `${question.solution} Alternative Formulierungen: ${variants}`;
    }
    if (question.solution) return question.solution;
    if (question.type === "mc") return question.correct;
    if (question.type === "fill") return question.blanks.map((accepted) => accepted.join(" / ")).join(" | ");
    if (["mapping", "map"].includes(question.type)) return question.pairs.map(([left, right]) => `${left}: ${right}`).join(" | ");
    if (question.type === "tf") return question.statements.map(([statement, right]) => `${statement}: ${right}`).join(" | ");
    return "";
  }

  function renderReview(wrongResults) {
    const reviewList = document.querySelector("#review-list");
    reviewList.replaceChildren();
    wrongResults.forEach((result, index) => {
      const details = document.createElement("details");
      details.className = "review-item review-item--wrong";
      details.open = true;
      const summary = document.createElement("summary");
      const number = document.createElement("span");
      number.className = "review-number";
      number.textContent = String(index + 1);
      const title = document.createElement("span");
      title.className = "review-question";
      title.textContent = result.question.prompt;
      const status = document.createElement("span");
      status.className = "review-score";
      status.textContent = "Falsch";
      summary.append(number, title, status);
      const body = document.createElement("div");
      body.className = "review-body";
      const own = makeReviewAnswer("Deine Antwort", formatOwnAnswer(result.question, result.answer), "own");
      own.append(makeDetailList(result.details));
      body.append(own, makeReviewAnswer("Richtige Antwort / Musterlösung", formatSolution(result.question), "solution"));
      details.append(summary, body);
      reviewList.append(details);
    });
  }

  function makeDetailList(details) {
    const list = document.createElement("div");
    list.className = "answer-details";
    details.forEach((detail) => {
      const row = document.createElement("div");
      row.className = `answer-detail answer-detail--${detail.status}`;
      const marker = document.createElement("span");
      marker.className = "answer-detail__status";
      marker.textContent = detail.status === "correct" ? "✓" : "✗";
      const text = document.createElement("span");
      text.textContent = `${detail.label}: ${detail.own}${detail.expected ? ` → richtig: ${detail.expected}` : ""}`;
      row.append(marker, text);
      list.append(row);
    });
    return list;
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

  function launchConfetti() {
    const container = document.querySelector("#confetti");
    const colors = ["#2f8bd0", "#42a875", "#ffd34d", "#ef6c70", "#8d70c9"];
    container.replaceChildren();
    container.classList.remove("is-hidden");
    for (let index = 0; index < 70; index += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[index % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.8}s`;
      piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 30}vw`);
      piece.style.setProperty("--spin", `${360 + Math.random() * 720}deg`);
      container.append(piece);
    }
    window.setTimeout(() => container.classList.add("is-hidden"), 3800);
  }

  startButton.addEventListener("click", () => startTest());
  restartButton.addEventListener("click", () => startTest(window.QUESTIONS, "all"));
  retryErrorsButton.addEventListener("click", () => {
    const wrongIds = state.lastResults.filter((result) => !result.correct).map((result) => result.question.id);
    startTest(window.QUESTIONS.filter((question) => wrongIds.includes(question.id)), "errors");
  });
  backButton.addEventListener("click", () => {
    if (state.index === 0) return;
    state.index -= 1;
    renderQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  nextButton.addEventListener("click", () => goNext());
  answerArea.addEventListener("keydown", handleEnter);
  document.addEventListener("keyup", (event) => { if (event.key === "Enter") enterKeyDown = false; });
})();
