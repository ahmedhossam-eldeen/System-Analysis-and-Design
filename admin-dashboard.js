checkLogin("admin");
showNavbar("admin-dashboard.html");
showFooter();

// This is empty when adding, and holds the course code when editing
var editCode = "";

for (var d = 0; d < days.length; d++) {
  document.getElementById("day").innerHTML += "<option>" + days[d] + "</option>";
}
for (var t = 0; t < times.length; t++) {
  document.getElementById("time").innerHTML += "<option>" + times[t] + "</option>";
}

function showAll() {
  var list = getCourses();
  var users = getUsers();
  var seatsTaken = 0;
  var students = 0;
  var rows = "";

  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    seatsTaken = seatsTaken + c.taken;
    rows +=
      "<tr><td><b>" +
      c.code +
      "</b></td><td>" +
      c.name +
      "</td><td>" +
      c.day +
      ", " +
      c.time +
      "</td>" +
      '<td><span class="tag ' +
      seatClass(c) +
      '">' +
      c.taken +
      " / " +
      c.seats +
      "</span></td>" +
      '<td class="actions"><button class="btn light" onclick="editCourse(\'' +
      c.code +
      "')\">Edit</button>" +
      '<button class="btn red" onclick="deleteCourse(\'' +
      c.code +
      "')\">Delete</button></td></tr>";
  }
  for (var j = 0; j < users.length; j++) {
    if (users[j].role == "student") {
      students = students + 1;
    }
  }

  document.getElementById("sCourses").textContent = list.length;
  document.getElementById("sStudents").textContent = students;
  document.getElementById("sSeats").textContent = seatsTaken;
  if (rows == "") {
    rows = '<tr><td colspan="5" class="empty">No courses yet.</td></tr>';
  }
  document.getElementById("body").innerHTML = rows;
}

function saveCourse() {
  var list = getCourses();
  var error = document.getElementById("error");
  var code = document.getElementById("code").value.trim().toUpperCase();
  var name = document.getElementById("name").value.trim();
  var doctor = document.getElementById("doctor").value.trim();
  var hall = document.getElementById("hall").value.trim();
  var seats = Number(document.getElementById("seats").value);
  var credits = Number(document.getElementById("credits").value);
  var day = document.getElementById("day").value;
  var time = document.getElementById("time").value;
  var desc = document.getElementById("desc").value.trim();

  if (code == "" || name == "" || doctor == "" || hall == "") {
    error.textContent = "Please fill code, name, doctor and hall.";
    return;
  }
  if (seats < 1 || credits < 1) {
    error.textContent = "Seats and credits must be at least 1.";
    return;
  }
  if (desc == "") {
    desc = "No description yet.";
  }

  if (editCode == "") {
    if (findIndex(list, code) != -1) {
      error.textContent = "This course code already exists.";
      return;
    }
    list.push({
      code: code,
      name: name,
      doctor: doctor,
      day: day,
      time: time,
      hall: hall,
      seats: seats,
      taken: 0,
      credits: credits,
      desc: desc,
    });
    showMessage("Course added.", "success");
  } else {
    var c = list[findIndex(list, editCode)];
    if (seats < c.taken) {
      error.textContent = "Seats cannot be less than the " + c.taken + " students already registered.";
      return;
    }
    c.name = name;
    c.doctor = doctor;
    c.day = day;
    c.time = time;
    c.hall = hall;
    c.seats = seats;
    c.credits = credits;
    c.desc = desc;
    showMessage("Course updated.", "success");
  }

  saveCourses(list);
  resetForm();
  showAll();
}

function editCourse(code) {
  var list = getCourses();
  var c = list[findIndex(list, code)];
  editCode = code;
  document.getElementById("code").value = c.code;
  document.getElementById("code").disabled = true;
  document.getElementById("name").value = c.name;
  document.getElementById("doctor").value = c.doctor;
  document.getElementById("day").value = c.day;
  document.getElementById("time").value = c.time;
  document.getElementById("hall").value = c.hall;
  document.getElementById("seats").value = c.seats;
  document.getElementById("credits").value = c.credits;
  document.getElementById("desc").value = c.desc;
  document.getElementById("formTitle").textContent = "Edit course " + code;
  document.getElementById("saveBtn").textContent = "Save changes";
  document.getElementById("cancelBtn").hidden = false;
  window.scrollTo(0, 0);
}

function deleteCourse(code) {
  if (confirm("Delete course " + code + "?")) {
    var list = getCourses();
    list.splice(findIndex(list, code), 1);
    saveCourses(list);
    showMessage("Course deleted.", "success");
    showAll();
  }
}

function resetForm() {
  editCode = "";
  var ids = ["code", "name", "doctor", "hall", "desc"];
  for (var i = 0; i < ids.length; i++) {
    document.getElementById(ids[i]).value = "";
  }
  document.getElementById("code").disabled = false;
  document.getElementById("seats").value = 30;
  document.getElementById("credits").value = 3;
  document.getElementById("error").textContent = "";
  document.getElementById("formTitle").textContent = "Add a new course";
  document.getElementById("saveBtn").textContent = "Add course";
  document.getElementById("cancelBtn").hidden = true;
}

showAll();
