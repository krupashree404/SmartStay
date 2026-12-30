// =====================================
// SMARTSTAY - DASHBOARD JAVASCRIPT
// =====================================

// REVENUE CHART

const revenueCanvas = document.getElementById("revenueChart");

new Chart(revenueCanvas, {
    type: "line",

    data: {
        labels: [
            "July",
            "August",
            "September",
            "October",
            "November",
            "December"
        ],

        datasets: [{
            label: "Monthly Revenue (₹)",
            data: [320000, 350000, 390000, 370000, 430000, 480000],

            borderColor: "#5869e8",
            backgroundColor: "rgba(88, 105, 232, 0.12)",
            borderWidth: 3,
            fill: true,
            tension: 0.4,

            pointBackgroundColor: "#5869e8",
            pointRadius: 5
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                display: true
            }
        },

        scales: {
            y: {
                beginAtZero: true
            }
        }
    }
});


// ROOM OCCUPANCY CHART

const occupancyCanvas = document.getElementById("occupancyChart");

new Chart(occupancyCanvas, {
    type: "doughnut",

    data: {
        labels: [
            "Occupied",
            "Vacant"
        ],

        datasets: [{
            data: [96, 24],

            backgroundColor: [
                "#5869e8",
                "#e5e9f5"
            ],

            borderWidth: 0,
            hoverOffset: 8
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
            legend: {
                position: "bottom"
            }
        },

        cutout: "70%"
    }
});

console.log("SmartStay Dashboard Loaded Successfully!");
// ======================================
// SMARTSTAY - TENANT MANAGEMENT
// ======================================

let tenants = JSON.parse(localStorage.getItem("smartStayTenants")) || [
    {
        id: 1,
        name: "Rahul Sharma",
        phone: "9876543210",
        room: "101",
        rent: 5000
    }
];
if(tenants.length>0){
    localStorage.setItem("smartStayTenants",JSON.stringify(tenants));
}
let editingTenantId = null;

const tenantModal = document.getElementById("tenantModal");
const tenantForm = document.getElementById("tenantForm");
const tenantTableBody = document.getElementById("tenantTableBody");
const addTenantBtn = document.getElementById("addTenantBtn");
const closeModal = document.getElementById("closeModal");
const searchTenant = document.getElementById("searchTenant");

// Save records
function saveTenants() {
    localStorage.setItem(
        "smartStayTenants",
        JSON.stringify(tenants)
    );
}

// Display tenants
function displayTenants(list = tenants) {

    tenantTableBody.innerHTML = "";

    if (list.length === 0) {
        tenantTableBody.innerHTML = `
            <tr>
                <td colspan="5">No tenants found.</td>
            </tr>
        `;
        return;
    }

    list.forEach(tenant => {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = tenant.name;

        const phoneCell = document.createElement("td");
        phoneCell.textContent = tenant.phone;

        const roomCell = document.createElement("td");
        roomCell.textContent = tenant.room;

        const rentCell = document.createElement("td");
        rentCell.textContent = "₹" + Number(tenant.rent).toLocaleString("en-IN");

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editTenant(tenant.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteTenant(tenant.id));

        actionCell.append(editButton, deleteButton);

        row.append(
            nameCell,
            phoneCell,
            roomCell,
            rentCell,
            actionCell
        );

        tenantTableBody.appendChild(row);
    });
}

// Open add tenant modal
addTenantBtn.addEventListener("click", () => {

    editingTenantId = null;

    tenantForm.reset();

    document.getElementById("modalTitle").textContent =
        "Add New Tenant";

    tenantModal.style.display = "flex";
});

// Close modal
closeModal.addEventListener("click", () => {
    tenantModal.style.display = "none";
});

// Close when clicking outside
tenantModal.addEventListener("click", (event) => {
    if (event.target === tenantModal) {
        tenantModal.style.display = "none";
    }
});

// Add or update tenant
tenantForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const name = document.getElementById("tenantName").value.trim();
    const phone = document.getElementById("tenantPhone").value.trim();
    const room = document.getElementById("tenantRoom").value.trim();
    const rent = Number(document.getElementById("tenantRent").value);

    if (!name || !room || !/^\d{10}$/.test(phone) || rent <= 0) {
        alert("Please enter valid tenant details.");
        return;
    }

    const roomAlreadyUsed = tenants.some(tenant =>
        tenant.room.toLowerCase() === room.toLowerCase() &&
        tenant.id !== editingTenantId
    );

    if (roomAlreadyUsed) {
        alert("This room is already assigned to another tenant.");
        return;
    }

    if (editingTenantId !== null) {

        tenants = tenants.map(tenant =>
            tenant.id === editingTenantId
                ? { ...tenant, name, phone, room, rent }
                : tenant
        );

        alert("Tenant updated successfully!");

    } else {

        const newTenant = {
            id: Date.now(),
            name,
            phone,
            room,
            rent
        };

        tenants.push(newTenant);

        alert("Tenant added successfully!");
    }

    saveTenants();
    displayTenants();

    tenantModal.style.display = "none";
    tenantForm.reset();
    editingTenantId = null;
});

// Edit tenant
function editTenant(id) {

    const tenant = tenants.find(item => item.id === id);

    if (!tenant) return;

    editingTenantId = id;

    document.getElementById("tenantName").value = tenant.name;
    document.getElementById("tenantPhone").value = tenant.phone;
    document.getElementById("tenantRoom").value = tenant.room;
    document.getElementById("tenantRent").value = tenant.rent;

    document.getElementById("modalTitle").textContent =
        "Edit Tenant";

    tenantModal.style.display = "flex";
}

