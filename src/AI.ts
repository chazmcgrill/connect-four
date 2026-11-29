import { Board, Token } from './types';
import { BOARD_WIDTH, getAvailableMoves, drawCheck, winCheck } from './utils';

interface MoveObject {
    index: number;
    score: number;
}

/** Maximum recursion depth, if performance is improved this could go higher */
const MAX_DEPTH = 8;

const CENTRE_COLUMN = Math.floor(BOARD_WIDTH / 2);

/**
 * Orders moves centre-first (3, 2, 4, 1, 5, 0, 6). Centre columns take part in the most
 * winning lines, so they are usually the strongest moves. Searching them first lets
 * alpha-beta pruning cut off the weaker branches sooner.
 */
const byCentreDistance = (a: number, b: number) => Math.abs((a % BOARD_WIDTH) - CENTRE_COLUMN) - Math.abs((b % BOARD_WIDTH) - CENTRE_COLUMN);

export class AI {
    private board;
    private aiToken;
    private humanToken;

    /**
     * AI class which uses the minimax algorithm to determine the best move for the AI player
     * @param board the current board state
     * @param aiToken the token for the AI player
     */
    constructor(board: Board, aiToken: Token) {
        this.board = board.slice();
        this.aiToken = aiToken;
        this.humanToken = aiToken === Token.Red ? Token.Yellow : Token.Red;
    }

    /** Gets the index of the best available move for the AI player */
    getMoveIndex() {
        const { board, aiToken } = this;
        const { index } = this.minimax(board, aiToken, 0, -Infinity, Infinity);
        return index;
    }

    private setToken(token: Token, index: number) {
        this.board[index] = { ...this.board[index], currentToken: token };
    }

    private resetToken(index: number) {
        this.board[index] = { ...this.board[index], currentToken: null };
    }

    /* Minimax algorithm function for unbeatable ai */
    /**
     * @param alpha best score the maximizing (AI) player is already guaranteed on this path
     * @param beta best score the minimizing (human) player is already guaranteed on this path
     */
    private minimax(tempBoard: Board, turn: Token, depth: number, alpha: number, beta: number): MoveObject {
        const availableMoves = getAvailableMoves(tempBoard);
        const availableMoveIndexes = availableMoves.map((item) => item.index).sort(byCentreDistance);
        const nullIndex = -1;

        /* Check for terminal states, return score based on recursion depth and player end state.
           - If human wins we want a lower value the nearest it is to the root node.
           - If AI wins we want a higher value the nearest it is to the root node.
           - For draw no one wins so we return 0.       
        */
        if (winCheck(tempBoard, this.humanToken)) {
            return { index: nullIndex, score: depth - 10 };
        } else if (winCheck(tempBoard, this.aiToken)) {
            return { index: nullIndex, score: 10 - depth };
        } else if (drawCheck(tempBoard)) {
            return { index: nullIndex, score: 0 };
        }

        if (depth > MAX_DEPTH) return { index: nullIndex, score: 0 };

        if (turn === this.aiToken) {
            let bestMove = { index: nullIndex, score: -Infinity };
            // recursivly find the best move for the ai player
            for (const index of availableMoveIndexes) {
                this.setToken(this.aiToken, index);
                const { score } = this.minimax(tempBoard, this.humanToken, depth + 1, alpha, beta);
                this.resetToken(index);
                if (score > bestMove.score) bestMove = { index, score };

                // alpha-beta pruning: the minimizing parent will never allow this branch
                alpha = Math.max(alpha, bestMove.score);
                if (alpha >= beta) break;
            }
            return bestMove;
        } else {
            let bestMove = { index: nullIndex, score: Infinity };
            // recursivly find the best move for the human player
            for (const index of availableMoveIndexes) {
                this.setToken(this.humanToken, index);
                const { score } = this.minimax(tempBoard, this.aiToken, depth + 1, alpha, beta);
                this.resetToken(index);
                if (score < bestMove.score) bestMove = { index, score };

                // alpha-beta pruning: the maximizing parent will never allow this branch
                beta = Math.min(beta, bestMove.score);
                if (alpha >= beta) break;
            }
            return bestMove;
        }
    }
}
