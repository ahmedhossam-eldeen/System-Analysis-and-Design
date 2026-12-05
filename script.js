const days = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"], MAX_CREDITS = 12;
let toastTimer, currentUser = null, waitlist = [];

const users = [
  { id: 1, role: "admin", name: "Admin", email: "admin@uni.com", password: "admin", notifications: [], unread: 0 },
  { id: 2, role: "student", name: "Ahmed", email: "ahmed@uni.com", password: "1234", phone: "01000000000", level: 1, completed: ["CS101"], notifications: [], unread: 0 },
  { id: 3, role: "student", name: "Sara", email: "sara@uni.com", password: "1234", phone: "01111111111", level: 2, completed: ["CS101", "CS201"], notifications: [], unread: 0 }
];
let courses = [
  { code: "CS101", name: "Intro to Programming", hours: 3, day: "Sat", start: "09:00", end: "11:00", capacity: 30, registeredCount: 0, prereq: "" },
  { code: "CS201", name: "Data Structures", hours: 3, day: "Sun", start: "09:00", end: "11:00", capacity: 30, registeredCount: 0, prereq: "CS101" },
  { code: "CS301", name: "Databases", hours: 3, day: "Mon", start: "12:00", end: "14:00", capacity: 30, registeredCount: 0, prereq: "CS201" },
  { code: "CS401", name: "Artificial Intelligence", hours: 3, day: "Wed", start: "09:00", end: "11:00", capacity: 30, registeredCount: 0, prereq: "CS301" },
  { code: "MA101", name: "Calculus", hours: 3, day: "Sun", start: "10:00", end: "12:00", capacity: 30, registeredCount: 0, prereq: "" },
  { code: "PH101", name: "Physics", hours: 3, day: "Mon", start: "09:00", end: "11:00", capacity: 1, registeredCount: 1, prereq: "" },
  { code: "EN101", name: "English", hours: 2, day: "Tue", start: "12:00", end: "14:00", capacity: 30, registeredCount: 0, prereq: "" },
  { code: "HU101", name: "Humanities", hours: 3, day: "Thu", start: "09:00", end: "11:00", capacity: 30, registeredCount: 0, prereq: "" },
  { code: "ST101", name: "Statistics", hours: 3, day: "Tue", start: "09:00", end: "11:00", capacity: 30, registeredCount: 0, prereq: "" }
];
let registrations = [{ student: 3, code: "PH101", date: "2026-09-01", status: "Confirmed" }];

// Helpers
const $ = id => document.getElementById(id);
const findCourse = code => courses.find(c => c.code === code);
const findUser = id => users.find(u => u.id === id);
const minutes = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const myRegistrations = () => registrations.filter(r => r.student === currentUser.id);
const myCredits = () => myRegistrations().reduce((s, r) => s + findCourse(r.code).hours, 0);
const log = text => $("log").textContent += text + "\n";

