class UserManager {
  constructor() {
    if (!UserManager.instance) {
      this.user = this.loadStoredUser() || null; // Load from localStorage first
      this.roles = this.loadStoredRoles() || [];
      UserManager.instance = this;
    }
    return UserManager.instance;
  }

  async fetchUserData() {
    try {
      let response = await fetch("../phpHelper/session_data.php");

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      let data = await response.json();

      if (data.error) {
        console.log("Error:", data.error);
        return false;
      }

      // Update instance and save new data to localStorage
      this.user = data.user || {};
      this.roles = data.roles || [];
      this.saveUserData(); // Save to localStorage

      // Dispatch an event so UI updates when new data arrives
      document.dispatchEvent(new Event("userDataLoaded"));
      return true;
    } catch (error) {
      console.error("Error fetching user data:", error);
      return false;
    }
  }

  getUser() {
    return this.user;
  }

  getRoles() {
    return this.roles;
  }

  hasRole(roleId) {
    return this.roles.includes(parseInt(roleId));
  }

  isRoleExisting() {
    return this.roles.length > 0;
  }

  async logout() {
    try {
      let response = await fetch("../phpHelper/signout.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      let data = await response.json();
      if (data.success) {
        console.log("User logged out successfully.");
        localStorage.removeItem("userData");
        localStorage.removeItem("userRoles");
        window.location.href = "../views/signin.html";
      } else {
        console.error("Logout failed:", data.error);
      }
    } catch (error) {
      console.error("Error logging out:", error);
    }
  }

  // Save user data to localStorage
  saveUserData() {
    localStorage.setItem("userData", JSON.stringify(this.user));
    localStorage.setItem("userRoles", JSON.stringify(this.roles));
  }

  // Load user data from localStorage
  loadStoredUser() {
    let storedUser = localStorage.getItem("userData");
    return storedUser ? JSON.parse(storedUser) : null;
  }

  // Load roles from localStorage
  loadStoredRoles() {
    let storedRoles = localStorage.getItem("userRoles");
    return storedRoles ? JSON.parse(storedRoles) : [];
  }
}

// Create an instance of the UserManager class
const userManager = new UserManager();
export default userManager;
