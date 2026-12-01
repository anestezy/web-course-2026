let secret = "";
let attempts = [];
let gameOver = false;

function renderHistory() {
  let list = document.getElementById("history");
  list.innerHTML = "";
  for (let i = 0; i < attempts.length; i++) {
    let a = attempts[i];
    let li = document.createElement("li");
    li.textContent =
      a.guess +
      " → " +
      a.bulls +
      " " +
      plural(a.bulls, "бык", "быка", "быков") +
      ", " +
      a.cows +
      " " +
      plural(a.cows, "корова", "коровы", "коров");
    list.appendChild(li);
  }
}

function onCheckClick() {
  if (gameOver) {
    return;
  }
  let input = document.getElementById("guessInput");
  let message = document.getElementById("message");

  let error = validateInput(input.value);
  if (error !== "") {
    message.textContent = error;
    return;
  }

  let guess = input.value;
  let result = countBullsAndCows(guess, secret);
  attempts.push({ guess: guess, bulls: result.bulls, cows: result.cows });
  renderHistory();
  document.getElementById("counter").textContent = attempts.length;

  if (result.bulls === 4) {
    gameOver = true;
    message.textContent =
      "Победа! Угадано за " +
      attempts.length +
      " " +
      plural(attempts.length, "попытку", "попытки", "попыток");
    input.disabled = true;
  } else {
    message.textContent = "Быков: " + result.bulls + ", коров: " + result.cows;
  }

  input.value = "";
  input.focus();
}

function onInputKeydown(event) {
  if (event.key === "Enter") {
    onCheckClick();
  }
}

function onNewGameClick() {
  secret = generateSecret();
  attempts = [];
  gameOver = false;

  let input = document.getElementById("guessInput");
  input.disabled = false;
  input.value = "";
  document.getElementById("counter").textContent = 0;
  document.getElementById("message").textContent =
    "Компьютер загадал число из 4 разных цифр. Введите своё предположение.";
  renderHistory();
}

onNewGameClick();
document.getElementById("checkBtn").onclick = onCheckClick;
document.getElementById("newGameBtn").onclick = onNewGameClick;
document.getElementById("guessInput").onkeydown = onInputKeydown;
