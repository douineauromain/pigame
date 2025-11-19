const BOARD_SIZE = 8;
const TOKEN_COUNTS = {
	J1: 20,
	J2: 20,
	CVIDE: 24
};
const TOKEN_ASSETS = {
	J1: "images/J1.png",
	J2: "images/J2.png",
	CVIDE: "images/CVIDE.png"
};
const VICTORY_POINTS = 20;
const MAX_SELECTION = 4;
const PLAYER_DETAILS = {
	1: {
		label: "Joueur 1",
		colorLabel: "Vert",
		className: "player-1"
	},
	2: {
		label: "Joueur 2",
		colorLabel: "Bleu",
		className: "player-2"
	}
};
const PLAYER_CLASSNAMES = Object.values(PLAYER_DETAILS).map((details) => details.className);

class Game {
	constructor() {
		this.board = this.createEmptyBoard();
		this.cells = this.createEmptyBoard();
		this.selectedCells = [];
		this.selectionOrientation = null;
		this.currentPlayer = 1;
		this.points = { 1: 0, 2: 0 };
		this.alignCounts = { 1: 0, 2: 0 };
		this.alignmentKeys = { 1: new Set(), 2: new Set() };
		this.scoringCells = new Set();
		this.lastPlayerMoves = []; // Nouvelle propriété pour stocker les mouvements du joueur précédent
		this.isGameOver = false;
		this.gameMode = null; // 'local' or 'ai'
		this.ai = null;

		this.cacheDom();
		this.setupBoardImages();
		this.resetUI(); // Reset UI to initial state
		// bindButtons is called from the DOMContentLoaded listener
	}

	cacheDom() {
		this.tourElem = document.getElementById("tour");
		this.infoElem = document.getElementById("info");
		this.alignJ1Elem = document.getElementById("alignJ1");
		this.alignJ2Elem = document.getElementById("alignJ2");
		this.pointsJ1Elem = document.getElementById("PointsJ1");
		this.pointsJ2Elem = document.getElementById("PointsJ2");
		this.validateButton = document.getElementById("validateMove");
		this.startLocalButton = document.getElementById("startLocalGame");
		this.startAiButton = document.getElementById("startAiGame");
		this.boardElement = document.getElementById("table_64");
		this.scorePopupElement = document.getElementById("score-popup");
	}

