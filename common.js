// ===== Basic data =====
var days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
var times = ["09:00 - 11:00", "11:00 - 13:00", "13:00 - 15:00"];
var maxCredits = 18;

var defaultCourses = [
  {
    code: "CS201",
    name: "Data Structures",
    doctor: "Dr. Tarek Mansour",
    day: "Sunday",
    time: "09:00 - 11:00",
    hall: "Hall B1",
    seats: 30,
    taken: 24,
    credits: 3,
    desc: "Learn lists, stacks, queues, trees and graphs, and how to choose the right one.",
  },
  {
    code: "AI210",
    name: "Introduction to AI",
    doctor: "Dr. Laila Samir",
    day: "Sunday",
    time: "11:00 - 13:00",
    hall: "Lab 2",
    seats: 25,
    taken: 25,
    credits: 3,
    desc: "The basics of search, logic and simple machine learning ideas.",
  },
  {
    code: "CS202",
    name: "Programming Language 2",
    doctor: "Dr. Karim Adel",
    day: "Monday",
    time: "09:00 - 11:00",
    hall: "Lab 3",
    seats: 30,
    taken: 15,
    credits: 3,
    desc: "Object oriented programming with classes, inheritance and files.",
  },
  {
    code: "IS201",
    name: "Database",
    doctor: "Dr. Nadia El-Sayed",
    day: "Tuesday",
    time: "11:00 - 13:00",
    hall: "Lab 1",
    seats: 28,
    taken: 19,
    credits: 3,
    desc: "Design tables, write SQL queries and understand normalization.",
  },
  {
    code: "IS204",
    name: "System Analysis and Design",
    doctor: "Dr. Mona Hassan",
    day: "Wednesday",
    time: "09:00 - 11:00",
    hall: "Hall A2",
    seats: 35,
    taken: 21,
    credits: 3,
    desc: "Collect requirements and draw UML diagrams for a real system.",
  },
  {
    code: "IT203",
    name: "Data Communication",
    doctor: "Dr. Hany Fouad",
    day: "Thursday",
    time: "09:00 - 11:00",
    hall: "Net Lab",
    seats: 30,
    taken: 12,
    credits: 3,
    desc: "How data travels through networks, cables and protocols.",
  },
  {
    code: "CS205",
    name: "Logic Design",
    doctor: "Dr. Sameh Nabil",
    day: "Thursday",
    time: "11:00 - 13:00",
    hall: "Hall C2",
    seats: 40,
    taken: 20,
    credits: 3,
    desc: "Logic gates, truth tables and building simple digital circuits.",
  },
];

// ===== Courses in LocalStorage =====
function getCourses() {
  var saved = localStorage.getItem("courses");
  if (saved == null) {
    localStorage.setItem("courses", JSON.stringify(defaultCourses));
    return defaultCourses;
  }
  return JSON.parse(saved);
}

function saveCourses(list) {
  localStorage.setItem("courses", JSON.stringify(list));
}

function findIndex(list, code) {
  for (var i = 0; i < list.length; i++) {
    if (list[i].code == code) {
      return i;
    }
  }
  return -1;
}

// ===== Users in LocalStorage =====
function getUsers() {
  var saved = localStorage.getItem("users");
  if (saved == null) {
    var list = [
      { username: "ahmed", password: "1234", role: "student" },
      { username: "admin", password: "admin", role: "admin" },
    ];
    localStorage.setItem("users", JSON.stringify(list));
    return list;
  }
  return JSON.parse(saved);
}

function saveUsers(list) {
  localStorage.setItem("users", JSON.stringify(list));
}

// The logged in user is saved under the key "user"
function getUser() {
  var saved = localStorage.getItem("user");
  if (saved == null) {
    return null;
  }
  return JSON.parse(saved);
}

function goHome(user) {
  if (user.role == "admin") {
    window.location.href = "admin-dashboard.html";
  } else {
    window.location.href = "student-dashboard.html";
  }
}

function logout() {
  localStorage.removeItem("user");
  window.location.href = "login.html";
}

// Call this at the top of every protected page
function checkLogin(role) {
  var user = getUser();
  if (user == null) {
    window.location.href = "login.html";
  } else if (user.role != role) {
    goHome(user);
  }
}

// ===== Registered courses (saved for each student) =====
function getMyCodes() {
  var user = getUser();
  var saved = localStorage.getItem("my_" + user.username);
  if (saved == null) {
    return [];
  }
  return JSON.parse(saved);
}

