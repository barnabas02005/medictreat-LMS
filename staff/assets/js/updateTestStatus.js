// Neutral Test Request
async function neutralTestRequest(event, value = 1, btnClick) {
  const targetElement = event.currentTarget;
  const bookId = targetElement.dataset.bookId;

  const sourceUrl = "../api/dataQuery.php";
  targetElement.textContent = "Processing...";

  const updateTestRequestQuery = {
    queryType: "UPDATE",
    queryBuilder: {
      table: { name: "booked_test", dbKey: "comp" },
      values: {
        status: value,
      },
      where: [
        { field: "booked_test.id", operator: "=", value: bookId },
        { field: "booked_test.status", operator: "!=", value: "-8" },
      ],
    },
  };

  try {
    const data = await fetchDataWithQuery(sourceUrl, updateTestRequestQuery);
    console.log("Success:", data);
    // processTemplate(document.querySelector(".all-listings"), {});
    // refreshTemplates("body", {});
    if(data.message === "Update successful.") {
      // const targetElementParent =  targetElement.parentElement;
      if(btnClick === "approve") {
        targetElement.textContent = "👍Approved";
        targetElement.style.background = "";
        targetElement.onclick = function(e) {
          approveTestRequest(e, 22);  // Replace this with your actual removeRole function logic
        };
      }
      else if(btnClick === "cancel") {
        targetElement.textContent = "❌ Cancel";
        targetElement.style.background = "";
        targetElement.onclick = function(e) {
          cancelTestRequest(e, -1);  // Replace this with your actual removeRole function logic
        };
      }
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

// Aprrove Test Request
async function approveTestRequest(event, value = 22) {
  const targetElement = event.currentTarget;
  const bookId = targetElement.dataset.bookId;

  const sourceUrl = "../api/dataQuery.php";
  targetElement.textContent = "Processing...";

  const updateTestRequestQuery = {
    queryType: "UPDATE",
    queryBuilder: {
      table: { name: "booked_test", dbKey: "comp" },
      values: {
        status: value,
      },
      where: [
        { field: "booked_test.id", operator: "=", value: bookId },
        { field: "booked_test.status", operator: "!=", value: "-8" },
      ],
    },
  };

  try {
    const data = await fetchDataWithQuery(sourceUrl, updateTestRequestQuery);
    console.log("Success:", data);
    // processTemplate(document.querySelector(".all-listings"), {});
    // refreshTemplates("body", {});
    if(data.message === "Update successful.") {
      // const targetElementParent =  targetElement.parentElement;
      targetElement.textContent = "Approved";
      targetElement.style.background = "var(--completed)";
      // console.log("Target Element Parent: ", targetElementParent);

      targetElement.onclick = function(e) {
        neutralTestRequest(e, 1, "approve");  // Replace this with your actual removeRole function logic
      };
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

// Cancel test request
async function cancelTestRequest(event, value = -1) {
  const targetElement = event.currentTarget;
  const bookId = targetElement.dataset.bookId;

  const sourceUrl = "../api/dataQuery.php";
  targetElement.textContent = "Processing...";

  const updateTestRequestQuery = {
    queryType: "UPDATE",
    queryBuilder: {
      table: { name: "booked_test", dbKey: "comp" },
      values: {
        status: value,
      },
      where: [
        { field: "booked_test.id", operator: "=", value: bookId },
        { field: "booked_test.status", operator: "!=", value: "-8" },
      ],
    },
  };

  try {
    const data = await fetchDataWithQuery(sourceUrl, updateTestRequestQuery);
    console.log("Success:", data);
    if(data.message === "Update successful.") {
      // const targetElementParent =  targetElement.parentElement;
      targetElement.textContent = "Canceled";
      targetElement.style.background = "crimson";
      // console.log("Target Element Parent: ", targetElementParent);

      targetElement.onclick = function(e) {
        neutralTestRequest(e, 1, "cancel");  // Replace this with your actual removeRole function logic
      };
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

// Aprrove Test Request
async function MarkTestResult(event, value = 22) {
  const targetElement = event.currentTarget;
  const bookId = targetElement.dataset.bookId;

  const sourceUrl = "../api/dataQuery.php";
  targetElement.textContent = "Processing...";

  const updateTestRequestQuery = {
    queryType: "UPDATE",
    queryBuilder: {
      table: { name: "booked_test", dbKey: "comp" },
      values: {
        status: value,
      },
      where: [
        { field: "booked_test.id", operator: "=", value: bookId },
        { field: "booked_test.status", operator: "!=", value: "-8" },
      ],
    },
  };

  try {
    const data = await fetchDataWithQuery(sourceUrl, updateTestRequestQuery);
    console.log("Success:", data);
    // processTemplate(document.querySelector(".all-listings"), {});
    // refreshTemplates("body", {});
    if(data.message === "Update successful.") {
      const targetElementParent =  targetElement.parentElement;
      targetElement.style.background = "var(--completed)";
      targetElement.style.color = "var(--bg-white)";
      targetElement.textContent = "✓✓ Completed";
      targetElement.style.transition = "background 0.6s ease-in-out";
      // console.log("Target Element Parent: ", targetElementParent);
        // Change the onClick event to call the removeRole function instead of assignRole
        targetElement.onclick = function(e) {
          unMarkTestResult(e, 22);  // Replace this with your actual removeRole function logic
        };
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

// Aprrove Test Request
async function unMarkTestResult(event, value = 22) {
  const targetElement = event.currentTarget;
  const bookId = targetElement.dataset.bookId;

  const sourceUrl = "../api/dataQuery.php";
  targetElement.textContent = "Processing...";

  const updateTestRequestQuery = {
    queryType: "UPDATE",
    queryBuilder: {
      table: { name: "booked_test", dbKey: "comp" },
      values: {
        status: value,
      },
      where: [
        { field: "booked_test.id", operator: "=", value: bookId },
        { field: "booked_test.status", operator: "!=", value: "-8" },
      ],
    },
  };

  try {
    const data = await fetchDataWithQuery(sourceUrl, updateTestRequestQuery);
    console.log("Success:", data);
    // processTemplate(document.querySelector(".all-listings"), {});
    // refreshTemplates("body", {});
    if(data.message === "Update successful.") {
      const targetElementParent =  targetElement.parentElement;
      targetElement.style.background = "";
      targetElement.style.color = "";
      targetElement.textContent = "Mark as completed";
      targetElement.style.transition = "background 0.6s ease-in-out";
      // console.log("Target Element Parent: ", targetElementParent);
      targetElement.onclick = function(e) {
        MarkTestResult(e, 8);  // Replace this with your actual removeRole function logic
      };
    }
  } catch (error) {
    console.error("Error:", error);
  }
}