// Delete tenant
function deleteTenant(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this tenant?"
    );

    if (!confirmDelete) return;

    tenants = tenants.filter(tenant => tenant.id !== id);

    saveTenants();
    displayTenants();

    alert("Tenant deleted successfully!");
}

// Search tenants
searchTenant.addEventListener("input", () => {

    const searchValue = searchTenant.value.toLowerCase();

    const filteredTenants = tenants.filter(tenant =>
        tenant.name.toLowerCase().includes(searchValue) ||
        tenant.room.toLowerCase().includes(searchValue) ||
        tenant.phone.includes(searchValue)
    );

    displayTenants(filteredTenants);
});

// Initial display
displayTenants();

console.log("SmartStay Tenant Management Ready!");
// ======================================
// SMARTSTAY - ROOM MANAGEMENT
// ======================================

let rooms = JSON.parse(localStorage.getItem("smartStayRooms")) || [
    { id: 101, number: "101", type: "Triple Sharing", capacity: 3, rent: 5000 },
    { id: 102, number: "102", type: "Double Sharing", capacity: 2, rent: 6000 },
    { id: 103, number: "103", type: "Single Sharing", capacity: 1, rent: 8000 },
    { id: 104, number: "104", type: "Four Sharing", capacity: 4, rent: 4500 }
];

let editingRoomId = null;

const roomModal = document.getElementById("roomModal");
const roomForm = document.getElementById("roomForm");
const addRoomBtn = document.getElementById("addRoomBtn");
const closeRoomModal = document.getElementById("closeRoomModal");
const roomTableBody = document.getElementById("roomTableBody");

// Save rooms
function saveRooms() {
    localStorage.setItem("smartStayRooms", JSON.stringify(rooms));
}

// Get occupied beds from tenant records
function getOccupiedBeds(roomNumber) {
    return tenants.filter(tenant =>
        tenant.room.toLowerCase() === roomNumber.toLowerCase()
    ).length;
}

