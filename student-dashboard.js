checkLogin("student");
showNavbar("student-dashboard.html");
showFooter();

function showDashboard() {
  var user = getUser();
  var mine = getMyCourses();
  var all = getCourses();
  var credits = getMyCredits();
  var openCount = 0;

  for (var i = 0; i < all.length; i++) {
    if (all[i].taken < all[i].seats) {
      openCount = openCount + 1;
    }
  }

  document.getElementById("hello").textContent = "Welcome, " + user.username;
  document.getElementById("count").textContent = mine.length;
  document.getElementById("credits").textContent = credits;
  document.getElementById("open").textContent = openCount;

  var percent = Math.round((credits / maxCredits) * 100);
  document.getElementById("ring").style.background =
    "conic-gradient(#fbbf24 " + percent + "%, rgba(255,255,255,0.25) 0)";
  document.getElementById("ringText").textContent = percent + "%";

  var body = document.getElementById("myBody");
  body.innerHTML = "";
  if (mine.length == 0) {
    body.innerHTML =
      '<tr><td colspan="6" class="empty">You have no courses yet. Click "Register more" to start.</td></tr>';
    return;
  }
  for (var j = 0; j < mine.length; j++) {
    var c = mine[j];
    body.innerHTML +=
      "<tr><td><b>" +
      c.code +
      "</b></td><td>" +
      c.name +
      "</td><td>" +
      c.doctor +
      "</td><td>" +
      c.day +
      ", " +
      c.time +
      "</td><td>" +
      c.hall +
      "</td>" +
      '<td class="actions"><a class="btn light" href="course-details.html?code=' +
      c.code +
      '">Details</a>' +
      '<button class="btn red" onclick="drop(\'' +
      c.code +
      "')\">Drop</button></td></tr>";
  }
}

function drop(code) {
  if (confirm("Drop " + code + "?")) {
    dropCourse(code);
    showDashboard();
  }
}

showDashboard();
