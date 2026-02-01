// Array to store all students data
let students = [];

// Total number of students
let total = 0;

// Counter of entered students
let count = 0;

/*
  Called when teacher clicks Start
*/
function start() {
  total = Number(document.getElementById("totalStudents").value);
  showForm();
}

/*
  Displays the form for each student
*/
function showForm() {
  if (count >= total) {
    drawChart();
    return;
  }

  document.getElementById("formArea").innerHTML = `
    <h3>Student ${count + 1}</h3>
    <input id="name" placeholder="Name">
    <input id="avg" type="number" placeholder="Average">
    <button onclick="addStudent()">Add</button>
  `;
}

/*
  Returns validation status
*/
function getStatus(avg) {
  if (avg >= 10) return "Validé";
  if (avg >= 8) return "Ratt";
  return "NV";
}

/*
  Adds one student
*/
function addStudent() {
  const name = document.getElementById("name").value;
  const avg = Number(document.getElementById("avg").value);

  if (!name || isNaN(avg) || avg < 0 || avg > 20) {
    alert("Please enter a valid name and average between 0 and 20");
    return;
  }

  const status = getStatus(avg);
  students.push({ name, avg, status });

  // Update table
  document.getElementById("tableBody").innerHTML += `
    <tr>
      <td>${name}</td>
      <td>${avg}</td>
      <td>${status}</td>
    </tr>
  `;

  // Update statistics
  updateStats();

  count++;
  showForm();
}

/*
  Draws chart using Chart.js
*/
function drawChart() {
  const counts = { "Validé": 0, "Ratt": 0, "NV": 0 };
  students.forEach(s => counts[s.status]++);

  new Chart(document.getElementById("chart"), {
    type: "pie",
    data: {
      labels: Object.keys(counts),
      datasets: [{
        data: Object.values(counts)
      }]
    }
  });
}

/*
  Updates the statistics box with real numbers
  and colors for each status
*/
function updateStats() {
  const totalCount = students.length;
  const validCount = students.filter(s => s.status === "Validé").length;
  const rattCount = students.filter(s => s.status === "Ratt").length;
  const nvCount = students.filter(s => s.status === "NV").length;

  document.getElementById("totalCount").textContent = totalCount;
  document.getElementById("validCount").textContent = validCount;
  document.getElementById("rattCount").textContent = rattCount;
  document.getElementById("nvCount").textContent = nvCount;

  document.getElementById("validCount").style.color = "green";
  document.getElementById("rattCount").style.color = "orange";
  document.getElementById("nvCount").style.color = "red";
}

/*
  Saves results as JSON file (history)
*/
function saveData() {
  const data = {
    date: new Date().toLocaleString(),
    students: students,
    summary: {
      valide: students.filter(s => s.status === "Validé").length,
      ratt: students.filter(s => s.status === "Ratt").length,
      nv: students.filter(s => s.status === "NV").length
    }
  };

  const dataStr =
    "data:text/json;charset=utf-8," +
    encodeURIComponent(JSON.stringify(data, null, 2));

  const a = document.createElement("a");
  a.setAttribute("href", dataStr);
  a.setAttribute("download", "students_history.json");

  document.body.appendChild(a);
  a.click();
  a.remove();
}

/*
  Saves results as Excel (.xlsx) file
  Requires SheetJS library
*/
function saveExcel() {
  const excelData = students.map(s => ({
    Name: s.name,
    Average: s.avg,
    Status: s.status
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
  XLSX.writeFile(workbook, "students_results.xlsx");
}