	createEmptyBoard() {
		return Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(null));
	}

	setupBoardImages() {
		for (let row = 0; row < BOARD_SIZE; row++) {
			for (let col = 0; col < BOARD_SIZE; col++) {
				const cellId = `${this.getLetter(col)}${row + 1}`;
				const container = document.getElementById(cellId);
				container.innerHTML = "";

				const img = document.createElement("img");
				img.classList.add("cell-img");
				img.dataset.row = row;
				img.dataset.col = col;
				img.addEventListener("click", () => this.handleCellClick(row, col));

				container.appendChild(img);
				this.cells[row][col] = img;
			}
		}
	}

	bindButtons() {
		this.validateButton?.addEventListener("click", () => this.validateSelection());
		this.startLocalButton?.addEventListener("click", () => this.startGame('local'));
		this.startAiButton?.addEventListener("click", () => this.startGame('ai'));
	}

	startGame(mode) {
		this.gameMode = mode;
		if (this.gameMode === 'ai') {
			this.ai = new GameAI(this);
			console.log("Starting game against AI");
		} else {
			this.ai = null;
			console.log("Starting local multiplayer game");
		}
		this.resetGame();
	}

	resetUI() {
		this.boardElement.classList.add("disabled");
		if (this.validateButton) {
			this.validateButton.style.display = "none";
		}
		this.startLocalButton.textContent = "Nouvelle partie contre joueur local";
		this.startAiButton.textContent = "Nouvelle partie contre IA";
	}

	resetGame() {
		this.board = this.generateRandomBoard();
		this.selectedCells = [];
		this.selectionOrientation = null;
		this.currentPlayer = 1;
		this.points = { 1: 0, 2: 0 };
		this.alignCounts = { 1: 0, 2: 0 };
		this.alignmentKeys = { 1: new Set(), 2: new Set() };
		this.isGameOver = false;
		this.scoringCells.clear();
		this.lastPlayerMoves = [];
		this.renderBoard();
		this.updateScoresUI();
		this.updateTurnInfo();
		this.setInfoText("S&eacute;lectionnez 2, 3 ou 4 carr&eacute;s (20 points pour gagner)");

		if (this.validateButton) {
			this.validateButton.disabled = false;
			this.validateButton.style.display = "inline-block";
		}
		this.boardElement.classList.remove("game-over", "disabled");
		this.startLocalButton.textContent = "Recommencer (Local)";
		this.startAiButton.textContent = "Recommencer (IA)";
	}

	generateRandomBoard() {
		const pool = [
			...Array(TOKEN_COUNTS.J1).fill("J1"),
			...Array(TOKEN_COUNTS.J2).fill("J2"),
			...Array(TOKEN_COUNTS.CVIDE).fill("CVIDE")
		];

		for (let i = pool.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[pool[i], pool[j]] = [pool[j], pool[i]];
		}

		const board = this.createEmptyBoard();
		let index = 0;
		for (let row = 0; row < BOARD_SIZE; row++) {
			for (let col = 0; col < BOARD_SIZE; col++) {
				board[row][col] = pool[index++];
			}
		}
		return board;
	}

	renderBoard() {
		const selectedKeys = new Set(this.selectedCells.map(({ row, col }) => this.getCellKey(row, col)));
		// Créer un ensemble des clés des cases utilisées par le joueur précédent
		const forbiddenKeys = new Set(this.lastPlayerMoves.map(({ row, col }) => this.getCellKey(row, col)));
		console.log("Forbidden keys for render:", forbiddenKeys); // DEBUG

		for (let row = 0; row < BOARD_SIZE; row++) {
			for (let col = 0; col < BOARD_SIZE; col++) {
				const token = this.board[row][col];
				const img = this.cells[row][col];
				const cellKey = this.getCellKey(row, col);
				img.src = TOKEN_ASSETS[token];
				img.alt = token;
				img.dataset.token = token;
				img.classList.toggle("selected", selectedKeys.has(cellKey));
				img.classList.toggle("scoring-piece", this.scoringCells.has(cellKey));
				img.classList.toggle("disabled", this.isGameOver);
				// On applique la classe 'forbidden' uniquement sur l'image
				img.classList.toggle("forbidden", forbiddenKeys.has(cellKey));
			}
		}
	}

	handleCellClick(row, col) {
		if (this.isGameOver) {
			return;
		}

		const img = this.cells[row][col];
		// Empêcher la sélection si la case est "interdite" (utilisée par le joueur précédent)
		if (img && img.classList.contains("forbidden")) {
			this.playError();
			this.setInfoText("Cette case est interdite car utilisée par le joueur précédent.");
			return;
		}

		// Vérification interne (redondante si la classe est bien appliquée et vérifiée, mais reste pour la robustesse)
		if (this.lastPlayerMoves.some(move => move.row === row && move.col === col)) {
			this.playError();
			this.setInfoText("Cette case a été utilisée par le joueur précédent et ne peut pas être sélectionnée.");
			return;
		}

		const alreadySelected = this.selectedCells.some((cell) => cell.row === row && cell.col === col);
		if (alreadySelected) {
			this.clearSelection(true);
			this.playError();
			this.setInfoText("Case d&eacute;j&agrave; s&eacute;lectionn&eacute;e, s&eacute;lection annul&eacute;e.");
			return;
		}

		if (this.selectedCells.length >= MAX_SELECTION) {
			this.playError();
			this.setInfoText("Maximum 4 cases !");
			return;
		}

		if (!this.isValidNextSelection(row, col)) {
			this.playError();
			this.setInfoText("Les cases doivent &ecirc;tre align&eacute;es.");
			this.clearSelection(true);
			return;
		}

		this.selectedCells.push({ row, col });
		if (this.selectedCells.length === 2) {
			this.selectionOrientation = this.selectedCells[0].row === row ? "horizontal" : "vertical";
		}

		this.playClick();
		this.renderBoard();
		this.setInfoText(`${this.selectedCells.length} case(s) s&eacute;lectionn&eacute;e(s)`);
	}

	isValidNextSelection(row, col) {
		if (this.selectedCells.length === 0) {
			return true;
		}

		const lastCell = this.selectedCells[this.selectedCells.length - 1];
		const sameRow = lastCell.row === row;
		const sameCol = lastCell.col === col;
		const isNeighbor = Math.abs(lastCell.row - row) + Math.abs(lastCell.col - col) === 1;

		if (!isNeighbor) {
			return false;
		}

		if (this.selectedCells.length === 1) {
			return sameRow || sameCol;
		}

		if (!this.selectionOrientation) {
			return false;
		}

		if (this.selectionOrientation === "horizontal" && row !== this.selectedCells[0].row) {
			return false;
		}

		if (this.selectionOrientation === "vertical" && col !== this.selectedCells[0].col) {
			return false;
		}

		return true;
	}

	validateSelection() {
		if (this.isGameOver) {
			return;
		}

		const count = this.selectedCells.length;
		if (count < 2) {
			this.setInfoText("S&eacute;lectionnez 2, 3 ou 4 cases !");
			this.playError();
			return;
		}

		this.swapSelection();
		this.renderBoard();
		this.evaluateBoard();

		// On inverse l'ordre pour s'assurer que les `selectedCells` sont bien celles du coup qui vient d'être joué
		// au moment où `changePlayer` les copie dans `lastPlayerMoves`.
		if (!this.isGameOver) {
			this.changePlayer();
		}
		this.clearSelection(false); // On ne re-render pas ici, car changePlayer le fait déjà.
		this.playValidation();
	}

	swapSelection() {
		const [first, second, third, fourth] = this.selectedCells;

		if (this.selectedCells.length === 2) {
			this.swapTokens(first, second);
		} else if (this.selectedCells.length === 3) {
			this.swapTokens(first, third);
		} else if (this.selectedCells.length === 4) {
			this.swapTokens(first, fourth);
			this.swapTokens(second, third);
		}
	}

	swapTokens(a, b) {
		const temp = this.board[a.row][a.col];
		this.board[a.row][a.col] = this.board[b.row][b.col];
		this.board[b.row][b.col] = temp;
	}

	evaluateBoard() {
		const { alignmentsByPlayer, totals } = this.getAlignments();
		const previousCounts = { ...this.alignCounts };
		this.alignCounts = totals;
		this.updateAlignmentKeys(alignmentsByPlayer);
		this.updateScores(previousCounts);
		this.updateScoresUI();
		this.updateScoringHighlights([
			...alignmentsByPlayer[1],
			...alignmentsByPlayer[2]
		]);
		this.checkVictory();
	}

	getAlignments() {
		const alignmentsByPlayer = { 1: [], 2: [] };

		const collectAlignments = (cells) => {
			let run = [];
			let currentToken = null;

			const flushRun = () => {
				if (run.length >= 4 && currentToken && currentToken !== "CVIDE") {
					const player = currentToken === "J1" ? 1 : 2;
					for (let i = 0; i <= run.length - 4; i++) {
						const alignment = run.slice(i, i + 4);
						alignmentsByPlayer[player].push(alignment);
					}
				}
				run = [];
				currentToken = null;
			};

			for (const cell of cells) {
				if (cell.token === "CVIDE") {
					flushRun();
					continue;
				}

				if (currentToken === cell.token || !currentToken) {
					run.push(cell);
					currentToken = cell.token;
				} else {
					flushRun();
					run.push(cell);
					currentToken = cell.token;
				}
			}
			flushRun();
		};

		// Horizontal
		for (let row = 0; row < BOARD_SIZE; row++) {
			const line = [];
			for (let col = 0; col < BOARD_SIZE; col++) {
				line.push({ row, col, token: this.board[row][col] });
			}
			collectAlignments(line);
		}

		// Vertical
		for (let col = 0; col < BOARD_SIZE; col++) {
			const line = [];
			for (let row = 0; row < BOARD_SIZE; row++) {
				line.push({ row, col, token: this.board[row][col] });
			}
			collectAlignments(line);
		}

		return {
			alignmentsByPlayer,
			totals: {
				1: alignmentsByPlayer[1].length,
				2: alignmentsByPlayer[2].length
			}
		};
	}

	getNewAlignmentsForCurrentPlayer(alignmentsByPlayer) {
		const playerAlignments = alignmentsByPlayer[this.currentPlayer];
		const previousKeys = this.alignmentKeys[this.currentPlayer];
		const newAlignments = [];

		for (const alignment of playerAlignments) {
			const key = this.getAlignmentKey(alignment);
			if (!previousKeys.has(key)) {
				newAlignments.push(alignment);
			}
		}

		return newAlignments;
	}

	updateAlignmentKeys(alignmentsByPlayer) {
		for (const player of [1, 2]) {
			const nextKeys = new Set();
			for (const alignment of alignmentsByPlayer[player]) {
				nextKeys.add(this.getAlignmentKey(alignment));
			}
			this.alignmentKeys[player] = nextKeys;
		}
	}

	updateScores(previousCounts) {
		const currentPointsBefore = this.points[this.currentPlayer];
		const opponent = this.currentPlayer === 1 ? 2 : 1;
		const opponentAlignsBefore = previousCounts[opponent];

		const newAlignsCurrent = this.alignCounts[this.currentPlayer] - previousCounts[this.currentPlayer];
		let pointsEarned = 0;

		if (newAlignsCurrent > 0) {
			pointsEarned = newAlignsCurrent;
			if (newAlignsCurrent > 1) {
				pointsEarned += newAlignsCurrent - 1; // Bonus for multiple alignments
			}
			if (this.selectedCells.length === 3) {
				pointsEarned += 1; // Bonus for 3-cell move
			} else if (this.selectedCells.length === 4) {
				pointsEarned += 2; // Bonus for 4-cell move
			}
			this.points[this.currentPlayer] += pointsEarned;
		}

		const alignsLostOpponent = opponentAlignsBefore - this.alignCounts[opponent];

		this.showScorePopup(pointsEarned, newAlignsCurrent, alignsLostOpponent);
	}

	showScorePopup(pointsGagnes, alignsGagnes, alignsPerdusAdv) {
		if (!this.scorePopupElement) return;

		const joueurActuelDetails = PLAYER_DETAILS[this.currentPlayer];
		const adversaireDetails = PLAYER_DETAILS[this.currentPlayer === 1 ? 2 : 1];
		const joueurActuelLabel = `<span class="${joueurActuelDetails.className}">${joueurActuelDetails.label}</span>`;
		const adversaireLabel = `<span class="${adversaireDetails.className}">${adversaireDetails.label}</span>`;
		let messages = [];

		if (pointsGagnes > 0) {
			messages.push(`${joueurActuelLabel} : <span class="good-news">+${pointsGagnes} point(s)</span>`);
		}
		if (alignsGagnes > 0) {
			messages.push(`${joueurActuelLabel} : <span class="good-news">+${alignsGagnes} alignement(s)</span>`);
		}
		if (alignsPerdusAdv > 0) {
			messages.push(`${adversaireLabel} : <span class="bad-news">-${alignsPerdusAdv} alignement(s)</span>`);
		}

		if (messages.length === 0) return;

		// Ajout du bouton de fermeture
		const closeButton = '<button class="score-popup-close" onclick="window.gameInstance.hideScorePopup()">&times;</button>';
		this.scorePopupElement.innerHTML = messages.join('<br>') + closeButton;

		this.scorePopupElement.style.display = "block";
		setTimeout(() => {
			this.scorePopupElement.classList.add("show");
		}, 10);

		// Démarrer le minuteur pour fermer automatiquement après 5 secondes
		this.popupTimeout = setTimeout(() => {
			this.hideScorePopup();
		}, 5000); // La popup reste visible 5 secondes
	}

	hideScorePopup() {
		if (!this.scorePopupElement) return;
		// Annuler le minuteur si la popup est fermée manuellement
		if (this.popupTimeout) {
			clearTimeout(this.popupTimeout);
			this.popupTimeout = null;
		}
		this.scorePopupElement.classList.remove("show");
		setTimeout(() => {
			this.scorePopupElement.style.display = "none";
		}, 300); // Laisser le temps à la transition de se terminer
	}


	updateScoringHighlights(alignments) {
		const nextSet = new Set();
		for (const alignment of alignments) {
			for (const cell of alignment) {
				nextSet.add(this.getCellKey(cell.row, cell.col));
			}
		}
		let didChange = nextSet.size !== this.scoringCells.size;
		if (!didChange) {
			for (const key of nextSet) {
				if (!this.scoringCells.has(key)) {
					didChange = true;
					break;
				}
			}
		}
		this.scoringCells = nextSet;
		if (didChange) {
			this.renderBoard();
		}
	}

	checkVictory() {
		for (const player of [1, 2]) {
			if (this.points[player] >= VICTORY_POINTS) {
				this.endGame(player);
				break;
			}
		}
	}

	endGame(winner) {
		this.isGameOver = true;
		this.setInfoText(`Le Joueur ${winner} a gagn&eacute; !`);
		if (this.validateButton) {
			this.validateButton.disabled = true;
		}
		this.boardElement.classList.add("game-over");
	}

	changePlayer() {
		// Enregistrer les cases sélectionnées du joueur actuel comme "mouvements du joueur précédent"
		this.lastPlayerMoves = [...this.selectedCells];
		console.log(`Player ${this.currentPlayer} finished. Moves saved for next player:`, this.lastPlayerMoves); // DEBUG
		this.selectedCells = [];
		this.selectionOrientation = null;
		this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
		this.updateTurnInfo();
		this.setInfoText("S&eacute;lectionnez 2, 3 ou 4 carr&eacute;s (20 points pour gagner)");
		this.renderBoard();

		if (this.gameMode === 'ai' && this.currentPlayer === 2 && !this.isGameOver) {
			this.triggerAI();
		}
	}

	triggerAI() {
		// Disable player input during AI's turn
		this.boardElement.classList.add('disabled');
		this.setInfoText("L'IA réfléchit...");

		setTimeout(() => {
			if (this.ai) {
				this.ai.play();
			} else {
				// Placeholder for AI logic if the class is not ready
				console.log("AI would play now.");
				// For now, just switch back to player 1
				this.changePlayer();
			}
			this.boardElement.classList.remove('disabled');
		}, 1000); // Simulate thinking time
	}

	updateScoresUI() {
		this.alignJ1Elem.textContent = this.alignCounts[1];
		this.alignJ2Elem.textContent = this.alignCounts[2];
		this.pointsJ1Elem.textContent = this.points[1];
		this.pointsJ2Elem.textContent = this.points[2];
	}

	updateTurnInfo() {
		const details = PLAYER_DETAILS[this.currentPlayer];
		this.updateActionButtonStyle(details);
		if (!details) {
			this.tourElem.innerHTML = `<b>Joueur ${this.currentPlayer}</b>`;
			return;
		}
		this.tourElem.innerHTML = `
			<span class="player-indicator">
				<span class="player-pill ${details.className}">${details.label}</span>
				<span class="player-color-label">${details.colorLabel}</span>
			</span>
		`;
	}

	updateActionButtonStyle(details) {
		if (!this.validateButton) {
			return;
		}
		PLAYER_CLASSNAMES.forEach((className) => {
			this.validateButton.classList.remove(className);
		});
		if (details?.className) {
			this.validateButton.classList.add(details.className);
		}
	}

	setInfoText(text) {
		this.infoElem.innerHTML = text;
	}

	clearSelection(showBoard = false) {
		this.selectedCells = [];
		this.selectionOrientation = null;
		if (showBoard) {
			this.renderBoard();
		}
	}

	getLetter(index) {
		return String.fromCharCode("A".charCodeAt(0) + index);
	}

	getCellKey(row, col) {
		return `${row}-${col}`;
	}

	getAlignmentKey(alignment) {
		return alignment.map((cell) => this.getCellKey(cell.row, cell.col)).join("|");
	}

	playClick() {
		playAudio("audioclic", 150);
	}

	playError() {
		playAudio("audiobadclic", 150);
	}

	playValidation() {
		playAudio("audiovalidok", 300);
	}
}

