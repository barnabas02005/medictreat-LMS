// Assign Account Role
async function assignRole(event) {
  const targetElement = event.currentTarget;
  const accountId = targetElement.dataset.accountId;
  const roleId = targetElement.dataset.roleId;
  const roleTxt = targetElement.dataset.roleTxt;

  const sourceUrl = "../api/dataQuery.php";
  targetElement.textContent = "Processing...";
  const insertValue = {
    queryType: "INSERT",
    queryBuilder: {
      table: { name: "staff_role", dbKey: "staff" },
      values: {
        staff_id: accountId,
        role_id: roleId,
        status: "1",
        date_created: getMySQLDatetime(new Date()),
      },
    },
  };

  fetchDataWithQuery(sourceUrl, insertValue)
    .then((data) => {
      console.log("Success:", data);
      // Optionally clear the form or show success message
      if(data.message === "Insert successful.") {
        const targetElementParent =  targetElement.parentElement;
        targetElement.style.background = "var(--theme-purple)";
        targetElement.style.color = "var(--bg-white)";
        targetElement.textContent = `Remove from ${roleTxt}`;
        targetElement.style.transition = "background 0.6s ease-in-out";
        // console.log("Target Element Parent: ", targetElementParent);
        
        // Change the onClick event to call the removeRole function instead of assignRole
        targetElement.onclick = function(e) {
          removeRole(e);  // Replace this with your actual removeRole function logic
        };
      }
    })
    .catch((error) => {
      console.error("Error:", error);
      alert("An error occurred while saving the test type");
    });
}

// Remove Account Role
async function removeRole(event) {
  const targetElement = event.currentTarget;
  const accountId = targetElement.dataset.accountId;
  const roleId = targetElement.dataset.roleId;
  const roleTxt = targetElement.dataset.roleTxt;

  const sourceUrl = "../api/dataQuery.php";
  targetElement.textContent = "Processing...";
  const deleteValue = {
    queryType: "DELETE",
    queryBuilder: {
      table: { name: "staff_role", dbKey: "staff" },
      where: {
        staff_id: accountId,
        role_id: roleId,
      },
    },
  };

  try {
    const data = await fetchDataWithQuery(sourceUrl, deleteValue);
    console.log("Success:", data);

    if (data.message === "Delete successful.") {
      // Update the button to reflect that role has been removed
      targetElement.style.background = "";  // Default button style
      targetElement.style.color = "";
      targetElement.textContent = `Assign to ${roleTxt}`;  // Reset text to original state

      // Optionally, reassign the onclick event back to assignRole if you want to toggle between assign/remove
      targetElement.onclick = function(e) {
        assignRole(e);  // Pass the event to assignRole
      };
    }
  } catch (error) {
    console.error("Error:", error);
    alert("An error occurred while removing the role");
  }
}