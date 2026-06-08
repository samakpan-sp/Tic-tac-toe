// ==========================================
// 1. THE GAMEBOARD MODULE (IIFE)
// ==========================================
// Only handles the array data and modifying it.
const gameboard = (() => {
    let board = ["", "", "", "", "", "", "", "", ""];

    const getBoard = () => board;

    const placeMarker = (index, marker) => {
        if (board[index] === "") {
            board[index] = marker;
            return true; // Move allowed
        }
        return false; // Spot taken
    };

    const resetBoard = () => {
        board = ["", "", "", "", "", "", "", "", ""];
    };

    return { getBoard, placeMarker, resetBoard };
})();

// ==========================================
// 2. THE PLAYER FACTORY
// ==========================================
// Used to generate player configurations.
const createPlayer = (name, marker) => {
    return { name, marker };
};

// ==========================================
// 3. THE GAME CONTROLLER MODULE (IIFE)
// ==========================================
// The "Director" that handles game rules, turns, and win checking.
const gameController = (() => {
    const player1 = createPlayer("Player X", "X");
    const player2 = createPlayer("Player O", "O");
    
    let activePlayer = player1;
    let gameOver = false;

    const getActivePlayer = () => activePlayer;
    const isGameOver = () => gameOver;

    const switchTurn = () => {
        activePlayer = activePlayer === player1 ? player2 : player1;
    };

    // The 8 possible winning combinations on a 3x3 grid index
    const checkWin = () => {
        const currentBoard = gameboard.getBoard();
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6]             // Diagonals
        ];

        return winPatterns.some(pattern => {
            const [a, b, c] = pattern;
            return currentBoard[a] && 
                   currentBoard[a] === currentBoard[b] && 
                   currentBoard[a] === currentBoard[c];
        });
    };

    const checkTie = () => {
        return gameboard.getBoard().every(square => square !== "");
    };

    const playTurn = (index) => {
        if (gameOver) return;

        // Try to place marker on data board
        if (gameboard.placeMarker(index, activePlayer.marker)) {
            if (checkWin()) {
                gameOver = true;
                displayController.setMessage(`${activePlayer.name} Wins! 🎉`);
            } else if (checkTie()) {
                gameOver = true;
                displayController.setMessage("It's a Tie! 🤝");
            } else {
                switchTurn();
                displayController.setMessage(`${activePlayer.name}'s turn`);
            }
        }
    };

    const restartGame = () => {
        gameboard.resetBoard();
        activePlayer = player1;
        gameOver = false;
    };

    return { playTurn, getActivePlayer, isGameOver, restartGame };
})();

// ==========================================
// 4. THE DISPLAY CONTROLLER MODULE (IIFE)
// ==========================================
// Handles all DOM elements, event listeners, and screen rendering.
const displayController = (() => {
    const container = document.querySelector("#gameboard-container");
    const messageElement = document.querySelector("#game-message");
    const restartBtn = document.querySelector("#restart-btn");

    const setMessage = (msg) => {
        messageElement.textContent = msg;
    };

    const render = () => {
        container.textContent = ""; // Clear existing grid
        const board = gameboard.getBoard();

        board.forEach((marker, index) => {
            const square = document.createElement("div");
            square.classList.add("square");
            square.textContent = marker; // Secure mapping

            // Add click events right to the DOM squares
            square.addEventListener("click", () => {
                if (marker === "" && !gameController.isGameOver()) {
                    gameController.playTurn(index);
                    render(); // Re-render screen data state
                }
            });

            container.appendChild(square);
        });
    };

    // Initialize Global Event Listener for Restart Button
    restartBtn.addEventListener("click", () => {
        gameController.restartGame();
        setMessage("Player X's turn");
        render();
    });

    // Run layout initially on load
    render();

    return { setMessage };
})();