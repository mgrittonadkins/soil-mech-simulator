
// ==========================================
// SECTION 1: DEFAULT VALUES
// ==========================================

// Store the starting values for the five sliders.
const defaults = {
    water: 2,
    depth: 5,
    moist: 18,
    sat: 20,
    load: 0
};

// Create a shortcut for finding HTML elements by ID.
const el = id => document.getElementById(id);

// Store the units for each slider.
const units = {
    water: 'm',
    depth: 'm',
    moist: 'kN/m³',
    sat: 'kN/m³',
    load: 'kPa'
};


// ==========================================
// SECTION 2: SOIL MECHANICS CALCULATIONS
// ==========================================

// Calculate the stresses at a specified depth.
function stresses(z, water, moist, sat, load) {

    // Calculate the thickness of moist soil above Point A.
    const hm = Math.min(z, water);

    // Calculate the thickness of saturated soil above Point A.
    // Math.max prevents negative thicknesses.
    const hs = Math.max(0, z - water);

    // Calculate total vertical stress.
    const total = moist * hm + sat * hs + load;

    // Calculate pore water pressure.
    const pore = 9.81 * hs;

    // Calculate effective vertical stress.
    const effective = total - pore;

    // Return all calculated values.
    return {
        hm,
        hs,
        total,
        pore,
        effective
    };
}


// ==========================================
// SECTION 3: READ AND UPDATE THE SLIDERS
// ==========================================

