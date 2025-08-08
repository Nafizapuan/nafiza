// Global variables
let currentOperation = 'add';
let matrixA = [];
let matrixB = [];
let rows = 3;
let cols = 3;

// Initialize the calculator
document.addEventListener('DOMContentLoaded', function() {
    initializeCalculator();
    setupEventListeners();
});

function initializeCalculator() {
    createMatrixInputs('matrixA', rows, cols);
    createMatrixInputs('matrixB', rows, cols);
    updateOperationDisplay();
}

function setupEventListeners() {
    // Operation buttons
    document.querySelectorAll('.op-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.op-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentOperation = this.dataset.operation;
            updateOperationDisplay();
        });
    });

    // Size controls
    document.getElementById('updateSize').addEventListener('click', updateMatrixSize);
    document.getElementById('rows').addEventListener('change', updateMatrixSize);
    document.getElementById('cols').addEventListener('change', updateMatrixSize);

    // Calculate button
    document.getElementById('calculateBtn').addEventListener('click', performCalculation);
}

function updateOperationDisplay() {
    const matrixBContainer = document.getElementById('matrixBContainer');
    
    switch(currentOperation) {
        case 'determinant':
        case 'inverse':
        case 'transpose':
            matrixBContainer.style.display = 'none';
            break;
        default:
            matrixBContainer.style.display = 'block';
    }
}

function createMatrixInputs(containerId, rows, cols) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    
    for (let i = 0; i < rows * cols; i++) {
        const input = document.createElement('input');
        input.type = 'number';
        input.className = 'matrix-cell';
        input.step = 'any';
        input.value = Math.floor(Math.random() * 10) - 5; // Random values for demo
        input.addEventListener('input', validateInput);
        container.appendChild(input);
    }
}

function validateInput(event) {
    // Allow empty input or valid numbers
    if (event.target.value === '' || isNaN(event.target.value)) {
        event.target.value = '';
    }
}

function updateMatrixSize() {
    rows = parseInt(document.getElementById('rows').value);
    cols = parseInt(document.getElementById('cols').value);
    
    if (rows < 1 || rows > 5 || cols < 1 || cols > 5) {
        alert('Ukuran matriks harus antara 1x1 dan 5x5');
        return;
    }
    
    createMatrixInputs('matrixA', rows, cols);
    
    if (currentOperation !== 'determinant' && currentOperation !== 'inverse' && currentOperation !== 'transpose') {
        createMatrixInputs('matrixB', rows, cols);
    }
}

function getMatrixValues(containerId) {
    const inputs = document.querySelectorAll(`#${containerId} .matrix-cell`);
    const matrix = [];
    
    for (let i = 0; i < rows; i++) {
        const row = [];
        for (let j = 0; j < cols; j++) {
            const value = parseFloat(inputs[i * cols + j].value) || 0;
            row.push(value);
        }
        matrix.push(row);
    }
    
    return matrix;
}

function displayMatrix(matrix, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    if (!matrix || matrix.length === 0) {
        container.innerHTML = '<p>Tidak ada hasil</p>';
        return;
    }
    
    const rows = matrix.length;
    const cols = matrix[0].length;
    
    container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    
    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            const div = document.createElement('div');
            div.className = 'matrix-cell';
            div.textContent = matrix[i][j].toFixed(2);
            container.appendChild(div);
        }
    }
}

function performCalculation() {
    matrixA = getMatrixValues('matrixA');
    
    if (currentOperation !== 'determinant' && currentOperation !== 'inverse' && currentOperation !== 'transpose') {
        matrixB = getMatrixValues('matrixB');
    }
    
    let result;
    let resultText = '';
    
    try {
        switch(currentOperation) {
            case 'add':
                result = addMatrices(matrixA, matrixB);
                resultText = 'Hasil penjumlahan matriks A dan B';
                break;
            case 'subtract':
                result = subtractMatrices(matrixA, matrixB);
                resultText = 'Hasil pengurangan matriks A dan B';
                break;
            case 'multiply':
                result = multiplyMatrices(matrixA, matrixB);
                resultText = 'Hasil perkalian matriks A dan B';
                break;
            case 'determinant':
                result = calculateDeterminant(matrixA);
                resultText = `Determinan matriks A = ${result}`;
                displayMatrix([[result]], 'resultMatrix');
                break;
            case 'inverse':
                result = calculateInverse(matrixA);
                resultText = 'Invers matriks A';
                break;
            case 'transpose':
                result = transposeMatrix(matrixA);
                resultText = 'Transpose matriks A';
                break;
        }
        
        if (currentOperation !== 'determinant') {
            displayMatrix(result, 'resultMatrix');
        }
        
        document.getElementById('resultText').textContent = resultText;
        document.getElementById('resultContainer').classList.add('show');
        
    } catch (error) {
        alert(`Error: ${error.message}`);
    }
}