class GameAI {
	constructor(game) {
		this.game = game;
		this.player = 2; // L'IA est toujours le joueur 2
	}

	play() {
		const bestMove = this.findBestMove();

		if (bestMove) {
			// Simuler les clics pour la visualisation
			this.game.selectedCells = bestMove.selection;
			this.game.renderBoard();

			// Valider après un court délai pour que le joueur voie la sélection
			setTimeout(() => {
				this.game.validateSelection();
			}, 500);
		} else {
			// Si aucun coup n'est trouvé (très improbable), passer le tour
			console.log("AI could not find a move.");
			this.game.changePlayer();
		}
	}

	findBestMove() {
		let bestMove = null;
		let maxPoints = -Infinity;

		const possibleMoves = this.getAllPossibleMoves();

		for (const move of possibleMoves) {
			const points = this.simulateMove(move);
			if (points > maxPoints) {
				maxPoints = points;
				bestMove = { selection: move, points };
			}
		}
		return bestMove;
	}

	simulateMove(selection) {
		// Crée une copie temporaire du plateau pour la simulation
		const tempBoard = this.game.board.map(row => [...row]);
		const originalPoints = this.game.points[this.player];
		const originalAligns = this.game.alignCounts[this.player];

		// Simule l'échange de pions
		const [first, second, third, fourth] = selection;
		if (selection.length === 2) {
			this.swapTempTokens(tempBoard, first, second);
		} else if (selection.length === 3) {
			this.swapTempTokens(tempBoard, first, third);
		} else if (selection.length === 4) {
			this.swapTempTokens(tempBoard, first, fourth);
			this.swapTempTokens(tempBoard, second, third);
		}

		// Calcule le score résultant
		const { totals } = this.getAlignmentsFromBoard(tempBoard);
		const newAligns = totals[this.player] - originalAligns;
		let pointsEarned = 0;
		if (newAligns > 0) {
			pointsEarned = newAligns;
			if (newAligns > 1) pointsEarned += newAligns - 1;
			if (selection.length === 3) pointsEarned += 1;
			if (selection.length === 4) pointsEarned += 2;
		}

		return pointsEarned;
	}

