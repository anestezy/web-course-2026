const CODE_LENGTH = 4; 

function generateSecret() {
  let digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  let result = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    let index = Math.floor(Math.random() * digits.length);
    result = result + digits[index];
    digits.splice(index, 1);
  }
  return result;
}

function validateInput(value) {
  if (value.length !== CODE_LENGTH) {
    return "Нужно ввести ровно " + CODE_LENGTH + " цифры";
  }
  for (let i = 0; i < CODE_LENGTH; i++) {
    if (value[i] < "0" || value[i] > "9") {
      return "Можно вводить только цифры, без букв и символов";
    }
  }
  for (let i = 0; i < CODE_LENGTH; i++) {
    for (let j = i + 1; j < CODE_LENGTH; j++) {
      if (value[i] === value[j]) {
        return "Все цифры должны быть разными";
      }
    }
  }
  return "";
}

function countBullsAndCows(guess, secretNumber) {
  let bulls = 0;
  let cows = 0;
  for (let i = 0; i < secretNumber.length; i++) {
    if (guess[i] === secretNumber[i]) {
      bulls = bulls + 1;
    } else if (secretNumber.indexOf(guess[i]) !== -1) {
      cows = cows + 1;
    }
  }
  return { bulls: bulls, cows: cows };
}

function plural(n, one, two, five) {
  let d10 = n % 10;
  let d100 = n % 100;
  if (d10 === 1 && d100 !== 11) {
    return one;
  }
  if (d10 >= 2 && d10 <= 4 && (d100 < 10 || d100 >= 20)) {
    return two;
  }
  return five;
}


if (typeof module !== "undefined") {
  module.exports = { generateSecret, validateInput, countBullsAndCows, plural, CODE_LENGTH };
}