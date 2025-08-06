// Field options
const fields = [
    { name: "Age", type: "number" },
    { name: "Gender", type: "select", options: ["Male", "Female"] },
    { name: "Urban_Rural", type: "select", options: ["Urban", "Rural"] },
    "Memory_Loss", "Tremors", "Muscle_Weakness", 
    "Muscle_Rigidity", "Speech_Difficulties", 
    "Behavioral_Changes", "Family_History", 
    "Smoking", "Physical_Activity", 
    "Occupational_Hazards", "Problem_Solving_Ability", 
    "Reaction_time_level", "Sleep_Duration", 
    "Sleep_Disturbances", "Dietary_Habits", 
    "Vitamin_Deficiencies", "Comorbidities", 
    "Cardiovascular_Health", "Stress_Levels", 
    "Depression_Anxiety_History", "Alcohol_Consumption", 
    "Drug_Use", "Neuroprotective_Treatments", 
    "Social_Isolation", "brady_kinesia", 
    "postural_instability", "Constipation"
];

const formContainer = document.getElementById("fieldsContainer");
const resultsChartCanvas = document.getElementById("resultsChart");

// Generate input fields dynamically
fields.forEach(field => {
    const div = document.createElement("div");
    div.className = "form-group";

    if (typeof field === "string") {
        const label = document.createElement("label");
        label.textContent = field;
        div.appendChild(label);

        const select = document.createElement("select");
        select.name = field;
        select.required = true;

        ["Yes", "No"].forEach(optionText => {
            const option = document.createElement("option");
            option.value = optionText;
            option.textContent = optionText;
            select.appendChild(option);
        });

        div.appendChild(select);
    } else {
        const label = document.createElement("label");
        label.textContent = field.name;
        div.appendChild(label);

        if (field.type === "number") {
            const input = document.createElement("input");
            input.type = "number";
            input.name = field.name;
            input.required = true;
            div.appendChild(input);
        } else if (field.type === "select") {
            const select = document.createElement("select");
            select.name = field.name;
            select.required = true;

            field.options.forEach(optionText => {
                const option = document.createElement("option");
                option.value = optionText;
                option.textContent = optionText;
                select.appendChild(option);
            });

            div.appendChild(select);
        }
    }

    formContainer.appendChild(div);
});

// Analyze form submission
document.getElementById("analysisForm").addEventListener("submit", async event => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const data = {};
    formData.forEach((value, key) => data[key] = value);

    try {
        const response = await fetch("http://127.0.0.1:5000/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        const result = await response.json();

        if (result.error) throw new Error(result.details);

        // Destroy existing chart before creating a new one
        if (window.chartInstance) {
            window.chartInstance.destroy();
        }

        // Display the chart
        const ctx = resultsChartCanvas.getContext("2d");
        window.chartInstance = new Chart(ctx, {
            type: "bar",
            data: {
                labels: Object.keys(result),
                datasets: [{
                    label: "Disease Probability (%)",
                    data: Object.values(result),
                    backgroundColor: "rgba(75, 192, 192, 0.2)",
                    borderColor: "rgba(75, 192, 192, 1)",
                    borderWidth: 1,
                    
                }],
            },
            options: {
                scales: {
                    y: { beginAtZero: true, max: 100 },
                },
            },
        });
        

        // Display results textually
        const resultText = Object.entries(result).map(([disease, probability]) =>
            `<p><strong>${disease}:</strong> ${probability}%</p>`
        ).join("");
        document.getElementById("resultText").innerHTML = resultText;

    } catch (error) {
        alert("An error occurred: " + error.message);
    }
});

// Function to print the current page
function printPage() {
    window.print();
}

// Function to save the page as a PDF (using browser's PDF print dialog)
function savePageAsPDF() {
    const printWindow = window.open('', '', 'width=800, height=600');
    printWindow.document.write(document.documentElement.outerHTML);
    printWindow.document.close();
    printWindow.print();
}