// Display room records
function displayRooms() {

    roomTableBody.innerHTML = "";

    let occupiedTotal = 0;
    let availableTotal = 0;

    rooms.forEach(room => {

        const occupied = getOccupiedBeds(room.number);
        const vacant = Math.max(0, room.capacity - occupied);

        occupiedTotal += occupied;
        availableTotal += vacant;

        const row = document.createElement("tr");

        const values = [
            room.number,
            room.type,
            room.capacity,
            occupied,
            vacant,
            "₹" + Number(room.rent).toLocaleString("en-IN")
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const status = document.createElement("span");

        status.className = "room-status " +
            (vacant > 0 ? "room-available" : "room-full");

        status.textContent = vacant > 0 ? "Available" : "Full";

        statusCell.appendChild(status);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.addEventListener("click", () => editRoom(room.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.addEventListener("click", () => deleteRoom(room.id));

        actionCell.append(editBtn, deleteBtn);
        row.appendChild(actionCell);

        roomTableBody.appendChild(row);
    });

    document.getElementById("totalRoomCount").textContent = rooms.length;
    document.getElementById("occupiedBedCount").textContent = occupiedTotal;
    document.getElementById("availableBedCount").textContent = availableTotal;
}

// Open Add Room form
addRoomBtn.addEventListener("click", () => {

    editingRoomId = null;
    roomForm.reset();

    document.getElementById("roomModalTitle").textContent =
        "Add New Room";

    roomModal.style.display = "flex";
});

// Close room form
closeRoomModal.addEventListener("click", () => {
    roomModal.style.display = "none";
});

// Close when clicking outside
roomModal.addEventListener("click", event => {
    if (event.target === roomModal) {
        roomModal.style.display = "none";
    }
});

// Add or update room
roomForm.addEventListener("submit", event => {

    event.preventDefault();

    const number = document.getElementById("roomNumber").value.trim();
    const type = document.getElementById("roomType").value;
    const capacity = Number(document.getElementById("roomCapacity").value);
    const rent = Number(document.getElementById("roomRent").value);

    if (!number || !type || capacity < 1 || rent <= 0) {
        alert("Please enter valid room details.");
        return;
    }

    const duplicate = rooms.some(room =>
        room.number.toLowerCase() === number.toLowerCase() &&
        room.id !== editingRoomId
    );

    if (duplicate) {
        alert("This room number already exists.");
        return;
    }

    const occupied = editingRoomId === null
        ? 0
        : getOccupiedBeds(
            rooms.find(room => room.id === editingRoomId).number
        );

    if (capacity < occupied) {
        alert("Capacity cannot be less than occupied beds.");
        return;
    }

    if (editingRoomId !== null) {

        rooms = rooms.map(room =>
            room.id === editingRoomId
                ? { ...room, number, type, capacity, rent }
                : room
        );

        alert("Room updated successfully!");

    } else {

        rooms.push({
            id: Date.now(),
            number,
            type,
            capacity,
            rent
        });

        alert("Room added successfully!");
    }

    saveRooms();
    displayRooms();

    roomForm.reset();
    roomModal.style.display = "none";
    editingRoomId = null;
});

// Edit room
function editRoom(id) {

    const room = rooms.find(item => item.id === id);

    if (!room) return;

    editingRoomId = id;

    document.getElementById("roomNumber").value = room.number;
    document.getElementById("roomType").value = room.type;
    document.getElementById("roomCapacity").value = room.capacity;
    document.getElementById("roomRent").value = room.rent;

    document.getElementById("roomModalTitle").textContent =
        "Edit Room";

    roomModal.style.display = "flex";
}

// Delete room
function deleteRoom(id) {

    const room = rooms.find(item => item.id === id);

    if (!room) return;

    if (getOccupiedBeds(room.number) > 0) {
        alert("Cannot delete a room with occupied beds.");
        return;
    }

    if (!confirm("Are you sure you want to delete this room?")) {
        return;
    }

    rooms = rooms.filter(room => room.id !== id);

    saveRooms();
    displayRooms();

    alert("Room deleted successfully!");
}

// Initial display
saveRooms();
displayRooms();

console.log("SmartStay Room Management Ready!");
// ======================================
// SMARTSTAY - PAYMENT MANAGEMENT
// ======================================

let payments = JSON.parse(
    localStorage.getItem("smartStayPayments")
) || [];

const paymentModal = document.getElementById("paymentModal");
const paymentForm = document.getElementById("paymentForm");
const paymentTenant = document.getElementById("paymentTenant");
const paymentTableBody = document.getElementById("paymentTableBody");

const addPaymentBtn = document.getElementById("addPaymentBtn");
const closePaymentModal = document.getElementById("closePaymentModal");

const paymentMonth = document.getElementById("paymentMonth");
const paymentAmount = document.getElementById("paymentAmount");
const paymentStatus = document.getElementById("paymentStatus");

const searchPayment = document.getElementById("searchPayment");
const paymentStatusFilter = document.getElementById("paymentStatusFilter");

// Save payments
function savePayments() {
    localStorage.setItem(
        "smartStayPayments",
        JSON.stringify(payments)
    );
}

// Populate tenant dropdown
function populatePaymentTenants() {

    paymentTenant.innerHTML =
        '<option value="">Select Tenant</option>';

    tenants.forEach(tenant => {

        const option = document.createElement("option");

        option.value = tenant.id;
        option.textContent = tenant.name + " - Room " + tenant.room;

        paymentTenant.appendChild(option);
    });
}

// Display payment records
function displayPayments() {

    const collected = payments
        .filter(p => p.status === "Paid")
        .reduce((sum, p) => sum + Number(p.amount), 0);

    const pending = payments
        .filter(p => p.status === "Pending")
        .reduce((sum, p) => sum + Number(p.amount), 0);

    document.getElementById("totalCollected").textContent =
        "₹" + collected.toLocaleString("en-IN");

    document.getElementById("totalPending").textContent =
        "₹" + pending.toLocaleString("en-IN");

    document.getElementById("totalTransactions").textContent =
        payments.length;

    const search = searchPayment.value.toLowerCase();
    const filter = paymentStatusFilter.value;

    const filtered = payments.filter(payment => {

        const matchesSearch =
            payment.tenantName.toLowerCase().includes(search);

        const matchesStatus =
            filter === "All" || payment.status === filter;

        return matchesSearch && matchesStatus;
    });

    paymentTableBody.innerHTML = "";

    if (filtered.length === 0) {

        paymentTableBody.innerHTML = `
            <tr>
                <td colspan="6">No payment records found.</td>
            </tr>
        `;

        return;
    }

    filtered.forEach(payment => {

        const row = document.createElement("tr");

        const values = [
            payment.tenantName,
            payment.room,
            payment.month,
            "₹" + Number(payment.amount).toLocaleString("en-IN")
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        statusBadge.className = "payment-status " +
            (payment.status === "Paid"
                ? "payment-paid"
                : "payment-pending");

        statusBadge.textContent = payment.status;

        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);

        const dateCell = document.createElement("td");
        dateCell.textContent = payment.date;
        row.appendChild(dateCell);

        paymentTableBody.appendChild(row);
    });
}

// Open payment form
addPaymentBtn.addEventListener("click", () => {

    populatePaymentTenants();

    paymentForm.reset();

    paymentMonth.value = new Date().toISOString().slice(0, 7);

    paymentModal.style.display = "flex";
});

// Close payment form
closePaymentModal.addEventListener("click", () => {
    paymentModal.style.display = "none";
});

// Close outside modal
paymentModal.addEventListener("click", event => {

    if (event.target === paymentModal) {
        paymentModal.style.display = "none";
    }
});

// Update amount when tenant is selected
paymentTenant.addEventListener("change", () => {

    const tenant = tenants.find(
        t => String(t.id) === paymentTenant.value
    );

    if (tenant) {
        paymentAmount.value = tenant.rent;
    }
});

// Save payment
paymentForm.addEventListener("submit", event => {

    event.preventDefault();

    const tenant = tenants.find(
        t => String(t.id) === paymentTenant.value
    );

    if (!tenant) {
        alert("Please select a valid tenant.");
        return;
    }

    const month = paymentMonth.value;
    const amount = Number(paymentAmount.value);
    const status = paymentStatus.value;

    if (!month || amount <= 0) {
        alert("Please enter valid payment details.");
        return;
    }

    const duplicate = payments.some(p =>
        p.tenantId === tenant.id &&
        p.month === month
    );

    if (duplicate) {
        alert("A payment record already exists for this tenant and month.");
        return;
    }

    const payment = {
        id: Date.now(),
        tenantId: tenant.id,
        tenantName: tenant.name,
        room: tenant.room,
        month: month,
        amount: amount,
        status: status,
        date: new Date().toLocaleDateString("en-IN")
    };
    payments.push(payment);
    savePayments();
    displayPayments();

    paymentForm.reset();
    paymentModal.style.display = "none";

    alert("Payment recorded successfully!");
});

// Search payments
searchPayment.addEventListener("input", displayPayments);

// Filter payments
paymentStatusFilter.addEventListener("change", displayPayments);

// Initial setup
displayPayments();

console.log("SmartStay Payment Management Ready!");
// ======================================
// SMARTSTAY - EXPENSE MANAGEMENT
// ======================================

let expenses = JSON.parse(
    localStorage.getItem("smartStayExpenses")
) || [];

const expenseModal = document.getElementById("expenseModal");
const expenseForm = document.getElementById("expenseForm");
const addExpenseBtn = document.getElementById("addExpenseBtn");
const closeExpenseModal = document.getElementById("closeExpenseModal");
const expenseName = document.getElementById("expenseName");
const expenseCategory = document.getElementById("expenseCategory");
const expenseAmount = document.getElementById("expenseAmount");
const expenseDate = document.getElementById("expenseDate");
const expenseDescription = document.getElementById("expenseDescription");

const expenseTableBody = document.getElementById("expenseTableBody");

// Save expenses
function saveExpenses() {
    localStorage.setItem(
        "smartStayExpenses",
        JSON.stringify(expenses)
    );
}

// Display expenses
function displayExpenses() {

    const total = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount), 0
    );
    const now = new Date();
    const currentMonth = now.toLocaleString("en-US",{month:"long",year:"numeric"});

    const monthly = expenses
        .filter(expense => expense.date.startsWith(currentMonth))
        .reduce((sum, expense) => sum + Number(expense.amount), 0);

    document.getElementById("totalExpenses").textContent =
        "₹" + total.toLocaleString("en-IN");

    document.getElementById("monthlyExpenses").textContent =
        "₹" + monthly.toLocaleString("en-IN");

    document.getElementById("expenseCount").textContent =
        expenses.length;

    expenseTableBody.innerHTML = "";

    if (expenses.length === 0) {
        expenseTableBody.innerHTML = `
            <tr>
                <td colspan="5">No expenses recorded.</td>
            </tr>
        `;
        return;
    }

    expenses.forEach(expense => {

        const row = document.createElement("tr");

        const values = [
            expense.name,
            expense.category,
            "₹" + Number(expense.amount).toLocaleString("en-IN"),
            expense.date,
            expense.description || "-"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        expenseTableBody.appendChild(row);
    });
}

// Open expense modal
addExpenseBtn.addEventListener("click", () => {

    expenseForm.reset();

    expenseDate.value = new Date().toISOString().slice(0, 10);

    expenseModal.style.display = "flex";

});

// Close expense modal
closeExpenseModal.addEventListener("click", () => {
    expenseModal.style.display = "none";
});

// Close modal when clicking outside
expenseModal.addEventListener("click", event => {

    if (event.target === expenseModal) {
        expenseModal.style.display = "none";
    }

});

// Save expense
expenseForm.addEventListener("submit", event => {

    event.preventDefault();

    const expense = {

        id: Date.now(),

        name: expenseName.value.trim(),

        category: expenseCategory.value,

        amount: Number(expenseAmount.value),

        date: expenseDate.value,

        description: expenseDescription.value.trim()

    };

    if (!expense.name || expense.amount <= 0 || !expense.date) {
        alert("Please enter valid expense details.");
        return;
    }

    expenses.push(expense);

    saveExpenses();

    displayExpenses();

    expenseForm.reset();

    expenseModal.style.display = "none";

    alert("Expense added successfully!");

});

// Initial display
displayExpenses();

console.log("SmartStay Expense Management Ready!");
// ======================================
// SMARTSTAY - MAINTENANCE MANAGEMENT
// ======================================

let maintenanceRecords = JSON.parse(
    localStorage.getItem("smartStayMaintenance")
) || [];

const maintenanceModal = document.getElementById("maintenanceModal");
const maintenanceForm = document.getElementById("maintenanceForm");
const addMaintenanceBtn = document.getElementById("addMaintenanceBtn");
const closeMaintenanceModal = document.getElementById("closeMaintenanceModal");

const maintenanceTableBody = document.getElementById("maintenanceTableBody");

function saveMaintenance() {
    localStorage.setItem(
        "smartStayMaintenance",
        JSON.stringify(maintenanceRecords)
    );
}

function displayMaintenance() {

    document.getElementById("totalComplaints").textContent =
        maintenanceRecords.length;

    document.getElementById("pendingComplaints").textContent =
        maintenanceRecords.filter(r => r.status === "Pending").length;

    document.getElementById("completedComplaints").textContent =
        maintenanceRecords.filter(r => r.status === "Completed").length;

    const search = document.getElementById("searchMaintenance").value.toLowerCase();
    const filter = document.getElementById("maintenanceStatusFilter").value;

    const filtered = maintenanceRecords.filter(record =>
        (record.room.toLowerCase().includes(search) ||
        record.issue.toLowerCase().includes(search)) &&
        (filter === "All" || record.status === filter)
    );

    maintenanceTableBody.innerHTML = "";

    if (filtered.length === 0) {
        maintenanceTableBody.innerHTML =
            '<tr><td colspan="6">No complaints found.</td></tr>';
        return;
    }

    filtered.forEach(record => {

        const row = document.createElement("tr");

        const values = [
            record.room,
            record.issue,
            record.description,
            record.date
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        ["Pending", "In Progress", "Completed"].forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            if (record.status === status) option.selected = true;
            statusSelect.appendChild(option);
        });

        statusSelect.addEventListener("change", () => {
            record.status = statusSelect.value;
            saveMaintenance();
            displayMaintenance();
        });

        statusCell.appendChild(statusSelect);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => {
            maintenanceRecords = maintenanceRecords.filter(
                r => r.id !== record.id
            );
            saveMaintenance();
            displayMaintenance();
        });

        actionCell.appendChild(deleteBtn);
        row.appendChild(actionCell);

        maintenanceTableBody.appendChild(row);
    });
}