// Update the entire simulator whenever an input changes.
function update() {

    // Create an empty object to store the slider values.
    const v = {};

    // Repeat for all five sliders.
    for (const key in defaults) {

        // Read the slider value and convert it into a number.
        v[key] = Number(el(key).value);

        // Display the current slider value and its units.
        el(key + 'Value').textContent =
            v[key].toFixed(1) + ' ' + units[key];
    }

    // Separate the inputs into individual variables.
    const { water, depth, moist, sat, load } = v;

    // Calculate the stresses at Point A.
    const r = stresses(depth, water, moist, sat, load);

    // Display total stress rounded to two decimal places.
    el('total').textContent = r.total.toFixed(2);

    // Display pore water pressure.
    el('pore').textContent = r.pore.toFixed(2);

    // Display effective stress.
    el('effective').textContent = r.effective.toFixed(2);


// ==========================================
// SECTION 4: STEP-BY-STEP CALCULATIONS
// ==========================================

// Display the equations using parentheses.
el('work').innerHTML = `

    <h3>Step 1: Determine Soil Thicknesses</h3>

    <p>
        Moist soil thickness =
        ${r.hm.toFixed(2)} m
    </p>

    <p>
        Saturated soil thickness =
        ${r.hs.toFixed(2)} m
    </p>

    <h3>Step 2: Calculate Total Stress</h3>

    <p>
        σ = (γ<sub>m</sub>)(H<sub>m</sub>)
        + (γ<sub>sat</sub>)(H<sub>sat</sub>) + q
    </p>

    <p>
        σ = (${moist.toFixed(1)})(${r.hm.toFixed(2)})
        + (${sat.toFixed(1)})(${r.hs.toFixed(2)})
        + ${load}
    </p>

    <p>
        σ = ${r.total.toFixed(2)} kPa
    </p>

    <h3>Step 3: Calculate Pore Water Pressure</h3>

    <p>
        u = (γ<sub>w</sub>)(H<sub>sat</sub>)
    </p>

    <p>
        u = (9.81)(${r.hs.toFixed(2)})
    </p>

    <p>
        u = ${r.pore.toFixed(2)} kPa
    </p>

    <h3>Step 4: Calculate Effective Stress</h3>

    <p>
        σ′ = σ − u
    </p>

    <p>
        σ′ = ${r.total.toFixed(2)}
        − ${r.pore.toFixed(2)}
    </p>

    <p>
        σ′ = ${r.effective.toFixed(2)} kPa
    </p>
`;


    // ==========================================
    // SECTION 5: CONCEPTUAL EXPLANATION
    // ==========================================

    // Check whether Point A is below the water table.
    if (depth > water) {

        // Explain effective stress below the water table.
        el('explanation').textContent =
            'Point A is below the water table. ' +
            'Pore water supports part of the total stress. ' +
            'The remaining stress is carried by the soil skeleton.';

    } else {

        // Explain effective stress above the water table.
        el('explanation').textContent =
            'Point A is at or above the water table. ' +
            'When capillary suction is neglected, ' +
            'pore water pressure is zero and effective ' +
            'stress equals total stress.';
    }


    // ==========================================
    // SECTION 6: UPDATE THE SOIL DIAGRAM
    // ==========================================

    // The ground surface begins at SVG coordinate y = 42.
    // Each meter of soil represents 40 drawing units.

    // Calculate the vertical position of the water table.
    const wy = 42 + water * 40;

    // Calculate the vertical position of Point A.
    const py = 42 + depth * 40;

// Calculate the midpoint of the moist soil region.
const moistMid = (42 + wy) / 2;

// Calculate the midpoint of the saturated soil region.
const satMid = (wy + 282) / 2;

// Position the moist soil name.
el('moistSoilLabel').setAttribute('y', moistMid - 8);

// Position the moist unit weight.
el('moistGamma').setAttribute('y', moistMid + 9);

// Display the current moist unit weight.
el('moistGamma').textContent =
    'γ = ' + moist.toFixed(1) + ' kN/m³';

// Position the saturated soil name.
el('satSoilLabel').setAttribute('y', satMid - 8);

// Position the saturated unit weight.
el('satGamma').setAttribute('y', satMid + 9);

// Display the current saturated unit weight
// with "sat" written as a subscript.
el('satGamma').innerHTML =
    'γ<tspan baseline-shift="sub" font-size="9">sat</tspan>' +
    ' = ' + sat.toFixed(1) + ' kN/m³';

// Hide the moist soil labels if the region is too small.
el('moistSoilLabel').style.display =
    water < 0.5 ? 'none' : '';

// Hide the moist unit weight if the region is too small.
el('moistGamma').style.display =
    water < 0.5 ? 'none' : '';

// Hide the saturated soil labels if the region is too small.
el('satSoilLabel').style.display =
    6 - water < 0.5 ? 'none' : '';

// Hide the saturated unit weight if the region is too small.
el('satGamma').style.display =
    6 - water < 0.5 ? 'none' : '';

    // Move the top of the blue saturated soil rectangle.
    el('waterFill').setAttribute('y', wy);

    // Adjust the height of the saturated soil rectangle.
    el('waterFill').setAttribute('height', 282 - wy);

    // Move both ends of the water table line.
    el('waterLine').setAttribute('y1', wy);
    el('waterLine').setAttribute('y2', wy);

    // Move both ends of the Point A line.
    el('pointLine').setAttribute('y1', py);
    el('pointLine').setAttribute('y2', py);

    // Move the red circle representing Point A.
    el('point').setAttribute('cy', py);

    // Move the water table text label.
    el('waterText').setAttribute('y', wy - 5);

    // Display the current water table depth.
    el('waterText').textContent =
        'WT: ' + water.toFixed(1) + ' m';

    // Check if the water table and Point A are close.
    if (Math.abs(py - wy) < 18) {

        // Move the Point A label down to prevent overlap.
        el('pointText').setAttribute('y', py + 14);

    } else {

        // Keep the label next to Point A.
        el('pointText').setAttribute('y', py + 4);
    }

    // Display the current depth of Point A.
    el('pointText').textContent =
        'Point A: ' + depth.toFixed(1) + ' m';


    // ==========================================
    // SECTION 7: SURFACE SURCHARGE
    // ==========================================

    // Check whether a surface load is applied.
    if (load > 0) {

        // Display the surcharge value above the soil.
        el('loadText').textContent =
            'q = ' + load + ' kPa';

        // Draw five downward arrows representing the load.
        el('arrows').innerHTML =

            [65, 95, 125, 155, 185].map(x =>

                `<path
                    d="M${x} 19
                       v14
                       h-5
                       l5 8
                       5 -8
                       h-5 Z"
                />`

            ).join('');

    } else {

        // Remove the load label when no load is applied.
        el('loadText').textContent = '';

        // Remove the arrows.
        el('arrows').innerHTML = '';
    }

    // Update the stress distribution graph.
    drawGraph(v);
}