function say(text, type) {
  clearTimeout(toastTimer);
  $("toast").textContent = text;
  $("toast").className = "show " + type;
  toastTimer = setTimeout(() => $("toast").className = "", 3500);
}
function notify(user, text) {
  user.notifications.unshift(text);
  user.unread++;
  showNotifications();
}
function seatsBar(c) {
  const pct = Math.min(100, (c.registeredCount / c.capacity) * 100);
  return `${c.registeredCount} of ${c.capacity}<div class='bar${c.registeredCount >= c.capacity ? " full" : ""}'><div style='width:${pct}%'></div></div>`;
}
function openView(id) {
  document.querySelectorAll(".view").forEach(v => v.classList.add("hidden"));
  $(id).classList.remove("hidden");
  $("pageTitle").textContent = $(id).dataset.title;
  const menuId = id === "courseFormView" ? "adminCoursesView" : id;
  document.querySelectorAll("#sidebar button[data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === menuId));
  if (id === "notificationsView") { currentUser.unread = 0; showNotifications(); }
  window.scrollTo(0, 0);
}
function renderAll() {
  if (currentUser.role === "student") { showCourses(); showSchedule(); showProfile(); }
  else { showAdminCourses(); showRecords(); }
  showNotifications();
}

// Auth & Profile
const showSignup = () => { $("loginForm").classList.add("hidden"); $("signupForm").classList.remove("hidden"); };
const showLogin = () => { $("signupForm").classList.add("hidden"); $("loginForm").classList.remove("hidden"); };
const fillLogin = (email, password) => { $("loginEmail").value = email; $("loginPassword").value = password; };

function login(email, password) {
  log(`login(${email}, ****)`);
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) { log("return false"); return false; }
  currentUser = user;
  log("return true");
  return true;
}
function onLogin() {
  $("log").textContent = "";
  if (!login($("loginEmail").value.trim(), $("loginPassword").value)) return say("Login failed. Check your email and password.", "error");
  const isStudent = currentUser.role === "student";
  $("userName").textContent = currentUser.name;
  $("userRole").textContent = isStudent ? "Student" : "Administrator";
  $("authScreen").classList.add("hidden");
  $("appShell").className = currentUser.role;
  renderAll();
  openView(isStudent ? "coursesView" : "adminCoursesView");
  say(`Welcome, ${currentUser.name}!`, "ok");
}
function logout() {
  currentUser = null;
  $("loginPassword").value = "";
  $("appShell").className = "hidden";
  $("authScreen").classList.remove("hidden");
}
function createAccount() {
  const name = $("newName").value.trim(), email = $("newEmail").value.trim(), password = $("newPassword").value;
  if (!name || !email || password.length < 4) return say("Fill in all fields. The password needs at least 4 characters.", "error");
  if (users.find(u => u.email === email)) return say("An account with this email already exists.", "error");
  users.push({ id: users.length + 1, role: "student", name, email, password, phone: "", level: 1, completed: [], notifications: ["Welcome to Course Registration!"], unread: 1 });
  showLogin();
  fillLogin(email, password);
  say("Account created. Press Log in to continue.", "ok");
}
function resetPassword() {
  const newPass = $("changePassword").value;
  if ($("oldPassword").value !== currentUser.password) return say("The current password is wrong.", "error");
  if (newPass.length < 4) return say("The new password needs at least 4 characters.", "error");
  currentUser.password = newPass;
  $("oldPassword").value = $("changePassword").value = "";
  say("Password changed.", "ok");
}
function showProfile() {
  [["pEmail","email"],["pName","name"],["pPhone","phone"],["pLevel","level"]].forEach(([id, k]) => $(id).value = currentUser[k]);
}
function saveProfile() {
  const name = $("pName").value.trim();
  if (!name) return say("Name is required.", "error");
  currentUser.name = name;
  currentUser.phone = $("pPhone").value.trim();
  currentUser.level = Number($("pLevel").value);
  $("userName").textContent = name;
  say("Profile saved.", "ok");
}

// Student: Courses & Registration
function courseAction(c) {
  if (currentUser.completed.includes(c.code)) return "<span class='badge gray'>Completed</span>";
  if (myRegistrations().some(r => r.code === c.code)) return "<span class='badge green'>Registered</span>";
  if (waitlist.some(w => w.student === currentUser.id && w.code === c.code)) return "<span class='badge amber'>On waitlist</span>";
  if (c.registeredCount >= c.capacity) return `<button class='btn-small' onclick="joinCourseWaitlist('${c.code}')">Join waitlist</button>`;
  return `<button class='btn-small solid' onclick="registerForCourse('${c.code}')">Register</button>`;
}
function showCourses() {
  const text = $("search").value.toLowerCase(), day = $("dayFilter").value;
  const rows = courses.filter(c => (c.code + c.name).toLowerCase().includes(text) && (!day || c.day === day)).map(c => {
    const met = !c.prereq || currentUser.completed.includes(c.prereq);
    const req = !c.prereq ? "<span class='muted'>None</span>" : `<span class='${met ? "ok-text" : "missing-text"}'>${c.prereq}${met ? "" : " (not completed)"}</span>`;
    return `<tr><td><strong>${c.code}</strong><small>${c.name}</small></td><td>${c.day}<small>${c.start} - ${c.end}</small></td><td>${c.hours}</td><td>${seatsBar(c)}</td><td>${req}</td><td>${courseAction(c)}</td></tr>`;
  }).join("");
  $("coursesTable").innerHTML = `<table><tr><th>Course</th><th>When</th><th>Hours</th><th>Seats taken</th><th>Requires</th><th></th></tr>${rows || "<tr><td colspan='6' class='muted'>No courses match your search. Try a different word or day.</td></tr>"}</table>`;
  $("creditsText").textContent = `${myCredits()} of ${MAX_CREDITS}`;
  $("creditsBar").style.width = `${(myCredits() / MAX_CREDITS) * 100}%`;
}

function logCheck(name, res) { log(`${name}() -> ${res}`); return res; }
const checkPrerequisites = c => logCheck("checkPrerequisites", !c.prereq || currentUser.completed.includes(c.prereq));
const detectTimeConflicts = c => logCheck("detectTimeConflicts", myRegistrations().some(r => { const x = findCourse(r.code); return x.day === c.day && x.start < c.end && c.start < x.end; }));
const validateCreditHoursLimit = c => logCheck("validateCreditHoursLimit", myCredits() + c.hours <= MAX_CREDITS);
const checkCourseCapacity = c => logCheck("checkCourseCapacity", c.registeredCount < c.capacity);
const reject = reason => { log(`registrationRejected("${reason}")`); say(`Can't register: ${reason}.`, "error"); };

