checkLogin("student");
showNavbar("course-list.html");
showFooter();

// Fill the day filter
for (var d = 0; d < days.length; d++) {
  document.getElementById("dayFilter").innerHTML += "<option>" + days[d] + "</option>";
}

function showCourses() {
  var list = getCourses();
  var mine = getMyCodes();
  var text = document.getElementById("search").value.toLowerCase();
  var day = document.getElementById("dayFilter").value;
  var box = document.getElementById("list");
  var html = "";

  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    var searchIn = (c.name + " " + c.code).toLowerCase();
    if (searchIn.indexOf(text) == -1) {
      continue;
    }
    if (day != "" && c.day != day) {
      continue;
    }

    var button = "";
    if (mine.indexOf(c.code) != -1) {
      button = '<button class="btn red" onclick="drop(\'' + c.code + "')\">Drop</button>";
    } else if (c.taken >= c.seats) {
      button = '<button class="btn" disabled>Full</button>';
    } else {
      button = '<button class="btn" onclick="register(\'' + c.code + "')\">Register</button>";
    }

    html +=
      '<div class="card course-card">' +
      '<span class="tag ' +
      seatClass(c) +
      '">' +
      seatText(c) +
      "</span>" +
      "<h3>" +
      c.name +
      "</h3>" +
      "<p>" +
      c.code +
      " - " +
      c.doctor +
      "</p>" +
      "<p>" +
      c.day +
      ", " +
      c.time +
      " - " +
      c.hall +
      "</p>" +
      '<div class="bar"><div class="' +
      seatClass(c) +
      '" style="width:' +
      seatPercent(c) +
      '%"></div></div>' +
      "<p>" +
      c.taken +
      " of " +
      c.seats +
      " seats taken</p>" +
      '<div class="actions"><a class="btn light" href="course-details.html?code=' +
      c.code +
      '">Details</a>' +
      button +
      "</div></div>";
  }

  if (html == "") {
    html = '<p class="empty">No courses match your search.</p>';
  }
  box.innerHTML = html;
}

function register(code) {
  registerCourse(code);
  showCourses();
}

function drop(code) {
  dropCourse(code);
  showCourses();
}

showCourses();