// ==========================================
// SECTION 8: STRESS DISTRIBUTION GRAPH
// ==========================================

// Create a graph of stress versus depth.
function drawGraph(v) {

    // Calculate the stresses at the bottom of the soil.
    const end = stresses(
        6,
        v.water,
        v.moist,
        v.sat,
        v.load
    );

    // Round the maximum stress up to the nearest 50 kPa.
    const max = Math.max(
        50,
        Math.ceil(end.total / 50) * 50
    );

    // Convert stress values into horizontal coordinates.
    const X = s => 65 + 550 * s / max;

    // Convert soil depths into vertical coordinates.
    const Y = z => 35 + 230 * z / 6;

    // Create an empty string to store the graph drawing.
    let g = '';


    // ------------------------------------------
    // DRAW HORIZONTAL GRIDLINES
    // ------------------------------------------

    // Repeat for every meter from 0 to 6.
    for (let i = 0; i <= 6; i++) {

        // Draw a horizontal line at each depth.
        g += `
            <path
                d="M65 ${Y(i)} H615"
                stroke="#dce4ea"
            />

            <text
                x="52"
                y="${Y(i) + 4}"
                text-anchor="end"
                font-size="12">
                ${i}
            </text>
        `;
    }


    // ------------------------------------------
    // DRAW VERTICAL GRIDLINES
    // ------------------------------------------

    // Create six evenly spaced stress labels.
    for (let i = 0; i <= 5; i++) {

        // Calculate the stress at this gridline.
        const s = max * i / 5;

        // Draw the vertical gridline and its label.
        g += `
            <path
                d="M${X(s)} 35 V265"
                stroke="#dce4ea"
            />

            <text
                x="${X(s)}"
                y="283"
                text-anchor="middle"
                font-size="12">
                ${s}
            </text>
        `;
    }


    // ------------------------------------------
    // DRAW THE GRAPH AXES
    // ------------------------------------------

    // Draw the vertical and horizontal axes.
    g += `
        <path
            d="M65 35 V265 H615"
            fill="none"
            stroke="#203344"
        />
    `;


    // ------------------------------------------
    // DETERMINE THE IMPORTANT DEPTHS
    // ------------------------------------------

    // The slope of the stress diagrams changes
    // at the water table.
    const depths = [0, v.water, 6];

    // Arrange the depths from smallest to largest.
    depths.sort((a, b) => a - b);


    // ------------------------------------------
    // DEFINE THE THREE STRESS DIAGRAMS
    // ------------------------------------------

    // Store each stress type, its color, and its name.
    const series = [

        // Total stress uses dark gray.
        ['total', '#34495e', 'Total stress'],

        // Pore water pressure uses blue.
        ['pore', '#2476a4', 'Pore pressure'],

        // Effective stress uses brown.
        ['effective', '#a56c32', 'Effective stress']
    ];


    // ------------------------------------------
    // DRAW THE THREE STRESS DIAGRAMS
    // ------------------------------------------

    // Repeat the drawing process for every stress type.
    series.forEach(([key, color, label], i) => {

        // Calculate the coordinates of the stress diagram.
        const points = depths.map(z => {

            // Calculate the stresses at the current depth.
            const r = stresses(
                z,
                v.water,
                v.moist,
                v.sat,
                v.load
            );

            // Convert the stress into a horizontal coordinate.
            const x = X(r[key]);

            // Convert the depth into a vertical coordinate.
            const y = Y(z);

            // Return the coordinate pair.
            return `${x},${y}`;

        }).join(' ');

        // Connect all the calculated points.
        g += `
            <polyline
                points="${points}"
                fill="none"
                stroke="${color}"
                stroke-width="3"
            />
        `;

        // Draw a colored line for the graph legend.
        g += `
            <line
                x1="${85 + i * 185}"
                x2="${105 + i * 185}"
                y1="15"
                y2="15"
                stroke="${color}"
                stroke-width="3"
            />
        `;

        // Display the name of the stress type.
        g += `
            <text
                x="${110 + i * 185}"
                y="19"
                font-size="12">
                ${label}
            </text>
        `;
    });


    // ------------------------------------------
    // MARK POINT A ON THE GRAPH
    // ------------------------------------------

    // Draw a red dashed line at the selected depth.
    g += `
        <path
            d="M65 ${Y(v.depth)} H615"
            stroke="#ac3838"
            stroke-width="1.5"
            stroke-dasharray="4 4"
        />
    `;


    // ------------------------------------------
    // LABEL THE GRAPH AXES
    // ------------------------------------------

    // Label the horizontal axis.
    g += `
        <text
            x="340"
            y="310"
            text-anchor="middle"
            font-size="12">
            Stress (kPa)
        </text>
    `;

    // Label the vertical axis.
    g += `
        <text
            transform="translate(15 150) rotate(-90)"
            text-anchor="middle"
            font-size="12">
            Depth (m)
        </text>
    `;

    // Insert the completed graph into the HTML.
    el('graph').innerHTML = g;
}