function registerForCourse(code) {
  const course = findCourse(code);
  $("log").textContent = "";
  log(`clickRegisterCourse(${code})`);
  if (!checkPrerequisites(course)) return reject(`you haven't completed ${course.prereq}`);
  if (detectTimeConflicts(course)) return reject("it overlaps with a course you already have");
  if (!validateCreditHoursLimit(course)) return reject(`you would pass the limit of ${MAX_CREDITS} credit hours`);
  if (!checkCourseCapacity(course)) return reject("the course is full");

  registrations.push({ student: currentUser.id, code, date: new Date().toLocaleDateString(), status: "Pending" });
  course.registeredCount++;
  log("createRegistrationRecord()\nincrementRegisteredCount()\nregistrationConfirmed()");
  notify(currentUser, `You registered in ${code} - ${course.name}`);
  renderAll();
  say(`You're registered in ${code}.`, "ok");
}
function joinCourseWaitlist(code) {
  $("log").textContent = "";
  log(`joinCourseWaitlist(${code})`);
  waitlist.push({ student: currentUser.id, code });
  notify(currentUser, `You joined the waitlist of ${code}`);
  renderAll();
  say(`You're on the waitlist for ${code}. We'll notify you when a seat opens.`, "ok");
}
function removeRegistration(studentId, code) {
  registrations = registrations.filter(r => !(r.student === studentId && r.code === code));
  findCourse(code).registeredCount--;
  const next = waitlist.find(w => w.code === code);
  if (next) {
    waitlist = waitlist.filter(w => w !== next);
    notify(findUser(next.student), `A seat is now available in ${code}. Register now!`);
    log("sendSystemNotification() to the waitlist student");
  }
}
function dropCourse(code) {
  $("log").textContent = "";
  log(`dropCourse(${code})`);
  removeRegistration(currentUser.id, code);
  notify(currentUser, `You dropped ${code}`);
  renderAll();
  say(`You dropped ${code}.`, "ok");
}

// Student: Schedule
function generateWeeklySchedule() {
  const mine = myRegistrations();
  const hoursCol = Array.from({ length: 12 }, (_, i) => `<div>${i + 8}:00</div>`).join("");
  const dayCols = days.map(d => {
    const slots = mine.map(r => {
      const c = findCourse(r.code);
      if (c.day !== d) return "";
      const top = (minutes(c.start) - 480) * 0.8, h = (minutes(c.end) - minutes(c.start)) * 0.8;
      return `<div class='slot ${r.status}' style='top:${top}px;height:${h}px'><b>${c.code}</b><br>${c.name}<br>${c.start} - ${c.end}</div>`;
    }).join("");
    return `<div class='day'><div class='day-name'>${d}</div><div class='day-body'>${slots}</div></div>`;
  }).join("");
  return `<div class='week'><div class='hours'>${hoursCol}</div>${dayCols}</div><p class='legend'>Solid blocks are confirmed. Dashed blocks are waiting for your confirmation.</p>`;
}
function showSchedule() {
  const mine = myRegistrations();
  $("myCourses").innerHTML = mine.map(r => {
    const c = findCourse(r.code);
    return `<div class='mini-row'><div><strong>${c.code}</strong><small>${c.name}</small></div><div><span class='badge ${r.status === "Confirmed" ? "green" : "amber"}'>${r.status}</span> <button class='btn-small danger' onclick="dropCourse('${c.code}')">Drop</button></div></div>`;
  }).join("") || "<p class='muted'>No courses yet. Pick some from Browse courses.</p>";
  $("creditsLine").textContent = `${myCredits()} of ${MAX_CREDITS} credit hours`;
  $("weekly").innerHTML = generateWeeklySchedule();
  $("waitlistBox").innerHTML = waitlist.filter(w => w.student === currentUser.id).map(w => `<span class='badge amber'>${w.code}</span> `).join("") || "<p class='muted'>You aren't on any waitlist.</p>";
}
function confirmSchedule() {
  const mine = myRegistrations();
  if (!mine.length) return say("Register for at least one course first.", "error");
  mine.forEach(r => r.status = "Confirmed");
  notify(currentUser, "Your schedule is confirmed");
  renderAll();
  say("Your schedule is confirmed.", "ok");
}