// Open form
addMaintenanceBtn.addEventListener("click", () => {
    maintenanceForm.reset();
    maintenanceModal.style.display = "flex";
});

// Close form
closeMaintenanceModal.addEventListener("click", () => {
    maintenanceModal.style.display = "none";
});

// Close when clicking outside
maintenanceModal.addEventListener("click", event => {
    if (event.target === maintenanceModal) {
        maintenanceModal.style.display = "none";
    }
});

// Save complaint
maintenanceForm.addEventListener("submit", event => {
    event.preventDefault();

    const record = {
        id: Date.now(),
        room: document.getElementById("maintenanceRoom").value.trim(),
        issue: document.getElementById("maintenanceIssue").value,
        description: document.getElementById("maintenanceDescription").value.trim(),
        date: new Date().toLocaleDateString("en-IN"),
        status: "Pending"
    };

    maintenanceRecords.push(record);
    saveMaintenance();
    displayMaintenance();

    maintenanceForm.reset();
    maintenanceModal.style.display = "none";

    alert("Maintenance complaint submitted successfully!");
});

// Search and filter
document.getElementById("searchMaintenance")
    .addEventListener("input", displayMaintenance);

document.getElementById("maintenanceStatusFilter")
    .addEventListener("change", displayMaintenance);

// Initial display
displayMaintenance();

