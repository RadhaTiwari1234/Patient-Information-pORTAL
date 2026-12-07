
const defaultPatients = [
    {
        id: "P101",
        name: "Aarav Sharma",
        age: 25,
        gender: "Male",
        visit: "07 Dec 2026"
    },
    {
        id: "P102",
        name: "Priya Patel",
        age: 30,
        gender: "Female",
        visit: "06 Dec 2026"
    },
    {
        id: "P103",
        name: "Rohan Mehta",
        age: 22,
        gender: "Male",
        visit: "05 Dec 2026"
    },
    {
        id: "P104",
        name: "Ananya Shah",
        age: 28,
        gender: "Female",
        visit: "04 Dec 2026"
    }
];

// Load saved records
let patients;

try {
    const savedPatients = localStorage.getItem("patients");
    patients = savedPatients
        ? JSON.parse(savedPatients)
        : defaultPatients;
} catch {
    patients = defaultPatients;
}

function savePatients() {
    localStorage.setItem("patients", JSON.stringify(patients));
}

// Update dashboard statistics
function updateStats() {
    document.getElementById("totalPatients").textContent =
        patients.length;

    document.getElementById("malePatients").textContent =
        patients.filter(p => p.gender === "Male").length;

    document.getElementById("femalePatients").textContent =
        patients.filter(p => p.gender === "Female").length;
}

// Display patient records
function displayPatients(data) {
    const patientList = document.getElementById("patientList");
    const noResults = document.getElementById("noResults");

    patientList.innerHTML = "";

    if (data.length === 0) {
        noResults.textContent = "No patient records found.";
        return;
    }

    noResults.textContent = "";

    data.forEach(patient => {
        const card = document.createElement("div");
        card.className = "patient-card";

        const heading = document.createElement("h3");
        heading.textContent = patient.name;
        card.appendChild(heading);

        const details = [
            ["Patient ID", patient.id],
            ["Age", patient.age],
            ["Gender", patient.gender],
            ["Last Visit", patient.visit]
        ];

        details.forEach(([label, value]) => {
            const paragraph = document.createElement("p");
            const strong = document.createElement("strong");

            strong.textContent = label + ": ";
            paragraph.appendChild(strong);
            paragraph.appendChild(document.createTextNode(value));

            card.appendChild(paragraph);
        });

        const viewButton = createButton("View Details", "view", patient.id);
        const editButton = createButton("Edit", "edit", patient.id);
        const deleteButton = createButton("Delete", "delete", patient.id);

        card.append(viewButton, editButton, deleteButton);
        patientList.appendChild(card);
    });
}

// Create action buttons
function createButton(label, action, id) {
    const button = document.createElement("button");

    button.textContent = label;
    button.dataset.action = action;
    button.dataset.id = id;

    return button;
}

// Handle patient card actions
document.getElementById("patientList").addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "view") viewPatientDetails(id);
    if (action === "edit") editPatient(id);
    if (action === "delete") deletePatient(id);
});

// Search patients
function searchPatients() {
    const value = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const filtered = patients.filter(patient =>
        patient.name.toLowerCase().includes(value) ||
        patient.id.toLowerCase().includes(value)
    );

    displayPatients(filtered);
}

// Show all patients
function showPatients() {
    document.getElementById("searchInput").value = "";
    displayPatients(patients);
}

// View patient details
function viewPatientDetails(id) {
    const patient = patients.find(p => p.id === id);
    if (!patient) return;

    const oldModal = document.getElementById("patientModal");
    if (oldModal) oldModal.remove();

    const modal = document.createElement("div");
    modal.id = "patientModal";
    modal.className = "modal";

    const content = document.createElement("div");
    content.className = "modal-content";

    const close = document.createElement("span");
    close.className = "close-btn";
    close.textContent = "×";
    close.onclick = closePatientDetails;

    const heading = document.createElement("h2");
    heading.textContent = "Patient Details";

    content.append(close, heading);

    [
        ["Name", patient.name],
        ["ID", patient.id],
        ["Age", patient.age],
        ["Gender", patient.gender],
        ["Last Visit", patient.visit]
    ].forEach(([label, value]) => {
        const paragraph = document.createElement("p");
        const strong = document.createElement("strong");

        strong.textContent = label + ": ";
        paragraph.append(strong, document.createTextNode(value));

        content.appendChild(paragraph);
    });

    const closeButton = document.createElement("button");
    closeButton.className = "primary-btn";
    closeButton.textContent = "Close";
    closeButton.onclick = closePatientDetails;

    content.appendChild(closeButton);
    modal.appendChild(content);
    document.body.appendChild(modal);

    modal.addEventListener("click", function(event) {
        if (event.target === modal) closePatientDetails();
    });
}

// Close patient details
function closePatientDetails() {
    const modal = document.getElementById("patientModal");
    if (modal) modal.remove();
}

// Edit patient
function editPatient(id) {
    const patient = patients.find(p => p.id === id);
    if (!patient) return;

    const name = prompt("Enter patient name:", patient.name);
    if (name === null) return;

    const ageText = prompt("Enter patient age:", patient.age);
    if (ageText === null) return;

    const cleanName = name.trim();
    const age = Number(ageText);

    if (!cleanName || !Number.isInteger(age) || age < 1 || age > 120) {
        alert("Please enter a valid name and age.");
        return;
    }

    patient.name = cleanName;
    patient.age = age;

    savePatients();
    updateStats();
    showPatients();

    alert("Patient updated successfully!");
}

// Delete patient
function deletePatient(id) {
    const patient = patients.find(p => p.id === id);
    if (!patient) return;

    const confirmDelete = confirm(
        "Are you sure you want to delete " + patient.name + "?"
    );

    if (!confirmDelete) return;

    patients = patients.filter(p => p.id !== id);

    savePatients();
    updateStats();
    showPatients();

    alert("Patient deleted successfully!");
}

// Add new patient
document.getElementById("patientForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("patientName").value.trim();
    const age = Number(document.getElementById("patientAge").value);
    const gender = document.getElementById("patientGender").value;

    if (!name || !Number.isInteger(age) || age < 1 || age > 120 || !gender) {
        alert("Please enter valid patient information.");
        return;
    }

    const newPatient = {
        id: "P" + Date.now(),
        name: name,
        age: age,
        gender: gender,
        visit: new Date().toLocaleDateString("en-GB")
    };

    patients.push(newPatient);

    savePatients();
    updateStats();
    showPatients();

    document.getElementById("patientForm").reset();

    alert("Patient added successfully!");
});

// Search while typing
document.getElementById("searchInput").addEventListener("input", searchPatients);

// Save default records on first visit
if (!localStorage.getItem("patients")) {
    savePatients();
}

// Initialize website
updateStats();
showPatients();

// Download Patient Records as CSV

function exportPatients() {

    if (patients.length === 0) {
        alert("No patient records available.");
        return;
    }

    const headers = [
        "Patient ID",
        "Patient Name",
        "Age",
        "Gender",
        "Last Visit"
    ];

    const rows = patients.map(patient => [
        patient.id,
        patient.name,
        patient.age,
        patient.gender,
        patient.visit
    ]);

    function escapeCSV(value) {
        return '"' + String(value).replace(/"/g, '""') + '"';
    }

    const csvContent = [
        headers,
        ...rows
    ].map(row => row.map(escapeCSV).join(",")).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Patient_Records.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    alert("Patient records downloaded successfully!");
}
