const variableNames = ["x", "y", "z", "w", "v"];


/* ==============================
   CREATE MATRIX
============================== */

function createMatrix() {

    const n = parseInt(
        document.getElementById("size").value
    );


    const matrixArea =
        document.getElementById("matrixArea");


    const guessArea =
        document.getElementById("guessArea");


    let matrixHTML = `

        <div class="matrix-layout">

            <div class="matrix-panel">

                <div class="matrix-panel-title">
                    Matrix A
                </div>

                <div class="matrix-wrapper">

                    <table class="matrix">

                        <tr>
    `;


    for (let j = 0; j < n; j++) {

        matrixHTML += `

                            <th class="matrix-label">
                                ${variableNames[j]}
                            </th>

                        `;
    }


    matrixHTML += `

                        </tr>
    `;


    for (let i = 0; i < n; i++) {

        matrixHTML += `<tr>`;


        for (let j = 0; j < n; j++) {

            matrixHTML += `

                    <td>

                        <input
                            type="number"
                            id="a-${i}-${j}"
                            value="${i === j ? 10 : 0}"
                        >

                    </td>

                `;
        }


        matrixHTML += `</tr>`;
    }


    matrixHTML += `

                    </table>

                </div>

            </div>

            <div class="matrix-panel">

                <div class="matrix-panel-title">
                    Matrix B
                </div>

                <div class="matrix-wrapper">

                    <table class="vector-table">
    `;


    for (let i = 0; i < n; i++) {

        matrixHTML += `

                        <tr>
                            <td>
                                <input
                                    type="number"
                                    id="b-${i}"
                                    value="0"
                                >
                            </td>
                        </tr>

                    `;
    }


    matrixHTML += `

                    </table>

                </div>

            </div>

        </div>
    `;


    matrixArea.innerHTML = matrixHTML;


    /* INITIAL GUESS */

    let guessHTML = `

        <div class="guess-container">
    `;


    for (let i = 0; i < n; i++) {

        guessHTML += `

            <div class="guess-box">

                <label>
                    ${variableNames[i]}
                </label>

                <input
                    type="number"
                    id="guess-${i}"
                    value="0"
                >

            </div>

        `;
    }


    guessHTML += `</div>`;


    guessArea.innerHTML = guessHTML;
}


/* ==============================
   SHOW ERROR
============================== */

function showError(message) {

    const errorBox =
        document.getElementById("errorBox");


    errorBox.innerHTML = "⚠ " + message;


    errorBox.classList.remove("hidden");


    document.getElementById(
        "resultSection"
    ).classList.add("hidden");
}


/* ==============================
   HIDE ERROR
============================== */

function hideError() {

    document.getElementById(
        "errorBox"
    ).classList.add("hidden");
}


/* ==============================
   CHECK DIAGONAL DOMINANCE
============================== */

function isDiagonallyDominant(A) {

    const n = A.length;


    for (let i = 0; i < n; i++) {

        let diagonal =
            Math.abs(A[i][i]);


        let others = 0;


        for (let j = 0; j < n; j++) {

            if (i !== j) {

                others +=
                    Math.abs(A[i][j]);
            }
        }


        if (diagonal < others) {

            return false;
        }
    }


    return true;
}


/* ==============================
   SOLVE GAUSS-SEIDEL
============================== */

