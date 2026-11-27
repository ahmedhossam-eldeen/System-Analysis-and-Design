checkLogin("student");
showNavbar("my-schedule.html");
showFooter();

var mine = getMyCourses();
document.getElementById("summary").textContent =
  mine.length + " courses - " + getMyCredits() + " credit hours";

// Table header: one column for each day
var head = "<tr><th>Time</th>";
for (var d = 0; d < days.length; d++) {
  head += "<th>" + days[d] + "</th>";
}
document.getElementById("head").innerHTML = head + "</tr>";

// Table body: one row for each time
var body = "";
for (var t = 0; t < times.length; t++) {
  body += "<tr><td><b>" + times[t] + "</b></td>";
  for (var j = 0; j < days.length; j++) {
    var cell = "";
    for (var i = 0; i < mine.length; i++) {
      if (mine[i].day == days[j] && mine[i].time == times[t]) {
        cell =
          '<div class="slot"><b>' + mine[i].code + "</b>" + mine[i].name + "<br>" + mine[i].hall + "</div>";
      }
    }
    body += "<td>" + cell + "</td>";
  }
  body += "</tr>";
}
document.getElementById("body").innerHTML = body;
