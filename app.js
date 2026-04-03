class WordItem {
	constructor(word, hint) {
		this.word = word.toUpperCase();
		this.hint = hint;
	}
}

class HangmanGame {
	constructor(words, maxWrong = 6) {
		this.words = words;
		this.maxWrong = maxWrong;
		this.selectedWord = null;
		this.guessedLetters = [];
		this.wrongGuesses = 0;
		this.gameOver = false;
	}

	startGame() {
		const randomIndex = Math.floor(Math.random() * this.words.length);
		this.selectedWord = this.words[randomIndex];
		this.guessedLetters = [];
		this.wrongGuesses = 0;
		this.gameOver = false;
	}

	getWord() {
		return this.selectedWord.word;
	}

	getHint() {
		return this.selectedWord.hint;
	}

	guess(letter) {
		if (this.gameOver) {
			return;
		}

		if (this.guessedLetters.includes(letter)) {
			return;
		}

		this.guessedLetters.push(letter);

		if (!this.getWord().includes(letter)) {
			this.wrongGuesses++;
		}

		if (this.hasWon() || this.hasLost()) {
			this.gameOver = true;
		}
	}

	hasWon() {
		const letters = this.getWord().split("");
		return letters.every((letter) => this.guessedLetters.includes(letter));
	}

	hasLost() {
		return this.wrongGuesses >= this.maxWrong;
	}

	getDisplayLetters() {
		return this.getWord().split("").map((letter) => {
			if (this.guessedLetters.includes(letter)) {
				return letter;
			}
			return "_";
		});
	}
}

const hangmanImage = document.getElementById("hangman-image");
const hintText = document.getElementById("hint-text");
const wrongCount = document.getElementById("wrong-count");
const maxWrong = document.getElementById("max-wrong");
const wordDisplay = document.getElementById("word-display");
const letterInput = document.getElementById("letter-input");
const guessButton = document.getElementById("guess-button");
const usedLetters = document.getElementById("used-letters");
const messageBox = document.getElementById("message-box");
const playAgainButton = document.getElementById("play-again-button");

let game = null;

async function loadGameData() {
	try {
		const response = await fetch("data/words.json");

		if (!response.ok) {
			throw new Error("Could not load words.json");
		}

		const data = await response.json();

		if (!data.words || !Array.isArray(data.words)) {
			throw new Error("Invalid JSON format");
		}

		const words = data.words.map((item) => {
			return new WordItem(item.word, item.hint);
		});

		game = new HangmanGame(words);
		game.startGame();
		updateScreen();
		showMessage("Game loaded. Start guessing.", "info");
	} catch (error) {
		console.error(error);
		showMessage("Error loading words.json. Open with Live Server.", "lose");
	}
}

function updateScreen() {
	if (!game) {
		return;
	}

	hintText.textContent = game.getHint();
	wrongCount.textContent = game.wrongGuesses;
	maxWrong.textContent = game.maxWrong;
	hangmanImage.src = "images/hangman" + game.wrongGuesses + ".svg";

	renderWord();
	renderUsedLetters();
	setControls();
}

function renderWord() {
	wordDisplay.innerHTML = "";

	const letters = game.getDisplayLetters();

	for (const letter of letters) {
		const span = document.createElement("span");
		span.className = "letter-slot";
		span.textContent = letter;
		wordDisplay.appendChild(span);
	}
}

function renderUsedLetters() {
	if (game.guessedLetters.length === 0) {
		usedLetters.textContent = "None";
	} else {
		usedLetters.textContent = game.guessedLetters.join(", ");
	}
}

function showMessage(message, type) {
	messageBox.textContent = message;
	messageBox.className = "message-box";

	if (type === "win") {
		messageBox.classList.add("message-win");
	} else if (type === "lose") {
		messageBox.classList.add("message-lose");
	} else {
		messageBox.classList.add("message-info");
	}
}

function setControls() {
	const disabled = game.gameOver;
	letterInput.disabled = disabled;
	guessButton.disabled = disabled;
}

function handleGuess() {
	if (!game || game.gameOver) {
		return;
	}

	const letter = letterInput.value.trim().toUpperCase();

	if (!/^[A-Z]$/.test(letter)) {
		showMessage("Please enter one letter from A to Z.", "info");
		letterInput.value = "";
		letterInput.focus();
		return;
	}

	if (game.guessedLetters.includes(letter)) {
		showMessage("You already guessed that letter.", "info");
		letterInput.value = "";
		letterInput.focus();
		return;
	}

	game.guess(letter);
	updateScreen();

	if (game.hasWon()) {
		showMessage("You won. The word was " + game.getWord() + ".", "win");
	} else if (game.hasLost()) {
		showMessage("You lost. The word was " + game.getWord() + ".", "lose");
	} else if (game.getWord().includes(letter)) {
		showMessage("Correct guess.", "info");
	} else {
		showMessage("Wrong guess.", "info");
	}

	letterInput.value = "";
	letterInput.focus();
}

function restartGame() {
	if (!game) {
		return;
	}

	game.startGame();
	updateScreen();
	showMessage("New game started.", "info");
	letterInput.value = "";
	letterInput.focus();
}

guessButton.addEventListener("click", handleGuess);

letterInput.addEventListener("keydown", function (event) {
	if (event.key === "Enter") {
		handleGuess();
	}
});

playAgainButton.addEventListener("click", restartGame);

loadGameData();