function saveMyCodes(codes) {
  var user = getUser();
  localStorage.setItem("my_" + user.username, JSON.stringify(codes));
}

function getMyCourses() {
  var list = getCourses();
  var codes = getMyCodes();
  var mine = [];
  for (var i = 0; i < codes.length; i++) {
    var index = findIndex(list, codes[i]);
    if (index != -1) {
      mine.push(list[index]);
    }
  }
  return mine;
}

function getMyCredits() {
  var mine = getMyCourses();
  var total = 0;
  for (var i = 0; i < mine.length; i++) {
    total = total + mine[i].credits;
  }
  return total;
}

// ===== Register and drop =====
function registerCourse(code) {
  var list = getCourses();
  var codes = getMyCodes();
  var course = list[findIndex(list, code)];

  if (codes.indexOf(code) != -1) {
    showMessage("You are already registered in this course.", "error");
    return false;
  }
  if (course.taken >= course.seats) {
    showMessage("Sorry, this course is full.", "error");
    return false;
  }
  var mine = getMyCourses();
  for (var i = 0; i < mine.length; i++) {
    if (mine[i].day == course.day && mine[i].time == course.time) {
      showMessage("Time conflict with " + mine[i].code + ".", "error");
      return false;
    }
  }
  if (getMyCredits() + course.credits > maxCredits) {
    showMessage("You cannot register more than " + maxCredits + " credit hours.", "error");
    return false;
  }

  course.taken = course.taken + 1;
  codes.push(code);
  saveCourses(list);
  saveMyCodes(codes);
  showMessage("You are now registered in " + course.code + ".", "success");
  return true;
}

function dropCourse(code) {
  var list = getCourses();
  var codes = getMyCodes();
  var position = codes.indexOf(code);
  if (position == -1) {
    return false;
  }
  codes.splice(position, 1);
  var course = list[findIndex(list, code)];
  if (course != null && course.taken > 0) {
    course.taken = course.taken - 1;
  }
  saveCourses(list);
  saveMyCodes(codes);
  showMessage("Course " + code + " was dropped.", "success");
  return true;
}

// ===== Seat helpers =====
function seatPercent(course) {
  return Math.round((course.taken / course.seats) * 100);
}

function seatClass(course) {
  var left = course.seats - course.taken;
  if (left <= 0) {
    return "full";
  }
  if (left <= 5) {
    return "low";
  }
  return "";
}

function seatText(course) {
  var left = course.seats - course.taken;
  if (left <= 0) {
    return "Full";
  }
  return left + " seats left";
}

// ===== Navbar, footer and message =====
function makeLink(page, text, active) {
  var css = "";
  if (page == active) {
    css = ' class="active"';
  }
  return '<a href="' + page + '"' + css + ">" + text + "</a>";
}

function showNavbar(active) {
  var user = getUser();
  var links = "";

  if (user == null) {
    links = makeLink("login.html", "Login", active);
  } else if (user.role == "admin") {
    links = makeLink("admin-dashboard.html", "Admin Dashboard", active);
  } else {
    links = makeLink("student-dashboard.html", "Dashboard", active);
    links += makeLink("course-list.html", "Courses", active);
    links += makeLink("my-schedule.html", "My Schedule", active);
  }

  if (user != null) {
    links += '<span class="user-chip" id="chipName"></span>';
    links += '<button class="logout-btn" onclick="logout()">Logout</button>';
  }

  document.getElementById("navbar").innerHTML =
    '<nav class="navbar">' +
    '<a class="brand" href="login.html"><div class="badge">FCI</div>' +
    "<div><b>FCAI</b><small> Helwan University </small></div></a>" +
    '<div class="nav-links">' +
    links +
    "</div></nav>";

  if (user != null) {
    document.getElementById("chipName").textContent = user.username;
  }
}

function showFooter() {
  document.getElementById("footer").innerHTML =
    '<div class="footer">&copy; 2026 FCAI - Helwan University Course Registration System.</div>';
}

function showMessage(text, type) {
  var box = document.getElementById("toast");
  if (box == null) {
    box = document.createElement("div");
    box.id = "toast";
    document.body.appendChild(box);
  }
  box.textContent = text;
  box.className = "show " + type;
  setTimeout(function () {
    box.className = "";
  }, 2500);
}