console.log("SmartStay Maintenance Management Ready!");
// FOOD MANAGEMENT

let foodItems = JSON.parse(localStorage.getItem("smartStayFood")) || [];

function saveFood() {
    localStorage.setItem("smartStayFood", JSON.stringify(foodItems));
}

function displayFood() {
    const foodTableBody = document.getElementById("foodTableBody");
    const totalFoodItems = document.getElementById("totalFoodItems");
    const searchFood = document.getElementById("searchFood");

    if (!foodTableBody || !totalFoodItems) return;

    const searchText = searchFood ? searchFood.value.toLowerCase() : "";

    const filteredFood = foodItems.filter(food =>
        food.name.toLowerCase().includes(searchText) ||
        food.category.toLowerCase().includes(searchText)
    );
    totalFoodItems.textContent = foodItems.length;

    if (filteredFood.length === 0) {
        foodTableBody.innerHTML =
           '<tr><td colspan="4">No food items found.</td></tr>';
        return;
    }

    foodTableBody.innerHTML = filteredFood.map(food => `
        <tr>
            <td>${food.name}</td>
            <td>${food.category}</td>
            <td>₹${food.price}</td>
            <td>
                <button onclick="deleteFood(${food.id})"
                class="delete-btn">Delete</button>
            </td>
        </tr>
    `).join("");
}

function deleteFood(id) {
    if (confirm("Are you sure you want to delete this food item?")) {
        foodItems = foodItems.filter(food => food.id !== id);
        saveFood();
        displayFood();
    }
}

const foodModal = document.getElementById("foodModal");
const addFoodBtn = document.getElementById("addFoodBtn");
const closeFoodModal = document.getElementById("closeFoodModal");
const foodForm = document.getElementById("foodForm");

if (addFoodBtn && foodModal) {
    addFoodBtn.addEventListener("click", () => {
        foodModal.style.display = "flex";
    });
}

if (closeFoodModal && foodModal) {
    closeFoodModal.addEventListener("click", () => {
        foodModal.style.display = "none";
    });
}

if (foodModal) {
    window.addEventListener("click", (event) => {
        if (event.target === foodModal) {
            foodModal.style.display = "none";
        }
    });
}

if (foodForm) {
    foodForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = document.getElementById("foodName").value.trim();
        const category = document.getElementById("foodCategory").value;
        const price = Number(document.getElementById("foodPrice").value);

        if (!name || !category || price <= 0) {
            alert("Please enter valid food details.");
            return;
        }

        foodItems.push({
            id: Date.now(),
            name,
            category,
            price
        });

        saveFood();
        displayFood();
        foodForm.reset();
        foodModal.style.display = "none";

        alert("Food item added successfully!");
    });
}

const searchFood = document.getElementById("searchFood");

if (searchFood) {
    searchFood.addEventListener("input", displayFood);
}

displayFood();
// ===============================
// REPORTS MANAGEMENT
// ===============================

function getReportData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        return [];
    }
}

function updateReports() {
    const tenants = getReportData("smartStayTenants");
    const rooms = getReportData("smartStayRooms");
    const payments = getReportData("smartStayPayments");
    const expenses = getReportData("smartStayExpenses");
    const maintenance = getReportData("smartStayMaintenance");

    const food =
        getReportData("smartStayFood").length ||
        getReportData("foodItems").length ||
        getReportData("smartStayFoodItems").length;

    document.getElementById("reportTenants").textContent = tenants.length;
    document.getElementById("reportRooms").textContent = rooms.length;
    document.getElementById("reportPayments").textContent = payments.length;
    document.getElementById("reportExpenses").textContent = expenses.length;
    document.getElementById("reportMaintenance").textContent = maintenance.length;
    document.getElementById("reportFood").textContent = food;
}

