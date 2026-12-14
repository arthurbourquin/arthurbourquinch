function solveGaussJordan(matrix, vector) {
    function augment(matrix, vector) {
        const agm = structuredClone(matrix);
        for(let i = 0; i < agm.length; i++)
            agm[i].push(vector[i]);
        return agm;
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
            const result = [];
            for(let i = 0; i < matrix.length; i++) {
                if(i === A) result.push(matrix[B])
                else if (i === B) result.push(matrix[A])
                else result.push(matrix[i])
            }
            return result;
        }
        function normalizeRow(matrix, row, pivot) { // ref, idx, idx
            const result = [];
            for(let i = 0; i < matrix.length; i++) {
                if(i === row) {
                    const newRow = []
                    for(let j = 0; j < matrix[row].length; j++) {
                        const p = matrix[row][pivot];
                        newRow.push(matrix[row][j] / p);
                    }
                    result.push(newRow);
                }
                else
                    result.push(matrix[i]);
            }
            return result;
        }
        function subtractBelow(matrix, subtrahend) { // ref, idx // subtrahend is the row to substract
            const result = [];
            const col = subtrahend;
            for(let i = 0; i < matrix.length; i++) {
                if(i <= subtrahend)
                    result.push(matrix[i]);
                else {
                    result.push([]);
                    const factor = matrix[i][col];
                    for(let j = 0; j < matrix[i].length; j++)
                        result[i].push(matrix[i][j] - factor * matrix[subtrahend][j]);
                }
            }
            return result;
        }

        const reductionMatrices = [agm];
        for (let i = 0; i < agm.length; i++) {
            const max = findMaxInCol(reductionMatrices[i], i, i);
            const agmSwap = swapRows(reductionMatrices[i], i, max);
            const agmNorm = normalizeRow(agmSwap, i, i);
            reductionMatrices.push(subtractBelow(agmNorm, i));
        }
        return reductionMatrices[reductionMatrices.length - 1];
    }
    function reduce(agm) {
        const result = [];
        for(let r = 0; r < agm.length - 1; r++) {
            const newRow = [];
            for(let s = r + 1; s < agm.length; s++) {
                const f = agm[r][s];
                for(let col = s; s < agm[r].length; col++) {
                    const val = agm[r][col];
                    newRow.push(val - f * val);
                }
            }
        }
    }
    function extractSolution(agm) {
        const solution = agm.map(row => row[row.length - 1]);
        return solution;
    }

    console.log("solveGaussJordan() BEGIN");
    console.log("base matrix",matrix);
    const agm = augment(matrix, vector);
    console.log("augmented matrix",agm);
    const agmEchl = echelon(agm);
    console.log("echelon matrix",agmEchl);
    const agmRedu = reduce(agmEchl);
    console.log("reduced matrix",agmRedu);
    const sol = extractSolution(agm);
    console.log("solution",sol);
    console.log("solveGaussJordan() END");

    return sol;
}