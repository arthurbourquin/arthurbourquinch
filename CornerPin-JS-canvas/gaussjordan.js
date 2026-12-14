function solveGaussJordan(matrix, vector) {
    function augment(matrix, vector) {
        return matrix.map((row,i) => [...row, vector[i]]);
    }
    function echelon(agm) {
        function findMaxInCol(matrix, fromRow, col) { // ref, idx, idx
            let maxRow = fromRow; // guess row 0 is the max
            for(let i = fromRow; i < matrix.length; i++)
                if(Math.abs(matrix[i][col]) > Math.abs(matrix[maxRow][col]))
                    maxRow = i;
            return maxRow;
        }
        function swapRows(matrix, A, B) { // ref, idx, idx
            [matrix[A],matrix[B]] = [matrix[B],matrix[A]];
        }
        function normalizeRow(matrix, row, pivot) { // ref, idx, idx
            const p = matrix[row][pivot];
            for(let i = 0; i < matrix[row].length; i++)
                matrix[row][i] /= p;
        }
        function subtractBelow(matrix, subtrahend) { // ref, idx // subtrahend is the row to substract
            const col = subtrahend;
            for(let i = subtrahend + 1; i < matrix.length; i++) {
                const factor = matrix[i][col];
                for(let j = 0; j < matrix[i].length; j++)
                    matrix[i][j] -= factor * matrix[subtrahend][j];
            }
        }

        for (let i = 0; i < agm.length; i++) {
            const max = findMaxInCol(agm, i, i);
            swapRows(agm, i, max);
            normalizeRow(agm, i, i);
            subtractBelow(agm, i);
        }

        return agm;
    }
    function reduce(agm) { // only for [n x n+1] matrices
        const last = agm[0].length - 1; // index of last element in row
        for(let col = last - 1; col >= 0; col--)
            for(let row = 0; row < col; row++) {
                const factor = agm[row][col];
                agm[row][last] -= agm[col][last] * factor;
                agm[row][col] = 0;
        }
    }
    function extractSolution(agm) {
        const solution = agm.map(row => row[row.length - 1]);
        return solution;
    }

    const agm = augment(matrix, vector);
    echelon(agm);
    reduce(agm);
    const sol = extractSolution(agm);

    return sol;
}