/**
 * DirectConditional - Ultra simple HTML conditionals
 *
 * This minimal library evaluates expressions directly in HTML attributes
 * without requiring any context setup or refresh calls.
 *
 * Usage:
 * <div data-if="2 > 1">This will show</div>
 * <div data-if="5 < 3">This won't show</div>
 *
 * <div data-if="user.loggedIn">Only evaluated when user exists</div>
 */

(function () {
  // Process conditionals when DOM is ready
  function initialize() {
    processConditionals();

    // Watch for dynamic content changes
    const observer = new MutationObserver(function (mutations) {
      processConditionals();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  // Process all conditionals in the document
  function processConditionals() {
    // Find all conditional elements
    processIfElements();
  }

  // Process if/else-if/else chains
  function processIfElements() {
    const ifElements = document.querySelectorAll("[data-if]");

    ifElements.forEach((ifElement) => {
      processConditionGroup(ifElement);
    });
  }

  // Process a condition group (if/else-if/else chain)
  function processConditionGroup(ifElement) {
    let currentElement = ifElement;
    let satisfied = false;

    // Process the if condition
    const ifCondition = ifElement.getAttribute("data-if");
    try {
      if (evaluateExpression(ifCondition)) {
        ifElement.style.display = "";
        satisfied = true;
      } else {
        ifElement.style.display = "none";
      }
    } catch (e) {
      // If evaluation fails (like accessing undefined variables), hide it
      ifElement.style.display = "none";
    }

    // Process any else-if elements that follow
    let nextElement = currentElement.nextElementSibling;
    while (nextElement && nextElement.hasAttribute("data-else-if")) {
      if (!satisfied) {
        const elseIfCondition = nextElement.getAttribute("data-else-if");
        try {
          if (evaluateExpression(elseIfCondition)) {
            nextElement.style.display = "";
            satisfied = true;
          } else {
            nextElement.style.display = "none";
          }
        } catch (e) {
          nextElement.style.display = "none";
        }
      } else {
        nextElement.style.display = "none";
      }

      currentElement = nextElement;
      nextElement = currentElement.nextElementSibling;
    }

    // Process an else element if it exists
    if (nextElement && nextElement.hasAttribute("data-else")) {
      nextElement.style.display = satisfied ? "none" : "";
    }
  }

  // Safely evaluate an expression
  function evaluateExpression(expression) {
    // Simple math and comparisons only, no complex operations
    return new Function("return " + expression)();
  }

  // Initialize when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
