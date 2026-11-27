// If the user is already logged in, the login page is skipped
var currentUser = getUser();
if (currentUser != null) {
  goHome(currentUser);
}

showNavbar("login.html");
showFooter();

var mode = "login";

function showTab(tab) {
  mode = tab;
  document.getElementById("error").textContent = "";
  if (tab == "login") {
    document.getElementById("tabLogin").className = "on";
    document.getElementById("tabSign").className = "";
    document.getElementById("role").style.display = "block";
    document.getElementById("roleLabel").style.display = "block";
    document.getElementById("goBtn").textContent = "Log in";
  } else {
    document.getElementById("tabLogin").className = "";
    document.getElementById("tabSign").className = "on";
    document.getElementById("role").style.display = "none";
    document.getElementById("roleLabel").style.display = "none";
    document.getElementById("goBtn").textContent = "Create student account";
  }
}

function submitForm() {
  var username = document.getElementById("username").value.trim();
  var password = document.getElementById("password").value;
  var role = document.getElementById("role").value;
  var error = document.getElementById("error");
  var users = getUsers();

  if (username == "" || password == "") {
    error.textContent = "Please enter your username and password.";
    return;
  }

  if (mode == "sign") {
    if (password.length < 4) {
      error.textContent = "Password must be at least 4 characters.";
      return;
    }
    for (var i = 0; i < users.length; i++) {
      if (users[i].username == username) {
        error.textContent = "This username is already taken.";
        return;
      }
    }
    var newUser = { username: username, password: password, role: "student" };
    users.push(newUser);
    saveUsers(users);
    localStorage.setItem("user", JSON.stringify(newUser));
    goHome(newUser);
    return;
  }

  for (var j = 0; j < users.length; j++) {
    if (users[j].username == username && users[j].password == password && users[j].role == role) {
      localStorage.setItem("user", JSON.stringify(users[j]));
      goHome(users[j]);
      return;
    }
  }
  error.textContent = "Wrong username, password or portal type.";
}

document.addEventListener("keydown", function (event) {
  if (event.key == "Enter") {
    submitForm();
  }
});