// ==========================================
// SECTION 9: RESET SIMULATOR
// ==========================================

// Restore the default slider values.
function reset(changes = {}) {

    // Repeat for each of the five sliders.
    for (const key in defaults) {

        // Use a scenario value if one is provided.
        // Otherwise, use the original default value.
        el(key).value = changes[key] ?? defaults[key];
    }

    // Update the entire website.
    update();
}


// ==========================================
// SECTION 10: CONNECT ALL FIVE SLIDERS
// ==========================================

// Repeat for every slider in the defaults object.
for (const key in defaults) {

    // Run the update function whenever a slider moves.
    el(key).addEventListener('input', update);
}


// ==========================================
// SECTION 11: CONNECT THE RESET BUTTON
// ==========================================

// Run the reset function when the reset button is clicked.
el('reset').addEventListener('click', () => {

    // Return all sliders to their original positions.
    reset();
});


// ==========================================
// SECTION 12: PRACTICE SCENARIOS
// ==========================================

// Store the input changes for the three scenarios.
const scenarios = {

    // Raise the water table to the ground surface.
    flood: {
        water: 0
    },

    // Lower the water table to 6 meters.
    dry: {
        water: 6
    },

    // Apply a 50 kPa construction surcharge.
    build: {
        load: 50
    }
};

// Find every practice scenario button in the HTML.
document.querySelectorAll('[data-scenario]').forEach(button => {

    // Detect when a practice scenario button is clicked.
    button.addEventListener('click', () => {

        // Determine which scenario was selected.
        const selected = button.dataset.scenario;

        // Reset the simulator using the scenario values.
        reset(scenarios[selected]);
    });
});


// ==========================================
// SECTION 13: SOIL DIAGRAM DEPTH LABELS
// ==========================================

// Generate seven depth labels from 0 to 6 meters.
el('ticks').innerHTML = Array.from(

    // Specify the number of labels.
    { length: 7 },

    // Create a line and text label for every depth.
    (_, i) => `

        <path
            d="M40 ${42 + i * 40} h8"
            stroke="#203344"
        />

        <text
            x="35"
            y="${46 + i * 40}"
            text-anchor="end"
            font-size="11">
            ${i} m
        </text>

    `

// Combine all the labels into one drawing.
).join('');