	swapTempTokens(board, a, b) {
		const temp = board[a.row][a.col];
		board[a.row][a.col] = board[b.row][b.col];
		board[b.row][b.col] = temp;
	}

	getAllPossibleMoves() {
		const moves = [];
		const forbiddenKeys = new Set(this.game.lastPlayerMoves.map(({ row, col }) => this.game.getCellKey(row, col)));

		// Parcourir toutes les cellules
		for (let r = 0; r < BOARD_SIZE; r++) {
			for (let c = 0; c < BOARD_SIZE; c++) {
				// Générer les mouvements horizontaux et verticaux de 2, 3 et 4 cases
				for (let length = 2; length <= 4; length++) {
					// Horizontal
					if (c + length <= BOARD_SIZE) {
						const selection = [];
						let isValid = true;
						for (let i = 0; i < length; i++) {
							if (forbiddenKeys.has(this.game.getCellKey(r, c + i))) {
								isValid = false;
								break;
							}
							selection.push({ row: r, col: c + i });
						}
						if (isValid) moves.push(selection);
					}

					// Vertical
					if (r + length <= BOARD_SIZE) {
						const selection = [];
						let isValid = true;
						for (let i = 0; i < length; i++) {
							if (forbiddenKeys.has(this.game.getCellKey(r + i, c))) {
								isValid = false;
								break;
							}
							selection.push({ row: r + i, col: c });
						}
						if (isValid) moves.push(selection);
					}
				}
			}
		}
		return moves;
	}

