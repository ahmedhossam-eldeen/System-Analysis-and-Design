checkLogin("student");
showNavbar("course-list.html");
showFooter();

function showDetails() {
  var code = new URLSearchParams(window.location.search).get("code");
  var list = getCourses();
  var index = findIndex(list, code);
  var box = document.getElementById("box");

  if (index == -1) {
    box.innerHTML = '<p class="empty">Course not found.</p>';
    return;
  }

  var c = list[index];
  var registered = getMyCodes().indexOf(code) != -1;
  var button = "";
  if (registered) {
    button = '<button class="btn red" onclick="drop()">Drop this course</button>';
  } else if (c.taken >= c.seats) {
    button = '<button class="btn" disabled>Course is full</button>';
  } else {
    button = '<button class="btn" onclick="register()">Register</button>';
  }

  box.innerHTML =
    '<span class="tag ' +
    seatClass(c) +
    '">' +
    seatText(c) +
    "</span>" +
    '<h1 class="page-title" style="margin-top:8px">' +
    c.name +
    "</h1>" +
    '<p class="page-sub">' +
    c.code +
    "</p><p>" +
    c.desc +
    "</p>" +
    "<dl><dt>Doctor</dt><dd>" +
    c.doctor +
    "</dd>" +
    "<dt>Day and time</dt><dd>" +
    c.day +
    ", " +
    c.time +
    "</dd>" +
    "<dt>Hall</dt><dd>" +
    c.hall +
    "</dd>" +
    "<dt>Credit hours</dt><dd>" +
    c.credits +
    "</dd>" +
    "<dt>Seats</dt><dd>" +
    c.taken +
    " of " +
    c.seats +
    " taken</dd></dl>" +
    '<div class="bar"><div class="' +
    seatClass(c) +
    '" style="width:' +
    seatPercent(c) +
    '%"></div></div>' +
    '<div class="actions" style="margin-top:16px">' +
    button +
    "</div>";
}

function register() {
  registerCourse(new URLSearchParams(window.location.search).get("code"));
  showDetails();
}

function drop() {
  dropCourse(new URLSearchParams(window.location.search).get("code"));
  showDetails();
}

showDetails();