// ==========================================
// SECTION 14: START THE SIMULATOR
// ==========================================

// Run the update function when the website first opens.
update();


// ==========================================
// SECTION 15: WEBSITE NAVIGATION
// ==========================================

// Find the two navigation buttons.
const simulatorTab = el('simulatorTab');
const practiceTab = el('practiceTab');

// Find the two website pages.
const simulatorPage = el('simulatorPage');
const practicePage = el('practicePage');

// Open the simulator when its tab is clicked.
simulatorTab.addEventListener('click', () => {

    // Show the simulator.
    simulatorPage.hidden = false;

    // Hide the practice page.
    practicePage.hidden = true;

    // Highlight the simulator tab.
    simulatorTab.classList.add('active');

    // Remove the highlight from the practice tab.
    practiceTab.classList.remove('active');

});

// Open practice mode when its tab is clicked.
practiceTab.addEventListener('click', () => {

    // Hide the simulator.
    simulatorPage.hidden = true;

    // Show the practice page.
    practicePage.hidden = false;

    // Highlight the practice tab.
    practiceTab.classList.add('active');

    // Remove the highlight from the simulator tab.
    simulatorTab.classList.remove('active');

});

// ==========================================
// SECTION 16: PRACTICE PROBLEMS
// ==========================================

// Store the soil conditions for each problem.
const practiceProblems = [

    // Problem 1: Point A below the water table.
    {
        water: 2,
        depth: 5,
        moist: 18,
        sat: 20,
        load: 0
    },

    // Problem 2: Soil with a surface surcharge.
    {
        water: 1,
        depth: 4,
        moist: 17,
        sat: 21,
        load: 25
    },

    // Problem 3: Point A above the water table.
    {
        water: 5,
        depth: 3,
        moist: 19,
        sat: 22,
        load: 10
    },

    // Problem 4: Fully saturated soil.
    {
        water: 0,
        depth: 6,
        moist: 18,
        sat: 21,
        load: 50
    },

    // Problem 5: Point A at the water table.
    {
        water: 3,
        depth: 3,
        moist: 16,
        sat: 20,
        load: 15
    }

];

// Begin with the first problem.
let currentProblem = 0;

// Store the correct answers.
let practiceResults;

// ==========================================
// SECTION 17: PRACTICE DIAGRAM
// ==========================================

