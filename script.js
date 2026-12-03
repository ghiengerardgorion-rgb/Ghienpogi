
// ===================================
// MEMBERCARE MEMBERSHIP MANAGEMENT 
// @ts-nocheck
// ===================================

// Load saved members from Local Storage
let members = JSON.parse(
    localStorage.getItem("members")
) || [];

const form = document.getElementById("memberForm");

// Save members
function saveData() {
    localStorage.setItem(
        "members",
        JSON.stringify(members)
    );
}

// Get today's date
function getToday() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Check membership status
function getStatus(expiry) {
    const today = getToday();

    const difference =
        (new Date(expiry + "T00:00:00") -
        new Date(today + "T00:00:00")) / 86400000;

    if (difference < 0) {
        return "Expired";
    }

    if (difference <= 7) {
        return "Expiring Soon";
    }

    return "Active";
}

// Register or update member
form.addEventListener("submit", function(e) {
    e.preventDefault();

    const editIndex =
        document.getElementById("editIndex").value;

    const member = {
        id: document.getElementById("memberId").value.trim(),
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        plan: document.getElementById("plan").value,
        expiry: document.getElementById("expiry").value
    };

    // Check duplicate Member ID
    const duplicate = members.some((m, i) =>
        m.id.toLowerCase() === member.id.toLowerCase() &&
        i !== Number(editIndex)
    );

    if (duplicate) {
        alert("Member ID already exists!");
        return;
    }

    // Update existing member
    if (editIndex !== "") {
        members[Number(editIndex)] = member;

        alert("Member updated successfully!");

    } else {

        // Add new member
        members.push(member);

        alert("New member registered successfully!");
    }

    saveData();
    resetForm();
    displayMembers();
});

// Display member records
function displayMembers() {

    const list = document.getElementById("memberList");

    const search = document.getElementById("search")
        .value.toLowerCase();

    list.innerHTML = "";

    let active = 0;
    let expiring = 0;
    let expired = 0;

    members.forEach((m, index) => {

        const status = getStatus(m.expiry);

        // Count membership status
        if (status === "Active") {
            active++;
        }

        if (status === "Expiring Soon") {
            expiring++;
        }

        if (status === "Expired") {
            expired++;
        }

        // Search members
        if (
            !m.name.toLowerCase().includes(search) &&
            !m.id.toLowerCase().includes(search)
        ) {
            return;
        }

        const row = document.createElement("tr");

        const values = [
            m.id,
            m.name,
            m.email,
            m.phone,
            m.plan,
            m.expiry
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        // Membership status
        const statusCell = document.createElement("td");

        const badge = document.createElement("span");

        badge.textContent = status;

        badge.className = "status " +
            (status === "Active"
                ? "active-status"
                : status === "Expiring Soon"
                ? "expiring-status"
                : "expired-status");

        statusCell.appendChild(badge);

        row.appendChild(statusCell);

        // Action buttons
        const actions = document.createElement("td");

        const edit = document.createElement("button");

        edit.textContent = "Edit";

        edit.className = "edit";

        edit.onclick = function() {
            editMember(index);
        };

        const del = document.createElement("button");

        del.textContent = "Delete";

        del.className = "delete";

        del.onclick = function() {
            deleteMember(index);
        };

        actions.append(edit, del);

        row.appendChild(actions);

        list.appendChild(row);

    });

    // Update dashboard statistics
    document.getElementById("total").textContent =
        members.length;

    document.getElementById("active").textContent =
        active;

    document.getElementById("expiring").textContent =
        expiring;

    document.getElementById("expired").textContent =
        expired;
}

// Edit member information
function editMember(index) {

    const m = members[index];

    document.getElementById("editIndex").value = index;

    document.getElementById("memberId").value = m.id;

    document.getElementById("name").value = m.name;

    document.getElementById("email").value = m.email;

    document.getElementById("phone").value = m.phone;

    document.getElementById("plan").value = m.plan;

    document.getElementById("expiry").value = m.expiry;

    document.getElementById("saveBtn").textContent =
        "Update Member";

    document.getElementById("cancelBtn").hidden = false;

    document.getElementById("add").scrollIntoView({
        behavior: "smooth"
    });
}

// Delete member
function deleteMember(index) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this member?"
    );

    if (confirmDelete) {

        members.splice(index, 1);

        saveData();

        displayMembers();

        alert("Member deleted successfully!");

    }
}

// Reset registration form
function resetForm() {

    form.reset();

    document.getElementById("editIndex").value = "";

    document.getElementById("saveBtn").textContent =
        "Register Member";

    document.getElementById("cancelBtn").hidden = true;

}

// Display records when website opens
displayMembers();
