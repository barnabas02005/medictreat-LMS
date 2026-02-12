document.addEventListener("DOMContentLoaded", function () {
  const tabs = document.querySelectorAll(".tab");
  const tabList = document.querySelectorAll(".tab-list");
  const tabSearch = document.getElementById("tabSearch");

  // Set "All" as the default active tab
  const allTab = document.querySelector('.tab[data-category="all"]');
  if (allTab) {
    allTab.classList.add("active");
  }

  // Show all test lists by default
  tabList.forEach((list) => list.classList.add("active"));

  //  Handle Tab Clicks
  tabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      let category = tab.dataset.category;

      //  Toogle active tab
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      //  Show only the relevant tab-list
      tabList.forEach((list) => {
        list.classList.remove("active");
        if (category === "all") {
          list.classList.add("active"); // Show all categoies
        } else if (list.id === category) {
          list.classList.add("active");
        }
      });
      tabSearch.value = "";
      filterTabList(""); // Show all tab list again
    });
  });

  tabSearch.addEventListener("input", function () {
    let query = tabSearch.value.toLowerCase();
    filterTabList(query);
  });

  function filterTabList(query) {
    let cleanQuery = query.trim().toLowerCase();
    let found = false;

    document.querySelectorAll(".tab-list").forEach((list) => {
      let categoryMatches = false; // Track if any label in the category matches

      list.querySelectorAll("label").forEach((label) => {
        let labelText =
          label
            .querySelector(".label-text")
            ?.textContent.trim()
            .toLowerCase() || "";

        if (cleanQuery.length === 0 || labelText.includes(cleanQuery)) {
          label.style.display = "flex"; // Show only matching labels
          categoryMatches = true;
          found = true;
        } else {
          label.style.display = "none"; // Hide non-matching labels
        }
      });

      // Show the category only if it has matching labels
      list.style.display = categoryMatches ? "block" : "none";
    });

    // Show "Not Found" message if no matches exist
    let notFoundMessage = document.getElementById("notFoundMessage");
    if (!found) {
      notFoundMessage.style.display = "block";
    } else {
      notFoundMessage.style.display = "none";
    }
  }
});