// Draw the soil conditions for the current problem.
function drawPracticeDiagram(p) {

    // Determine the water table position.
    const wy = 42 + (p.water * 40);

    // Determine the position of Point A.
    const py = 42 + (p.depth * 40);

    // Calculate the midpoint of the moist soil.
    const moistMid = (42 + wy) / 2;

    // Calculate the midpoint of the saturated soil.
    const satMid = (wy + 282) / 2;

    // Draw the moist and saturated soil regions.
    let drawing = `

        <rect x="50" y="42"
              width="155" height="240"
              fill="#c5a079"/>

        <rect x="50" y="${wy}"
              width="155" height="${282 - wy}"
              fill="#83afb8"/>

        <path d="M45 42 H210"
              stroke="#626b4b"
              stroke-width="3"/>

        <rect x="50" y="42"
              width="155" height="240"
              fill="none"
              stroke="#625a4a"/>

    `;

    // Create the depth labels from zero to six meters.
    for (let i = 0; i <= 6; i++) {

        // Calculate the vertical coordinate.
        const y = 42 + (i * 40);

        // Draw the depth marker and numerical value.
        drawing += `

            <path d="M40 ${y} H48"
                  stroke="#625a4a"/>

            <text x="35" y="${y + 4}"
                  text-anchor="end"
                  font-size="11"
                  fill="#625a4a">

                ${i} m

            </text>

        `;
    }

    // Display the moist unit weight if moist soil exists.
    if (p.water >= 0.5) {

        drawing += `

            <text x="128" y="${moistMid + 4}"
                  text-anchor="middle"
                  font-size="12"
                  font-weight="bold"
                  fill="#513b29">

                γ = ${p.moist} kN/m³

            </text>

        `;
    }

    // Display the saturated unit weight if saturated soil exists.
    if (6 - p.water >= 0.5) {

        drawing += `

            <text x="128" y="${satMid + 4}"
                  text-anchor="middle"
                  font-size="12"
                  font-weight="bold"
                  fill="#214e60">

                γ<tspan baseline-shift="sub"
                        font-size="9">sat</tspan>
                = ${p.sat} kN/m³

            </text>

        `;
    }

    // Position the Point A label to avoid overlapping text.
    const pointLabelY =
        Math.abs(py - wy) < 18 ? py + 14 : py + 4;

    // Draw the water table and Point A.
    drawing += `

        <line x1="48" x2="220"
              y1="${wy}" y2="${wy}"
              stroke="#357d91"
              stroke-width="2"
              stroke-dasharray="5 3"/>

        <text x="224" y="${wy - 5}"
              font-size="11"
              fill="#357d91">

            WT: ${p.water} m

        </text>

        <circle cx="128" cy="${py}"
                r="6"
                fill="#ad4933"
                stroke="white"/>

        <line x1="136" x2="220"
              y1="${py}" y2="${py}"
              stroke="#ad4933"
              stroke-dasharray="3 3"/>

        <text x="224" y="${pointLabelY}"
              font-size="11"
              fill="#ad4933">

            Point A: ${p.depth} m

        </text>

    `;

    // Draw loading arrows when a surcharge is applied.
    if (p.load > 0) {

        // Display the surcharge value.
        drawing += `

            <text x="128" y="13"
                  text-anchor="middle"
                  font-size="12"
                  fill="#94613f">

                q = ${p.load} kPa

            </text>

        `;

        // Draw five downward arrows.
        for (const x of [65, 95, 125, 155, 185]) {

            drawing += `

                <path d="M${x} 19
                         v14 h-5 l5 8
                         5 -8 h-5 Z"
                      fill="#94613f"/>

            `;
        }
    }

    // Display the completed practice diagram.
    el('practiceDiagram').innerHTML = drawing;
}

// ==========================================
// SECTION 18: LOAD PRACTICE PROBLEM
// ==========================================