	getAlignmentsFromBoard(board) {
		const alignmentsByPlayer = { 1: [], 2: [] };

		const collectAlignments = (cells) => {
			let run = [];
			let currentToken = null;
			const flushRun = () => {
				if (run.length >= 4 && currentToken && currentToken !== "CVIDE") {
					const player = currentToken === "J1" ? 1 : 2;
					for (let i = 0; i <= run.length - 4; i++) {
						alignmentsByPlayer[player].push(run.slice(i, i + 4));
					}
				}
				run = [];
				currentToken = null;
			};
			for (const cell of cells) {
				if (cell.token === "CVIDE") {
					flushRun();
					continue;
				}
				if (currentToken === cell.token || !currentToken) {
					run.push(cell);
					currentToken = cell.token;
				} else {
					flushRun();
					run.push(cell);
					currentToken = cell.token;
				}
			}
			flushRun();
		};

		for (let row = 0; row < BOARD_SIZE; row++) {
			collectAlignments(board[row].map((token, col) => ({ row, col, token })));
		}
		for (let col = 0; col < BOARD_SIZE; col++) {
			collectAlignments(board.map((row, r) => ({ row: r, col, token: row[col] })));
		}

		return {
			alignmentsByPlayer,
			totals: {
				1: alignmentsByPlayer[1].length,
				2: alignmentsByPlayer[2].length
			}
		};
	}
}

