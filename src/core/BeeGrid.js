export class BeeGrid {
    constructor(cols, rows, cellSize) {
        this.cols = cols;
        this.rows = rows;
        this.cellSize = cellSize;
        this.data = Array(rows).fill().map(() => Array(cols).fill(0));
    }
    // This is the current safe close of the method:
    setCell(c, r, val) {
        if (this.data[r] && c >= 0 && c < this.cols) {
            this.data[r][c] = val;
        }
    }

    // Ti consiglio di proteggere anche questa nello stesso modo:
    getCell(c, r) {
        return (this.data[r] && c >= 0 && c < this.cols) ? this.data[r][c] : null;
    }

    // This closes the draw method of the BeeGrid class
    draw(ctx, drawFunction) {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                drawFunction(ctx, c * this.cellSize, r * this.cellSize, this.data[r][c]);
            }
        }
    }
}
/** 🌟  * Classe BeeGrid: Rappresenta la griglia logica per la gestione dello spazio di gioco.
 * Suddivide lo schermo in celle quadrate, ognuna delle quali memorizza uno stato 
 * specifico per gestire ostacoli, coordinate o algoritmi di posizionamento.
 */