// Matrix operations
function addMatrices(a, b) {
    if (a.length !== b.length || a[0].length !== b[0].length) {
        throw new Error('Ukuran matriks tidak sama untuk penjumlahan');
    }
    
    return a.map((row, i) => row.map((val, j) => val + b[i][j]));
}

function subtractMatrices(a, b) {
    if (a.length !== b.length || a[0].length !== b[0].length) {
        throw new Error('Ukuran matriks tidak sama untuk pengurangan');
    }
    
    return a.map((row, i) => row.map((val, j) => val - b[i][j]));
}

function multiplyMatrices(a, b) {
    if (a[0].length !== b.length) {
        throw new Error('Jumlah kolom matriks A harus sama dengan jumlah baris matriks B');
    }
    
    const result = [];
    for (let i = 0; i < a.length; i++) {
        const row = [];
        for (let j = 0; j < b[0].length; j++) {
            let sum = 0;
            for (let k = 0; k < a[0].length; k++) {
                sum += a[i][k] * b[k][j];
            }
            row.push(sum);
        }
        result.push(row);
    }
    return result;
}

function calculateDeterminant(matrix) {
    if (matrix.length !== matrix[0].length) {
        throw new Error('Matriks harus berbentuk persegi untuk menghitung determinan');
    }
    
    const n = matrix.length;
    
    if (n === 1) return matrix[0][0];
    if (n === 2) return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
    
    // For 3x3 and larger matrices using Laplace expansion
    let det = 0;
    for (let i = 0; i < n; i++) {
        det += matrix[0][i] * cofactor(matrix, 0, i);
    }
    return det;
}

function cofactor(matrix, row, col) {
    const subMatrix = [];
    for (let i = 0; i < matrix.length; i++) {
        if (i === row) continue;
        const newRow = [];
        for (let j = 0; j < matrix[0].length; j++) {
            if (j === col) continue;
            newRow.push(matrix[i][j]);
        }
        subMatrix.push(newRow);
    }
    return ((row + col) % 2 === 0 ? 1 : -1) * calculateDeterminant(subMatrix);
}

function calculateInverse(matrix) {
    const det = calculateDeterminant(matrix);
    if (Math.abs(det) < 1e-10) {
        throw new Error('Matriks singular, tidak memiliki invers');
    }
    
    if (matrix.length === 2) {
        return [
            [matrix[1][1] / det, -matrix[0][1] / det],
            [-matrix[1][0] / det, matrix[0][0] / det]
        ];
    }
    
    // For 3x3 matrices
    if (matrix.length === 3) {
        const adj = [];
        for (let i = 0; i < 3; i++) {
            const row = [];
            for (let j = 0; j < 3; j++) {
                row.push(cofactor(matrix, j, i));
            }
            adj.push(row);
        }
        
        return adj.map(row => row.map(val => val / det));
    }
    
    throw new Error('Invers untuk matriks berukuran lebih dari 3x3 belum diimplementasikan');
}

function transposeMatrix(matrix) {
    const result = [];
    for (let i = 0; i < matrix[0].length; i++) {
        const row = [];
        for (let j = 0; j < matrix.length; j++) {
            row.push(matrix[j][i]);
        }
        result.push(row);
    }
    return result;
}

// Utility functions
function formatMatrix(matrix) {
    return matrix.map(row => row.map(val => val.toFixed(2))).join('\n');
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.key === 'Enter') {
        performCalculation();
    }
});