function playAudio(id, duration) {
	const player = document.getElementById(id);
	if (!player) {
		return;
	}
	  player.currentTime = 0;
	player.play();
	if (duration) {
		setTimeout(() => {
	  player.pause();
			player.currentTime = 0;
		}, duration);
	}
}

document.addEventListener("DOMContentLoaded", () => {
 // Initialize game but don't start it immediately
 const game = new Game();
 window.gameInstance = game;
 game.bindButtons(); // Bind buttons after DOM is fully loaded

 // Set up UI elements
 const intro = document.getElementById("intro");
 const introToggleButtons = document.querySelectorAll(".boutonJ");
 const musicToggle = document.getElementById("music-toggle");
 const backgroundMusic = document.getElementById("background-music");

 // Music setup
 const musicPlaylist = [
  "./sons/musiques/MiniMix9 - 1.mp3",
  "./sons/musiques/MiniMix9 - 2.mp3",
  "./sons/musiques/MiniMix9 (minimalist) - 3.mp3",
  "./sons/musiques/MiniMix9 (minimalist) - 4.mp3"
 ];
 let currentTrackIndex = Math.floor(Math.random() * musicPlaylist.length);
 let musicStarted = false;

 function playNextTrack() {
  currentTrackIndex = (currentTrackIndex + 1) % musicPlaylist.length;
  backgroundMusic.src = musicPlaylist[currentTrackIndex];
  backgroundMusic.play();
 }

 function playRandomTrack() {
  if (musicPlaylist.length <= 1) return;

  let newTrackIndex;
  do {
   newTrackIndex = Math.floor(Math.random() * musicPlaylist.length);
  } while (newTrackIndex === currentTrackIndex);

  currentTrackIndex = newTrackIndex;
  backgroundMusic.src = musicPlaylist[currentTrackIndex];
  backgroundMusic.play().catch(e => console.error("Music playback failed:", e));
 }

 // Function to start the music if it hasn't started yet
 function startMusicIfNeeded() {
  if (musicStarted) {
   // If music is already playing, change to a new random track
   playRandomTrack();
   return;
  }
  musicStarted = true;

  // Start music for the first time
  backgroundMusic.src = musicPlaylist[currentTrackIndex];
  backgroundMusic.muted = false;
  backgroundMusic.play().catch(e => console.error("Music autoplay failed:", e));
 }

 // Add event listeners to the new game buttons to also start the music
 game.startLocalButton.addEventListener("click", startMusicIfNeeded);
 game.startAiButton.addEventListener("click", startMusicIfNeeded);


 backgroundMusic.addEventListener('ended', playNextTrack);

    musicToggle.addEventListener('click', () => {
        const isMuted = backgroundMusic.muted;
        const isPaused = backgroundMusic.paused;

        if (isMuted) {
            backgroundMusic.muted = false;
        }

        if (isPaused) {
            backgroundMusic.play();
        }

        if (!isMuted && !isPaused) {
            backgroundMusic.muted = true;
            musicToggle.textContent = 'Unmute';
        } else {
            backgroundMusic.muted = false;
            musicToggle.textContent = 'Mute';
        }
    });

    // Intro toggle functionality
    const updateIntroVisibility = (forceOpen = false) => {
        if (!intro) {
            return;
        }
        if (forceOpen) {
            intro.classList.remove("collapsed");
            intro.setAttribute("data-open", "true");
        } else if (intro.getAttribute("data-open") === "true") {
            intro.classList.add("collapsed");
            intro.setAttribute("data-open", "false");
        } else {
            intro.classList.remove("collapsed");
            intro.setAttribute("data-open", "true");
        }
    };

    introToggleButtons.forEach((button) => {
        button.addEventListener("click", () => updateIntroVisibility());
    });

    updateIntroVisibility(true);

 // Disable game controls initially is now handled by resetUI() in the constructor
});

