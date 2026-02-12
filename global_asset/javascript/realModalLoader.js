// alert("JESUS WINS");
(function () {
  "use strict";

  function PageOverflow(classname, value) {
    document.querySelector(`.${classname}`).style.overflowY = value;
  }

  // Function to show a modal and hide any others
  function showModal(modal) {
    // Remove 'show' class from all modals
    var allModals = document.querySelectorAll("[modal-content-link]");
    allModals.forEach(function (m) {
      m.classList.remove("show");
      PageOverflow("page_actual_content", "");
      modal.parentElement.style.display = "none";
    });
    modal.parentElement.style.display = "flex";
    modal.classList.add("show");
    PageOverflow("page_actual_content", "hidden");
  }

// Process external resources defined in the "head" and "endBody" attributes.
function processExternalResources(modal) {
  // Create an array on the modal to track external nodes for later removal.
  modal._externalResources = [];

  // Ensure a global registry exists for loaded JS files.
  window._loadedExternalScripts = window._loadedExternalScripts || {};

  // Helper to add files to a specified container (document.head or document.body)
  function addResources(fileList, container) {
    fileList.forEach(function (file) {
      file = file.trim();
      if (file.endsWith(".css")) {
        // For CSS, we can optionally check if it's already loaded.
        if (document.querySelector('link[href="' + file + '"]')) {
          console.log("CSS file already loaded:", file);
          return;
        }
        // Preload link for CSS
        var preloadLink = document.createElement("link");
        preloadLink.rel = "preload";
        preloadLink.href = file;
        preloadLink.as = "style";
        container.appendChild(preloadLink);
        modal._externalResources.push(preloadLink);

        // Stylesheet link
        var stylesheetLink = document.createElement("link");
        stylesheetLink.rel = "stylesheet";
        stylesheetLink.href = file;
        container.appendChild(stylesheetLink);
        modal._externalResources.push(stylesheetLink);
      } else if (file.endsWith(".js")) {
        // Check the global registry to see if this JS file has been loaded before.
        if (window._loadedExternalScripts[file]) {
          console.log("Script already loaded globally:", file);
          // return;
        }
        // Create script tag for JS file
        var script = document.createElement("script");
        script.src = file;
        container.appendChild(script);
        modal._externalResources.push(script);
        // Mark this script as loaded globally
        window._loadedExternalScripts[file] = true;
      }
    });
  }

  // Process the "head" attribute if present
  var headAttr = modal.getAttribute("head");
  if (headAttr) {
    var headFiles = [];
    try {
      headFiles = JSON.parse(headAttr);
    } catch (e) {
      headFiles = headAttr.split(",");
    }
    addResources(headFiles, document.head);
  }

  // Process the "endBody" attribute if present
  var endBodyAttr = modal.getAttribute("endBody");
  if (endBodyAttr) {
    var endBodyFiles = [];
    try {
      endBodyFiles = JSON.parse(endBodyAttr);
    } catch (e) {
      endBodyFiles = endBodyAttr.split(",");
    }
    addResources(endBodyFiles, document.body);
  }
}


  // Remove the injected external resources and 'hide' modal
  function closeModal(modal) {
    if (modal._externalResources) {
      modal._externalResources.forEach(function (node) {
        if (node.parentNode) {
          node.parentNode.removeChild(node);
        }
      });
      modal._externalResources = [];
    }
    modal.classList.remove("show");
    modal.parentElement.style.display = "none";
    PageOverflow("page_actual_content", "");
  }

  // Function to load modal content from the URL specified in "modal-content-link".
  // The "forceShow" flag indicates whether the modal should be displayed immediately after loading.
  function loadModalContent(modal, forceShow) {
    if (modal.dataset.loaded === "true") {
      // If the modal was configured with external resources (via head or endBody)
      // and those resources have been removed (empty _externalResources array),
      // then re-add them.
      if (
        (modal.hasAttribute("head") || modal.hasAttribute("endBody")) &&
        (!modal._externalResources || modal._externalResources.length === 0)
      ) {
        processExternalResources(modal);
      }
      if (forceShow) {
        showModal(modal);
        // Then reinitialize:
        reloadIt();
      }
      return;
    }

    var url = modal.getAttribute("modal-content-link");
    if (!url) return;

    fetch(url)
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        return response.text();
      })
      .then(function (html) {
        // Inject fetched HTML into the modal element
        modal.innerHTML = html;
        modal.dataset.loaded = "true";

        // Process any external resources specified
        processExternalResources(modal);
        processTemplate(modal,{});


        // validateForm();
        

        if (forceShow) {
          showModal(modal);
          reloadIt();
        }
      })
      .catch(function (error) {
        console.error("Error loading modal content from " + url + ":", error);
      });
  }

  // Initialization: set up each modal's load and close behavior.
  function initModalLoaders() {
    var rlModals = document.querySelectorAll("[modal-content-link]");
    rlModals.forEach(function (modal) {
      // Ensure the modal is hidden by default
      modal.classList.remove("show");
      modal.parentElement.style.display = "none";
      PageOverflow("page_actual_content", "");

      if (modal.hasAttribute("urgent")) {
        // Load immediately if marked as urgent.
        // Only show immediately if also marked with "shownow"
        var shouldShow = modal.hasAttribute("shownow");
        loadModalContent(modal, shouldShow);
        
        // processTemplate(modal,{});
        // console.log("ProcessTemplate", modal);
      } else {
        // For non-urgent modals, attach a click event to load and then show the modal.
        
        modal.addEventListener("click", function () {
          // console.log("ProcessTemplate", modal);
          loadModalContent(modal, true);
          // processTemplate(modal,{});
          
        });
      }

      // Listen for a click on any element with the class "close" inside the modal to trigger removal.
      modal.addEventListener("click", function (e) {
        if (e.target.classList.contains("close-rl-modal")) {
          closeModal(modal);
        }
      });
    });
  }

  // Initialize modal loaders when the DOM is fully loaded.
  document.addEventListener("DOMContentLoaded", initModalLoaders);

  // Expose functions globally if needed.
  window.loadModalContent = loadModalContent;
  window.showModal = showModal;
  window.closeModal = closeModal;
})();
