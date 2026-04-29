const display = document.getElementById("display");
const history = document.getElementById("history");
const buttons = document.querySelector(".buttons");

let currentInput = "0";
let expression = "";

function updateDisplay() {
  display.textContent = currentInput;
  history.textContent = expression || "0";
}

function isOperator(value) {
  return ["+", "-", "*", "/", "%"].includes(value);
}

function appendValue(value) {
  if (currentInput === "Error") {
    currentInput = "0";
  }

  if (isOperator(value)) {
    const lastChar = expression.slice(-1);
    const baseExpression = expression || currentInput;

    if (!baseExpression || baseExpression === "0") {
      return;
    }

    if (isOperator(lastChar)) {
      expression = expression.slice(0, -1) + value;
    } else {
      expression = `${baseExpression}${value}`;
    }

    currentInput = "0";
    updateDisplay();
    return;
  }

  if (value === "." && currentInput.includes(".")) {
    return;
  }

  currentInput = currentInput === "0" && value !== "." ? value : currentInput + value;
  updateDisplay();
}

function clearAll() {
  currentInput = "0";
  expression = "";
  updateDisplay();
}

function deleteLast() {
  if (currentInput === "Error") {
    clearAll();
    return;
  }

  currentInput = currentInput.length === 1 ? "0" : currentInput.slice(0, -1);
  updateDisplay();
}

function calculate() {
  const finalExpression = `${expression}${currentInput}`;

  if (!finalExpression || isOperator(finalExpression.slice(-1))) {
    return;
  }

  try {
    const result = Function(`"use strict"; return (${finalExpression})`)();
    const normalized = Number.isFinite(result) ? Number(result.toFixed(10)).toString() : "Error";

    history.textContent = finalExpression;
    currentInput = normalized;
    expression = "";
    display.textContent = currentInput;
  } catch {
    currentInput = "Error";
    expression = "";
    updateDisplay();
  }
}

buttons.addEventListener("click", (event) => {
  const target = event.target.closest("button");

  if (!target) {
    return;
  }

  const { value, action } = target.dataset;

  if (action === "clear") {
    clearAll();
    return;
  }

  if (action === "delete") {
    deleteLast();
    return;
  }

  if (action === "calculate") {
    calculate();
    return;
  }

  appendValue(value);
});

window.addEventListener("keydown", (event) => {
  const { key } = event;

  if ((/\d/).test(key) || ["+", "-", "*", "/", "%", "."].includes(key)) {
    appendValue(key);
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
    return;
  }

  if (key === "Backspace") {
    deleteLast();
    return;
  }

  if (key === "Escape") {
    clearAll();
  }
});

updateDisplay();