// Admin
function showAdminCourses() {
  const rows = courses.map(c => `<tr><td><strong>${c.code}</strong><small>${c.name}</small></td><td>${c.day}<small>${c.start} - ${c.end}</small></td><td>${c.hours}</td><td>${seatsBar(c)}</td><td><input class='cap-input' type='number' min='1' id='cap_${c.code}' value='${c.capacity}'><button class='btn-small' onclick="manageCourseCapacity('${c.code}')">Set</button></td><td>${c.prereq || "<span class='muted'>None</span>"}</td><td class='row-actions'><button class='btn-small' onclick="openCourseForm('${c.code}')">Edit</button><button class='btn-small danger' onclick="deleteCourse('${c.code}')">Delete</button></td></tr>`).join("");
  $("adminCourses").innerHTML = `<table><tr><th>Course</th><th>When</th><th>Hours</th><th>Seats</th><th>Capacity</th><th>Requires</th><th></th></tr>${rows}</table>`;
  $("adminSummary").textContent = `${courses.length} courses, ${users.filter(u => u.role === "student").length} students, ${registrations.length} registrations`;
}
function openCourseForm(code) {
  const c = code ? findCourse(code) : {};
  [["cCode","code"],["cName","name"],["cHours","hours"],["cDay","day"],["cStart","start"],["cEnd","end"],["cCapacity","capacity"],["cPrereq","prereq"]]
    .forEach(([id, k]) => $(id).value = c[k] ?? (k === "day" ? "Sat" : ""));
  $("cCode").disabled = !!code;
  $("formTitle").textContent = code ? `Edit ${code}` : "Add course";
  openView("courseFormView");
}
function saveCourse() {
  const isUpdate = $("cCode").disabled;
  const data = {
    code: $("cCode").value.trim().toUpperCase(), name: $("cName").value.trim(), hours: Number($("cHours").value),
    day: $("cDay").value, start: $("cStart").value, end: $("cEnd").value,
    capacity: Number($("cCapacity").value), prereq: $("cPrereq").value.trim().toUpperCase()
  };
  if (!data.code || !data.name || data.hours <= 0 || data.capacity <= 0 || !data.start || !data.end) return say("Fill in every field except the prerequisite.", "error");
  if (data.start >= data.end || data.start < "08:00" || data.end > "20:00") return say("Times must be between 08:00 and 20:00, and the start must be before the end.", "error");
  if (data.prereq && !findCourse(data.prereq)) return say(`The prerequisite course ${data.prereq} does not exist.`, "error");
  if (!isUpdate && findCourse(data.code)) return say(`A course with the code ${data.code} already exists.`, "error");
  if (isUpdate) {
    const old = findCourse(data.code);
    if (data.capacity < old.registeredCount) return say(`Capacity can't be lower than the ${old.registeredCount} registered students.`, "error");
    Object.assign(old, data);
  } else courses.push({ ...data, registeredCount: 0 });
  renderAll();
  openView("adminCoursesView");
  say(isUpdate ? `${data.code} updated.` : `${data.code} added.`, "ok");
}
function deleteCourse(code) {
  if (!confirm(`Delete ${code}? Students registered in it will be notified.`)) return;
  registrations.filter(r => r.code === code).forEach(r => notify(findUser(r.student), `${code} was deleted by the admin`));
  registrations = registrations.filter(r => r.code !== code);
  waitlist = waitlist.filter(w => w.code !== code);
  courses = courses.filter(c => c.code !== code);
  renderAll();
  say(`${code} deleted.`, "ok");
}
function manageCourseCapacity(code) {
  const course = findCourse(code), value = Number($("cap_" + code).value);
  if (value <= 0 || value < course.registeredCount) return say(`Capacity must be at least ${Math.max(1, course.registeredCount)} (students already registered).`, "error");
  course.capacity = value;
  renderAll();
  say(`Capacity of ${code} is now ${value}.`, "ok");
}
function showRecords() {
  const rows = users.filter(u => u.role === "student").map(u => {
    const list = registrations.filter(r => r.student === u.id).map(r => `<span class='tag'>${r.code} <button title='Remove registration' onclick="adminRemove(${u.id},'${r.code}')">&times;</button></span>`).join("");
    return `<tr><td><strong>${u.name}</strong><small>${u.email}</small></td><td>${u.level}</td><td>${u.phone || "-"}</td><td>${list || "<span class='muted'>None</span>"}</td></tr>`;
  }).join("");
  $("records").innerHTML = `<table><tr><th>Student</th><th>Level</th><th>Phone</th><th>Registered courses</th></tr>${rows}</table>`;
}
function adminRemove(studentId, code) {
  removeRegistration(studentId, code);
  notify(findUser(studentId), `The admin removed you from ${code}`);
  renderAll();
  say("Registration removed.", "ok");
}
function showNotifications() {
  $("notifications").innerHTML = currentUser.notifications.map(n => `<li>${n}</li>`).join("") || "<li class='muted'>You have no notifications yet.</li>";
  $("notifCount").textContent = currentUser.unread;
  $("notifCount").classList.toggle("hidden", currentUser.unread === 0);
}