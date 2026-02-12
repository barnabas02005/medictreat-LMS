/**
 * Fades out an element over the given duration (in ms)
 * and returns a promise that resolves when the fade is complete.
 * @param {HTMLElement} element - The element to fade out.
 * @param {number} duration - Duration of the fade in milliseconds.
 * @returns {Promise}
 */
function fadeOut(element, duration = 500) {
  return new Promise((resolve) => {
    element.style.transition = `opacity ${duration}ms`;
    element.style.opacity = 0;
    setTimeout(() => {
      resolve();
    }, duration);
  });
}

/**
 * Fades in an element over the given duration (in ms)
 * @param {HTMLElement} element - The element to fade in.
 * @param {number} duration - Duration of the fade in milliseconds.
 */
function fadeIn(element, duration = 500) {
  element.style.opacity = 0;
  element.style.transition = `opacity ${duration}ms`;
  // Use requestAnimationFrame to ensure styles are applied
  requestAnimationFrame(() => {
    element.style.opacity = 1;
  });
}

/**
 * Dynamically populates a container's template using data from an API.
 * Only elements with a data-field attribute are updated.
 * If a field is missing, "undefined" is shown.
 *
 * @param {string} apiUrl - The API endpoint to fetch data from.
 * @param {string} containerId - The ID of the container to populate.
 */
function populateData(apiUrl, containerId) {
  fetch(apiUrl)
    .then((response) => response.json())
    .then((data) => {
      const container = document.getElementById(containerId);
      // Get the original skeleton loader template element
      const template = container.querySelector(".template");

      // Fade out the skeleton template before replacing it
      fadeOut(template, 500).then(() => {
        // Clear the container once the fade-out is complete
        container.innerHTML = "";

        // Create clones for each data row
        data.forEach((item) => {
          // Clone the template (our skeleton loader)
          const clone = template.cloneNode(true);
          // Remove skeleton styling and ensure it starts hidden for fade-in
          clone.classList.remove("skeleton-loader");
          clone.style.opacity = 0;

          // Update only elements with a data-field attribute
          clone.querySelectorAll("[data-field]").forEach((element) => {
            const field = element.getAttribute("data-field");
            if (item.hasOwnProperty(field)) {
              if (
                element.tagName === "IMG" ||
                element.classList.contains("img-placeholder")
              ) {
                if (!(element.tagName === "IMG")) {
                  const img = document.createElement("img");
                  img.src = item[field];
                  img.alt = item["title"] || "Image";
                  element.replaceWith(img);
                } else {
                  element.src = item[field];
                  element.alt = item["title"] || "Image";
                }
              } else {
                element.textContent = item[field];
              }
            } else {
              element.textContent = "undefined";
            }
          });

          // Append the clone to the container
          container.appendChild(clone);
          // Fade the clone in for a smooth appearance
          fadeIn(clone, 500);
        });
      });
    })
    .catch((error) =>
      console.error(`Error fetching data for ${containerId}:`, error)
    );
}

// Populate the view with data (example for card view)
populateData("gallery.php", "card-view");
populateData("articles.php", "list-view");
populateData("tabs.php", "tabs-view");