const refreshReportsBtn = document.getElementById("refreshReportsBtn");

if (refreshReportsBtn) {
    refreshReportsBtn.addEventListener("click", updateReports);
}

updateReports();
// ===============================
// SETTINGS MANAGEMENT
// ===============================

(function () {

    const settingsForm = document.getElementById("settingsForm");

    if (!settingsForm) return;

    const hostelName = document.getElementById("hostelName");
    const hostelContact = document.getElementById("hostelContact");
    const hostelAddress = document.getElementById("hostelAddress");
    const hostelCurrency = document.getElementById("hostelCurrency");
    const settingsMessage = document.getElementById("settingsMessage");

    // Load previously saved settings
    const savedSettings = JSON.parse(
        localStorage.getItem("smartStaySettings") || "{}"
    );

    hostelName.value = savedSettings.name || "";
    hostelContact.value = savedSettings.contact || "";
    hostelAddress.value = savedSettings.address || "";
    hostelCurrency.value = savedSettings.currency || "INR";

    // Save settings
    settingsForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const settings = {
            name: hostelName.value.trim(),
            contact: hostelContact.value.trim(),
            address: hostelAddress.value.trim(),
            currency: hostelCurrency.value
        };

        localStorage.setItem(
            "smartStaySettings",
            JSON.stringify(settings)
        );

        settingsMessage.textContent = "Settings saved successfully!";
    });

})();
// SMARTSTAY - LIVE DASHBOARD ROOM STATISTICS
function updateDashboardRoomStats() {

    const savedRooms = JSON.parse(
        localStorage.getItem("smartStayRooms") || "[]"
    );
    const savedTenants = JSON.parse(
        localStorage.getItem("smartStayTenants") || "[]"
    );
    const totalRooms= savedRooms.length;
    let occupiedBeds = 0;
    let availableBeds = 0;

    savedRooms.forEach(function(room) {

        const roomTenants = savedTenants.filter(function(tenant) {
            return String(tenant.room).toLowerCase() ===
                String(room.number).toLowerCase();
        });
        const occupied= roomTenants.length;
        const capacity = Number(room.capacity) || 0;

        occupiedBeds += occupied;
        availableBeds += Math.max(0, capacity - occupied);
    });
    document.getElementById("dashTotalRooms").textContent =
        totalRooms;
    document.getElementById("dashOccupiedRooms").textContent =
        occupiedBeds;
    document.getElementById("dashVacantRooms").textContent =
        availableBeds;
}

updateDashboardRoomStats();

// SMARTSTAY - LIVE MONTHLY REVENUE
// LIVE MONTHLY REVENUE
function updateDashboardRevenue() {

    const payments = JSON.parse(
        localStorage.getItem("smartStayPayments") || "[]"
    );

    const now = new Date();

    const currentMonth =
        now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0");

    let revenue = 0;

    payments.forEach(function(payment) {

        if (
            String(payment.status).toLowerCase() === "paid" &&
            payment.month === currentMonth
        ) {
            revenue += Number(payment.amount) || 0;
        }

    });

    const revenueElement =
        document.getElementById("dashMonthlyRevenue");

    if (revenueElement) {
        revenueElement.textContent =
            "₹" + revenue.toLocaleString("en-IN");
    }
}

updateDashboardRevenue();
/* SMARTSTAY - RECENT ACTIVITY */

function updateRecentActivity() {

    const getRecords = function(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch (error) {
            return [];
        }
    };

    const tenants = getRecords("smartStayTenants");
    const payments = getRecords("smartStayPayments");
    const expenses = getRecords("smartStayExpenses");

    let activities = [];

    tenants.forEach(function(tenant) {
        activities.push({
            icon: "👤",
            title: "New Tenant Registered",
            description: tenant.name + " - Room " + tenant.room,
            date: tenant.date || tenant.createdAt || "",
            id: Number(tenant.id) || 0
        });
    });

    payments.forEach(function(payment) {
        activities.push({
            icon: "💳",
            title: "Payment Recorded",
            description: payment.tenantName + " - ₹" +
                Number(payment.amount || 0).toLocaleString("en-IN") +
                " (" + payment.status + ")",
            date: payment.date || "",
            id: Number(payment.id) || 0
        });
    });

    expenses.forEach(function(expense) {
        activities.push({
            icon: "📊",
            title: "Expense Added",
            description: (expense.category || "Expense") +
                " - ₹" +
                Number(expense.amount || 0).toLocaleString("en-IN"),
            date: expense.date || "",
            id: Number(expense.id) || 0
        });
    });

    activities.sort(function(a, b) {
        return b.id - a.id;
    });

    const activityList =
        document.getElementById("recentActivityList");

    if (!activityList) return;

    activityList.innerHTML = "";

    if (activities.length === 0) {
        activityList.innerHTML =
            '<p class="no-activity">No recent activities found.</p>';
        return;
    }

    activities.slice(0, 8).forEach(function(activity) {

        const item = document.createElement("div");
        item.className = "activity-item";

        const icon = document.createElement("div");
        icon.className = "activity-icon";
        icon.textContent = activity.icon;

        const details = document.createElement("div");
        details.className = "activity-details";

        const heading = document.createElement("strong");
        heading.textContent = activity.title;

        const description = document.createElement("p");
        description.textContent = activity.description;

        details.appendChild(heading);
        details.appendChild(description);

        const date = document.createElement("span");
        date.className = "activity-date";
        date.textContent = activity.date || "Date unavailable";

        item.appendChild(icon);
        item.appendChild(details);
        item.appendChild(date);

        activityList.appendChild(item);
    });
}

