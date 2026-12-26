const currentOperand = document.getElementById("currentOperand");
const previousOperand = document.getElementById("previousOperand");
const buttons = document.querySelectorAll(".buttons button");

const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistory");

let current = "0";
let previous = "";
let operator = null;
let shouldReset = false;
let history = [];

function updateDisplay() {
    currentOperand.textContent = current;
    previousOperand.textContent = previous;
}

function inputNumber(number) {
    if (current === "Error") clearAll();

    if (shouldReset) {
        current = number;
        shouldReset = false;
    } else if (current === "0") {
        current = number;
    } else if (current.length < 15) {
        current += number;
    }

    updateDisplay();
}

function chooseOperator(selectedOperator) {
    if (current === "Error") return;

    if (operator !== null && !shouldReset) {
        calculate();
    }

    previous = current;
    operator = selectedOperator;
    shouldReset = true;

    updateDisplay();
}

function calculate() {
    if (operator === null || shouldReset) return;

    const first = parseFloat(previous);
    const second = parseFloat(current);

    let result;

    if (operator === "+") {
        result = first + second;
    } else if (operator === "−") {
        result = first - second;
    } else if (operator === "×") {
        result = first * second;
    } else if (operator === "÷") {

        if (second === 0) {
            current = "Error";
            previous = "Cannot divide by zero";
            operator = null;
            shouldReset = true;
            updateDisplay();
            return;
        }

        result = first / second;
    }

    if (!Number.isFinite(result)) {
        current = "Error";
        previous = "";
    } else {
        const expression = `${previous} ${operator} ${current}`;
        current = String(Number(result.toPrecision(12)));

        addToHistory(expression, current);
        previous = "";
    }

    operator = null;
    shouldReset = true;

    updateDisplay();
}

function addToHistory(expression, result) {
    history.unshift({ expression, result });

    if (history.length > 10) {
        history.pop();
    }

    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.innerHTML =
            '<p class="empty-history">Your calculations will appear here.</p>';
        return;
    }

    history.forEach(item => {
        const historyItem = document.createElement("div");
        historyItem.className = "history-item";

        const expression = document.createElement("div");
        expression.className = "history-expression";
        expression.textContent = item.expression;

        const result = document.createElement("div");
        result.className = "history-result";
        result.textContent = "= " + item.result;

        historyItem.appendChild(expression);
        historyItem.appendChild(result);

        historyList.appendChild(historyItem);
    });
}

function clearHistory() {
    history = [];
    renderHistory();
}

function clearAll() {
    current = "0";
    previous = "";
    operator = null;
    shouldReset = false;

    updateDisplay();
}

function deleteNumber() {
    if (current === "Error" || shouldReset) {
        current = "0";
        shouldReset = false;
    } else {
        current = current.length > 1
            ? current.slice(0, -1)
            : "0";
    }

    updateDisplay();
}

function addDecimal() {
    if (current === "Error" || shouldReset) {
        current = "0.";
        shouldReset = false;
    } else if (!current.includes(".")) {
        current += ".";
    }

    updateDisplay();
}

function percentage() {
    if (current === "Error") return;

    current = String(parseFloat(current) / 100);
    updateDisplay();
}

function changeSign() {
    if (current === "Error" || current === "0") return;

    current = current.startsWith("-")
        ? current.slice(1)
        : "-" + current;

    updateDisplay();
}

// BUTTON EVENT LISTENERS

buttons.forEach(button => {

    button.addEventListener("click", () => {

        if (button.dataset.number !== undefined) {
            inputNumber(button.dataset.number);

        } else if (button.dataset.operator) {
            chooseOperator(button.dataset.operator);

        } else {

            const action = button.dataset.action;

            if (action === "clear") {
                clearAll();
            } else if (action === "delete") {
                deleteNumber();
            } else if (action === "decimal") {
                addDecimal();
            } else if (action === "percent") {
                percentage();
            } else if (action === "sign") {
                changeSign();
            } else if (action === "calculate") {
                calculate();
            }
        }
    });
});

// CLEAR HISTORY BUTTON

clearHistoryButton.addEventListener("click", clearHistory);

// KEYBOARD SUPPORT

document.addEventListener("keydown", event => {

    if (event.key >= "0" && event.key <= "9") {
        inputNumber(event.key);

    } else if (event.key === ".") {
        addDecimal();

    } else if (event.key === "+") {
        chooseOperator("+");

    } else if (event.key === "-") {
        chooseOperator("−");

    } else if (event.key === "*") {
        chooseOperator("×");

    } else if (event.key === "/") {
        event.preventDefault();
        chooseOperator("÷");

    } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        calculate();

    } else if (event.key === "Backspace") {
        deleteNumber();

    } else if (event.key === "Escape") {
        clearAll();

    } else if (event.key === "%") {
        percentage();
    }
});

updateDisplay();
renderHistory();

