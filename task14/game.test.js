const { generateSecret, validateInput, countBullsAndCows, plural, CODE_LENGTH } = require("./game.js");

describe("countBullsAndCows — подсчёт быков и коров", () => {
  it("обычный случай: часть цифр на своих местах, часть нет", () => {
    expect(countBullsAndCows("1243", "1234")).toEqual({ bulls: 2, cows: 2 });
  });

  it("краевой случай: полное совпадение — 4 быка, 0 коров", () => {
    expect(countBullsAndCows("1234", "1234")).toEqual({ bulls: 4, cows: 0 });
  });

  it("ни одного совпадения — 0 быков, 0 коров", () => {
    expect(countBullsAndCows("5678", "1234")).toEqual({ bulls: 0, cows: 0 });
  });

  it("все цифры угаданы, но ни одна не на своём месте — только коровы", () => {
    expect(countBullsAndCows("4321", "1234")).toEqual({ bulls: 0, cows: 4 });
  });

  it("лишняя цифра не даёт ни быка, ни коровы", () => {
    expect(countBullsAndCows("1235", "1234")).toEqual({ bulls: 3, cows: 0 });
  });
});

describe("validateInput — проверка ввода", () => {
  it("корректный ввод: ошибок нет (пустая строка)", () => {
    expect(validateInput("1234")).toBe("");
  });

  it("некорректный ввод: мало или много цифр", () => {
    expect(validateInput("12")).toBe("Нужно ввести ровно 4 цифры");
    expect(validateInput("12345")).toBe("Нужно ввести ровно 4 цифры");
  });

  it("некорректный ввод: буквы вместо цифр", () => {
    expect(validateInput("12a4")).toBe("Можно вводить только цифры, без букв и символов");
  });

  it("некорректный ввод: повторяющиеся цифры", () => {
    expect(validateInput("1123")).toBe("Все цифры должны быть разными");
  });
});

describe("plural — склонение слов", () => {
  it("1 и 21 — форма 'бык'", () => {
    expect(plural(1, "бык", "быка", "быков")).toBe("бык");
    expect(plural(21, "бык", "быка", "быков")).toBe("бык");
  });

  it("2 и 22 — форма 'быка'", () => {
    expect(plural(2, "бык", "быка", "быков")).toBe("быка");
    expect(plural(22, "бык", "быка", "быков")).toBe("быка");
  });

  it("0, 5 и 11 — форма 'быков'", () => {
    expect(plural(0, "бык", "быка", "быков")).toBe("быков");
    expect(plural(11, "бык", "быка", "быков")).toBe("быков");
  });
});

describe("generateSecret — генерация секрета", () => {
  it("секрет состоит из 4 разных цифр (проверяем 50 раз, т.к. функция случайная)", () => {
    for (let i = 0; i < 50; i++) {
      const secret = generateSecret();
      expect(secret).toMatch(/^[0-9]{4}$/);
      expect(new Set(secret.split("")).size).toBe(CODE_LENGTH);
    }
  });
});