updateRecentActivity();
/* SMARTSTAY - LOGIN FUNCTIONALITY */

const loginForm = document.getElementById("loginForm");
const loginPage = document.getElementById("loginPage");
const loginMessage = document.getElementById("loginMessage");
const loginUsername = document.getElementById("loginUsername");
const loginPassword = document.getElementById("loginPassword");
const togglePassword = document.getElementById("togglePassword");
const rememberMe = document.getElementById("rememberMe");

// Restore remembered username
const savedUsername = localStorage.getItem("smartStayUsername");

if (savedUsername) {
    loginUsername.value = savedUsername;
    rememberMe.checked = true;
}

// Show or hide password
togglePassword.addEventListener("click", function() {

    if (loginPassword.type === "password") {
        loginPassword.type = "text";
        togglePassword.textContent = "Hide";
    } else {
        loginPassword.type = "password";
        togglePassword.textContent = "Show";
    }

});

// Login validation
loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const username = loginUsername.value.trim();
    const password = loginPassword.value;

    // Demo login credentials
    if (username === "admin" && password === "SmartStay@123") {

        if (rememberMe.checked) {
            localStorage.setItem("smartStayUsername", username);
        } else {
            localStorage.removeItem("smartStayUsername");
        }

        loginMessage.style.color = "green";
        loginMessage.textContent = "Login successful!";

        loginPage.style.display = "none";

    } else {

        loginMessage.style.color = "red";
        loginMessage.textContent = "Invalid username or password.";

    }

});
/* SMARTSTAY - LOGOUT FUNCTION */

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function() {

        loginPage.style.display = "flex";

        loginPassword.value = "";
        loginMessage.textContent = "";

    });
}
// SMARTSTAY NOTIFICATION SYSTEM

const notificationBtn = document.getElementById("notificationBtn");
const notificationPanel = document.getElementById("notificationPanel");
const notificationCount = document.getElementById("notificationCount");
const notificationList = document.getElementById("notificationList");
const closeNotifications = document.getElementById("closeNotifications");
const markAllRead = document.getElementById("markAllRead");

let smartStayNotifications = [];

function getNotificationRecords(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        return [];
    }
}

function loadSmartStayNotifications() {
    const tenants = getNotificationRecords("smartStayTenants");
    const payments = getNotificationRecords("smartStayPayments");
    const maintenance = getNotificationRecords("smartStayMaintenance");

    smartStayNotifications = [];

    // New tenant notifications
    tenants.forEach(function(tenant, index) {
        smartStayNotifications.push({
            id: "tenant-" + (tenant.id ?? index),
            icon: "👤",
            title: "New Tenant Registered",
            message: (tenant.name || "Tenant") + " - Room " + (tenant.room || "N/A")
        });
    });

    // Pending payment notifications
    payments.forEach(function(payment, index) {
        if (String(payment.status).toLowerCase() !== "paid") {
            smartStayNotifications.push({
                id: "payment-" + (payment.id ?? index),
                icon: "💳",
                title: "Pending Rent Payment",
                message: (payment.tenantName || "Tenant") + " - ₹" +
                    Number(payment.amount || 0).toLocaleString("en-IN")
            });
        }
    });

    // Unresolved maintenance notifications
    maintenance.forEach(function(issue, index) {
        const status = String(issue.status || "pending").toLowerCase();

        if (!["completed", "resolved", "closed", "done"].includes(status)) {
            smartStayNotifications.push({
                id: "maintenance-" + (issue.id ?? index),
                icon: "🔧",
                title: "Maintenance Pending",
                message: issue.description || issue.issue || issue.title || "Maintenance issue reported"
            });
        }
    });

    displaySmartStayNotifications();
}

function displaySmartStayNotifications() {
    if (!notificationList || !notificationCount) return;

    const readNotifications = getNotificationRecords("smartStayReadNotifications");
    const unread = smartStayNotifications.filter(function(item) {
        return !readNotifications.includes(item.id);
    });

    notificationCount.textContent = unread.length;

    notificationList.innerHTML = "";

    if (smartStayNotifications.length === 0) {
        notificationList.innerHTML =
            '<p class="no-notifications">You are all caught up!</p>';
        return;
    }

    smartStayNotifications.forEach(function(item) {
        const isRead = readNotifications.includes(item.id);

        const notification = document.createElement("div");
        notification.className = "notification-item " +
            (isRead ? "read" : "unread");

        const icon = document.createElement("span");
        icon.className = "notification-item-icon";
        icon.textContent = item.icon;

        const content = document.createElement("div");
        content.className = "notification-item-content";

        const title = document.createElement("strong");
        title.textContent = item.title;

        const message = document.createElement("p");
        message.textContent = item.message;

        content.appendChild(title);
        content.appendChild(message);

        notification.appendChild(icon);
        notification.appendChild(content);

        notificationList.appendChild(notification);
    });
}

// Open and close notification panel
if (notificationBtn && notificationPanel) {
    notificationBtn.addEventListener("click", function() {
        notificationPanel.hidden = !notificationPanel.hidden;
        loadSmartStayNotifications();
    });
}

if (closeNotifications && notificationPanel) {
    closeNotifications.addEventListener("click", function() {
        notificationPanel.hidden = true;
    });
}

