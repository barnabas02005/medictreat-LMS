function initializeTabs() {
  const tabs = document.querySelectorAll(".tab");
  const tabLists = document.querySelectorAll(".tab-list");
  const tabSearch = document.getElementById("tabSearch");
  const showMoreBtn = document.getElementById("tabShowMoreBtn");
  const ITEMS_PER_LOAD = 4;
  const ITEMS_PER_CATEGORY_ALL = 2;

  // Track which items have been made visible for each category
  // This will be our persistent state across tab switches
  const visibleItems = {};
  tabLists.forEach((list) => {
    const categoryId = list.getAttribute("data-category-id");
    // Store the indices of visible items for each category
    visibleItems[categoryId] = new Set();

    // Initially mark the first N items as visible
    const labels = list.querySelectorAll("label");
    const initialCount = categoryId ? ITEMS_PER_LOAD : ITEMS_PER_CATEGORY_ALL;

    for (let i = 0; i < Math.min(initialCount, labels.length); i++) {
      visibleItems[categoryId].add(i);
    }
  });

  // Set "All" as the default active tab
  const allTab = document.querySelector('.tab[data-category="all"]');
  if (allTab) {
    allTab.classList.add("active");
  } else if (tabs.length > 0) {
    tabs[0].classList.add("active");
  }

  // Apply visibility based on our persistent state

  // Function to update the show more button state
  function applyVisibility() {
    const activeTabLists = document.querySelectorAll(".tab-list.active");
    const query = tabSearch.value.trim().toLowerCase();
    let found = false;

    activeTabLists.forEach((list) => {
      const categoryId = list.getAttribute("data-category-id");
      const labels = Array.from(list.querySelectorAll("label"));

      labels.forEach((label, index) => {
        if (query.length > 0) {
          const labelText =
            label
              .querySelector(".label-text")
              ?.textContent.trim()
              .toLowerCase() || "";
          if (
            labelText.includes(query) &&
            visibleItems[categoryId].has(index)
          ) {
            label.style.display = "flex";
            found = true; // Mark that at least one item was found
          } else {
            label.style.display = "none";
          }
        } else {
          label.style.display = visibleItems[categoryId].has(index)
            ? "flex"
            : "none";
          if (visibleItems[categoryId].has(index)) {
            found = true; // Mark that at least one item is visible
          }
        }
      });
    });

    // Show "Not Found" message if no matches exist
    let notFoundMessage = document.getElementById("notFoundMessage");
    if (!found) {
      notFoundMessage.style.display = "block";
      showMoreBtn.style.display = "none"; // Hide "Show More" button if nothing is found
    } else {
      notFoundMessage.style.display = "none";
      updateShowMoreButton(); // Update "Show More" button normally
    }
  }

  function updateShowMoreButton() {
    const activeTabLists = document.querySelectorAll(".tab-list.active");
    const query = tabSearch.value.trim().toLowerCase();
    let hasMoreToShow = false;

    activeTabLists.forEach((list) => {
      const categoryId = list.getAttribute("data-category-id");
      const labels = Array.from(list.querySelectorAll("label"));

      if (query.length > 0) {
        const matchingButHidden = labels.some((label, index) => {
          const labelText =
            label
              .querySelector(".label-text")
              ?.textContent.trim()
              .toLowerCase() || "";
          return (
            labelText.includes(query) && !visibleItems[categoryId].has(index)
          );
        });

        if (matchingButHidden) {
          hasMoreToShow = true;
        }
      } else {
        if (visibleItems[categoryId].size < labels.length) {
          hasMoreToShow = true;
        }
      }
    });

    if (
      !document.querySelectorAll(
        ".tab-list.active label:not([style*='display: none'])"
      ).length
    ) {
      showMoreBtn.style.display = "none"; // Hide "Show More" button if no visible items
    } else if (hasMoreToShow) {
      showMoreBtn.style.display = "block";
      showMoreBtn.textContent = "Show More";
      showMoreBtn.style.background = "";
      showMoreBtn.style.color = "";
      showMoreBtn.disabled = false;
    } else {
      showMoreBtn.style.display = "block";
      showMoreBtn.textContent = "Nothing more to show";
      showMoreBtn.style.background = "var(--slick-dark)";
      showMoreBtn.style.color = "var(--svg-icon-light)";
      showMoreBtn.disabled = true;
    }
  }

  // Handle Show More button click
  showMoreBtn.addEventListener("click", function () {
    const activeTab = document.querySelector(".tab.active");
    const isAllTab = activeTab.dataset.category === "all";
    const query = tabSearch.value.trim().toLowerCase();

    // Get all active tab lists
    const activeTabLists = document.querySelectorAll(".tab-list.active");
    let loadedItems = false;

    activeTabLists.forEach((list) => {
      const categoryId = list.getAttribute("data-category-id");
      const labels = Array.from(list.querySelectorAll("label"));
      const itemsToLoad = isAllTab ? ITEMS_PER_CATEGORY_ALL : ITEMS_PER_LOAD;
      let itemsLoaded = 0;

      // Find hidden items (respecting any search filter)
      for (let i = 0; i < labels.length && itemsLoaded < itemsToLoad; i++) {
        // Skip already visible items
        if (visibleItems[categoryId].has(i)) continue;

        const label = labels[i];
        const labelText =
          label
            .querySelector(".label-text")
            ?.textContent.trim()
            .toLowerCase() || "";

        // If filtering, only consider items that match the query
        if (query.length > 0 && !labelText.includes(query)) continue;

        // Make this item visible
        visibleItems[categoryId].add(i);
        label.style.display = "flex";
        itemsLoaded++;
        loadedItems = true;
      }
    });

    // Update show more button visibility
    updateShowMoreButton();

    // If no items were loaded, update the button text
    if (!loadedItems) {
      showMoreBtn.textContent = "Nothing more to show";
      showMoreBtn.disabled = true;
    }
  });

  // Show all tab lists by default
  tabLists.forEach((list) => list.classList.add("active"));

  // Apply initial visibility state
  applyVisibility();

  // Handle Tab Clicks
  tabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      let category = tab.dataset.category;

      // Toggle active tab
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      // Show only the relevant tab-list
      tabLists.forEach((list) => {
        list.classList.remove("active");
        let listCategory = list.getAttribute("data-category-id");

        if (category === "all") {
          list.classList.add("active"); // Show all categories
        } else if (listCategory === category) {
          list.classList.add("active");
        }
      });

      tabSearch.value = "";
      // Apply visibility based on our persistent state
      applyVisibility();
    });
  });

  tabSearch.addEventListener("input", function () {
    applyVisibility();
  });
}
