import userManager from "../utils/userManager.js";

function updateUserElements() {
  let user = userManager.getUser();
  if (!user) return;

  document.querySelectorAll("[data-user]").forEach((el) => {
    let key = el.getAttribute("data-user");

    if (!user[key]) return;

    if (el.tagName === "IMG") {
      el.src = `/medicTlms/global_asset/profilepic/${user[key]}`;
    } else {
      el.textContent = user[key];
    }
  });
}

function updateRoleBasedElements() {
  document.querySelectorAll("[data-role]").forEach((el) => {
    let requiredRoles = el
      .getAttribute("data-role")
      .split(",")
      .map((r) => r.trim());

    let hasRole = requiredRoles.some((role) => userManager.hasRole(role));

    if (hasRole) {
      el.style.visibility = "visible";
    } else {
      console.log("Was here");
      el.remove();
    }
  });
}

// **🔥 Load cached user data instantly (prevents empty spaces)**
updateUserElements();
// updateRoleBasedElements();

// **🔥 After the page loads, fetch fresh user data**
window.onload = async function () {
  let success = await userManager.fetchUserData();
  if (success) {
    updateUserElements();
    updateRoleBasedElements();
    console.log("FetchstaffData.js: ", userManager.getUser());
    console.log("FetchstaffData.js: ", userManager.getRoles());
  }
};