function solveGaussSeidel() {

    hideError();


    const n =
        parseInt(
            document.getElementById("size").value
        );


    const tolerance =
        parseFloat(
            document.getElementById("tolerance").value
        );


    const maxIterationsElement =
        document.getElementById("maxIterations");

    const maxIterations =
        maxIterationsElement
            ? parseInt(maxIterationsElement.value)
            : 1000;


    /* VALIDATE SETTINGS */

    if (
        isNaN(tolerance) ||
        tolerance <= 0
    ) {

        showError(
            "Tolerance must be greater than zero."
        );

        return;
    }


    if (!isNaN(maxIterations) && maxIterations <= 0) {

        showError(
            "Maximum iterations must be greater than zero."
        );

        return;
    }


    const effectiveMaxIterations =
        isNaN(maxIterations) ? 1000 : maxIterations;


    let A = [];

    let b = [];

    let x = [];


    /* ==========================
       READ MATRIX
    ========================== */

    for (let i = 0; i < n; i++) {

        A[i] = [];


        for (let j = 0; j < n; j++) {

            const element =
                document.getElementById(
                    `a-${i}-${j}`
                );


            const value =
                parseFloat(element.value);


            if (isNaN(value)) {

                showError(
                    `Invalid matrix value at row ${i + 1}, column ${j + 1}.`
                );

                return;
            }


            A[i][j] = value;
        }


        const rhs =
            parseFloat(
                document.getElementById(
                    `b-${i}`
                ).value
            );


        if (isNaN(rhs)) {

            showError(
                `Invalid RHS value at row ${i + 1}.`
            );

            return;
        }


        b[i] = rhs;
    }


    /* ==========================
       CHECK ZERO DIAGONAL
    ========================== */

    for (let i = 0; i < n; i++) {

        if (A[i][i] === 0) {

            showError(
                `Cannot solve: diagonal element at row ${i + 1} is zero. Re-arrange the equations or enter a non-zero diagonal.`
            );

            return;
        }
    }


    /* ==========================
       READ INITIAL GUESS
    ========================== */

    for (let i = 0; i < n; i++) {

        const guess =
            parseFloat(
                document.getElementById(
                    `guess-${i}`
                ).value
            );


        if (isNaN(guess)) {

            showError(
                `Please enter an initial guess for ${variableNames[i]}.`
            );

            return;
        }


        x[i] = guess;
    }


    /* ==========================
       CHECK DIAGONAL DOMINANCE
    ========================== */

    const dominant =
        isDiagonallyDominant(A);


    /*
       IMPORTANT:

       A system does NOT have to be
       diagonally dominant for Gauss-Seidel
       to converge.

       Therefore we DON'T reject it.

       Instead, we warn the user.
    */

    let warning = "";


    if (!dominant) {

        warning = `
            <div class="error-box"
                 style="display:block; margin-top:15px;">

                ⚠ The matrix is not diagonally dominant.
                Gauss-Seidel may not converge for this system.

            </div>
        `;
    }


    /* ==========================
       GAUSS-SEIDEL ITERATION
    ========================== */

    let iterations = [];

    let converged = false;


    for (
        let iteration = 1;
        iteration <= effectiveMaxIterations;
        iteration++
    ) {

        let oldX = [...x];


        for (let i = 0; i < n; i++) {

            let sum = 0;


            for (let j = 0; j < n; j++) {

                if (j !== i) {

                    /*
                       Gauss-Seidel uses the
                       newest available value.
                    */

                    sum +=
                        A[i][j] * x[j];
                }
            }


            x[i] =
                (b[i] - sum) /
                A[i][i];
        }


        /* CALCULATE ERROR */

        let error = 0;


        for (let i = 0; i < n; i++) {

            const difference =
                Math.abs(
                    x[i] - oldX[i]
                );


            if (difference > error) {

                error = difference;
            }
        }


        iterations.push({

            number: iteration,

            values: [...x],

            error: error

        });


        if (error < tolerance) {

            converged = true;

            break;
        }
    }


    /* ==========================
       DISPLAY RESULT
    ========================== */

    displayResults(
        x,
        iterations,
        converged,
        tolerance,
        warning
    );
}


/* ==============================
   DISPLAY RESULTS
============================== */

function displayResults(
    x,
    iterations,
    converged,
    tolerance,
    warning
) {

    const result =
        document.getElementById("result");


    let html = `

        <div class="result-card">

            <div class="converged">

                ${
                    converged
                    ? "✓ CONVERGED SUCCESSFULLY"
                    : "⚠ MAXIMUM ITERATIONS REACHED"
                }

            </div>

            ${warning}

            <div class="final-values">
    `;


    /* FINAL VALUES */

    x.forEach((value, index) => {

        html += `

            <div class="solution-value">

                <div class="variable">
                    ${variableNames[index].toUpperCase()}
                </div>

                <div class="number">
                    ${value.toFixed(6)}
                </div>

            </div>

        `;
    });


    html += `

            </div>


            <div class="iteration-title">

                ITERATION HISTORY

            </div>


            <div class="table-wrapper">

                <table class="iteration-table">

                    <tr>

                        <th>
                            ITER.
                        </th>
    `;


    x.forEach((value, index) => {

        html += `

            <th>
                ${variableNames[index].toUpperCase()}
            </th>

        `;
    });


    html += `

                        <th>
                            ERROR
                        </th>

                    </tr>
    `;


    /* ITERATION DATA */

    iterations.forEach(iteration => {

        html += `

            <tr>

                <td>
                    ${iteration.number}
                </td>
        `;


        iteration.values.forEach(value => {

            html += `

                <td>
                    ${value.toFixed(6)}
                </td>

            `;
        });


        html += `

                <td>
                    ${iteration.error.toExponential(3)}
                </td>

            </tr>

        `;
    });


    html += `

                </table>

            </div>

        </div>

        <p style="
            color:#777;
            font-size:10px;
            margin-top:10px;
        ">

            Tolerance: ${tolerance}
            • Iterations: ${iterations.length}

        </p>

    `;


    result.innerHTML = html;


    document.getElementById(
        "resultSection"
    ).classList.remove("hidden");
}


/* ==============================
   RESET
============================== */

function clearAll() {

    document.getElementById(
        "matrixArea"
    ).innerHTML = "";


    document.getElementById(
        "guessArea"
    ).innerHTML = "";


    document.getElementById(
        "result"
    ).innerHTML = "";


    document.getElementById(
        "resultSection"
    ).classList.add("hidden");


    hideError();


    document.getElementById(
        "size"
    ).value = 3;


    document.getElementById(
        "tolerance"
    ).value = 0.0001;


    const maxIterationField =
        document.getElementById("maxIterations");

    if (maxIterationField) {

        maxIterationField.value = 100;
    }


    createMatrix();
}


/* ==============================
   START
============================== */

window.onload = function () {

    createMatrix();

};