// Mark all notifications as read
if (markAllRead) {
    markAllRead.addEventListener("click", function() {
        const allIds = smartStayNotifications.map(function(item) {
            return item.id;
        });

        localStorage.setItem(
            "smartStayReadNotifications",
            JSON.stringify(allIds)
        );

        displaySmartStayNotifications();
    });
}

// Load notifications when the app starts
loadSmartStayNotifications();
// SMARTSTAY DARK MODE

const darkModeBtn = document.getElementById("darkModeBtn");

// Apply previously saved theme
if (localStorage.getItem("smartStayTheme") === "dark") {
    document.body.classList.add("dark-mode");
    darkModeBtn.textContent = "☀️";
}

if (darkModeBtn) {
    darkModeBtn.addEventListener("click", function() {

        document.body.classList.toggle("dark-mode");

        if (document.body.classList.contains("dark-mode")) {
            localStorage.setItem("smartStayTheme", "dark");
            darkModeBtn.textContent = "☀️";
        } else {
            localStorage.setItem("smartStayTheme", "light");
            darkModeBtn.textContent = "🌙";
        }

    });
}
// SMARTSTAY DATA BACKUP

const backupDataBtn = document.getElementById("backupDataBtn");

if (backupDataBtn) {
    backupDataBtn.addEventListener("click", function() {

        const backupData = {
            hostelName: "SmartStay",
            backupDate: new Date().toLocaleString(),
            tenants: JSON.parse(localStorage.getItem("smartStayTenants") || "[]"),
            rooms: JSON.parse(localStorage.getItem("smartStayRooms") || "[]"),
            payments: JSON.parse(localStorage.getItem("smartStayPayments") || "[]"),
            expenses: JSON.parse(localStorage.getItem("smartStayExpenses") || "[]"),
            maintenance: JSON.parse(localStorage.getItem("smartStayMaintenance") || "[]"),
            food: JSON.parse(localStorage.getItem("smartStayFood") || "[]"),
            settings: JSON.parse(localStorage.getItem("smartStaySettings") || "{}")
        };

        const file = new Blob(
            [JSON.stringify(backupData, null, 4)],
            { type: "application/json" }
        );

        const downloadLink = document.createElement("a");
        downloadLink.href = URL.createObjectURL(file);
        downloadLink.download = "SmartStay_Backup_" +
            new Date().toISOString().slice(0, 10) + ".json";

        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);

        URL.revokeObjectURL(downloadLink.href);

        alert("SmartStay data backup downloaded successfully!");

    });
}
// SMARTSTAY RESTORE DATA BACKUP

const restoreDataBtn = document.getElementById("restoreDataBtn");
const restoreFileInput = document.getElementById("restoreFileInput");

if (restoreDataBtn && restoreFileInput) {

    restoreDataBtn.addEventListener("click", function() {
        restoreFileInput.click();
    });

    restoreFileInput.addEventListener("change", function(event) {

        const file = event.target.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = function(e) {

            try {
                const backupData = JSON.parse(e.target.result);

                const requiredKeys = [
                    "tenants",
                    "rooms",
                    "payments",
                    "expenses",
                    "maintenance",
                    "food",
                    "settings"
                ];

                const validBackup = requiredKeys.every(function(key) {
                    if (!(key in backupData)) return false;

                    if (key === "settings") {
                        return backupData[key] !== null &&
                            typeof backupData[key] === "object" &&
                            !Array.isArray(backupData[key]);
                    }

                    return Array.isArray(backupData[key]);
                });

                if (!validBackup) {
                    alert("Invalid SmartStay backup file!");
                    return;
                }

                const confirmRestore = confirm(
                    "Restoring this backup will replace your current SmartStay records. Continue?"
                );

                if (!confirmRestore) return;

                localStorage.setItem(
                    "smartStayTenants",
                    JSON.stringify(backupData.tenants)
                );

                localStorage.setItem(
                    "smartStayRooms",
                    JSON.stringify(backupData.rooms)
                );

                localStorage.setItem(
                    "smartStayPayments",
                    JSON.stringify(backupData.payments)
                );

                localStorage.setItem(
                    "smartStayExpenses",
                    JSON.stringify(backupData.expenses)
                );

                localStorage.setItem(
                    "smartStayMaintenance",
                    JSON.stringify(backupData.maintenance)
                );

                localStorage.setItem(
                    "smartStayFood",
                    JSON.stringify(backupData.food)
                );

                localStorage.setItem(
                    "smartStaySettings",
                    JSON.stringify(backupData.settings)
                );

                alert("SmartStay backup restored successfully!");

                location.reload();

            } catch (error) {
                alert("Unable to read this backup file.");
            }

        };

        reader.readAsText(file);

        restoreFileInput.value = "";
    });
}
// SMARTSTAY MOBILE MENU FUNCTIONALITY

const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileSidebar = document.querySelector(".sidebar");

if (mobileMenuBtn && mobileSidebar) {

    mobileMenuBtn.addEventListener("click", function() {
        mobileSidebar.classList.toggle("mobile-open");

        if (mobileSidebar.classList.contains("mobile-open")) {
            mobileMenuBtn.textContent = "✕";
        } else {
            mobileMenuBtn.textContent = "☰";
        }
    });

    // Close sidebar after selecting a menu item
    mobileSidebar.querySelectorAll("a").forEach(function(link) {
        link.addEventListener("click", function() {
            mobileSidebar.classList.remove("mobile-open");
            mobileMenuBtn.textContent = "☰";
        });
    });
}