// Load the selected practice problem.
function loadPracticeProblem() {

    // Retrieve the current problem.
    const p = practiceProblems[currentProblem];

    // Display the problem number.
    el('problemNumber').textContent =
        'Problem ' + (currentProblem + 1) +
        ' of ' + practiceProblems.length;

    // Display all given soil properties.
    el('problemData').innerHTML = `

        <p>Water table depth = ${p.water} m</p>

        <p>Depth of Point A = ${p.depth} m</p>

        <p>γ = ${p.moist} kN/m³</p>

        <p>γ<sub>sat</sub> = ${p.sat} kN/m³</p>

        <p>γ<sub>w</sub> = 9.81 kN/m³</p>

        <p>q = ${p.load} kPa</p>

    `;

    // Draw the diagram for the current problem.
    drawPracticeDiagram(p);

    // Use the existing soil mechanics function
    // to calculate the correct answers.
    practiceResults = stresses(
        p.depth,
        p.water,
        p.moist,
        p.sat,
        p.load
    );

    // Clear the student's previous answers.
    el('answerTotal').value = '';
    el('answerPore').value = '';
    el('answerEffective').value = '';

    // Clear the previous answer feedback.
    el('feedbackTotal').textContent = '';
    el('feedbackPore').textContent = '';
    el('feedbackEffective').textContent = '';

    // Clear the student's previous score.
    el('practiceScore').textContent = '';

    // Close the solution section.
    el('solutionDetails').open = false;

    // Create a shortcut for the calculated results.
    const r = practiceResults;

    // Generate the hidden step-by-step solution.
    el('practiceSolution').innerHTML = `

        <h3>Step 1: Determine Soil Thicknesses</h3>

        <p>H<sub>m</sub> = ${r.hm.toFixed(2)} m</p>

        <p>H<sub>sat</sub> = ${r.hs.toFixed(2)} m</p>


        <h3>Step 2: Total Stress</h3>

        <p>
            σ = (γ<sub>m</sub>)(H<sub>m</sub>)
            + (γ<sub>sat</sub>)(H<sub>sat</sub>) + q
        </p>

        <p>
            σ = (${p.moist})(${r.hm.toFixed(2)})
            + (${p.sat})(${r.hs.toFixed(2)})
            + ${p.load}
        </p>

        <p>σ = ${r.total.toFixed(2)} kPa</p>


        <h3>Step 3: Pore Water Pressure</h3>

        <p>u = (γ<sub>w</sub>)(H<sub>sat</sub>)</p>

        <p>u = (9.81)(${r.hs.toFixed(2)})</p>

        <p>u = ${r.pore.toFixed(2)} kPa</p>


        <h3>Step 4: Effective Stress</h3>

        <p>σ′ = σ − u</p>

        <p>
            σ′ = ${r.total.toFixed(2)}
            − ${r.pore.toFixed(2)}
        </p>

        <p>σ′ = ${r.effective.toFixed(2)} kPa</p>

    `;
}

// ==========================================
// SECTION 19: GRADE PRACTICE ANSWERS
// ==========================================

// Compare one student answer to the correct answer.
function gradeAnswer(inputID, feedbackID, correctAnswer) {

    // Read the student's answer.
    const input = el(inputID).value;

    // Find the feedback element.
    const feedback = el(feedbackID);

    // Check whether the student entered an answer.
    if (input.trim() === '') {

        feedback.textContent = 'Please enter an answer.';
        feedback.className = 'incorrect';

        return 0;
    }

    // Convert the student's answer into a number.
    const studentAnswer = Number(input);

    // Calculate the difference between the answers.
    const difference =
        Math.abs(studentAnswer - correctAnswer);

    // Allow a small difference due to rounding.
    if (difference <= 0.05) {

        // Display positive feedback.
        feedback.textContent = 'Correct!';
        feedback.className = 'correct';

        // Award one point.
        return 1;

    } else {

        // Tell the student to try again.
        feedback.textContent = 'Incorrect. Try again!';
        feedback.className = 'incorrect';

        // Award zero points.
        return 0;
    }
}


// Check all three answers when the button is clicked.
el('checkAnswers').addEventListener('click', () => {

    // Start the score at zero.
    let score = 0;

    // Grade total stress.
    score += gradeAnswer(
        'answerTotal',
        'feedbackTotal',
        practiceResults.total
    );

    // Grade pore water pressure.
    score += gradeAnswer(
        'answerPore',
        'feedbackPore',
        practiceResults.pore
    );

    // Grade effective stress.
    score += gradeAnswer(
        'answerEffective',
        'feedbackEffective',
        practiceResults.effective
    );

    // Display the final score.
    el('practiceScore').textContent =
        'Score: ' + score + ' / 3';

});

// ==========================================
// SECTION 20: NEXT PRACTICE PROBLEM
// ==========================================

// Detect when the Next Problem button is clicked.
el('nextProblem').addEventListener('click', () => {

    // Move to the next problem.
    currentProblem++;

    // Return to the first problem after the last one.
    if (currentProblem >= practiceProblems.length) {

        currentProblem = 0;
    }

    // Load the new practice problem.
    loadPracticeProblem();

});


// ==========================================
// SECTION 21: START PRACTICE MODE
// ==========================================

// Prepare the first practice problem.
loadPracticeProblem();
