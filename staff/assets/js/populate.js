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
 * @returns {Promise}
 */
function fadeIn(element, duration = 500) {
  return new Promise((resolve) => {
    element.style.transition = `opacity ${duration}ms`;
    requestAnimationFrame(() => {
      element.style.opacity = 1;
      setTimeout(() => {
        resolve();
      }, duration);
    });
  });
}

/**
 * Encodes URL parameters safely.
 */
function encodeUrlWithParams(url, params = {}) {
  if (!url || Object.keys(params).length === 0) return url;
  const queryString = Object.keys(params)
    .map(
      (key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`
    )
    .join("&");
  return `${url}${url.includes("?") ? "&" : "?"}${queryString}`;
}

/**
 * Extracts URL parameters from a data attribute and processes any template variables.
 */
function extractParamsFromAttribute(paramString, data = {}) {
  if (!paramString) return {};
  try {
    const params = JSON.parse(paramString);
    Object.keys(params).forEach((key) => {
      const value = params[key];
      if (
        typeof value === "string" &&
        value.includes("{{") &&
        value.includes("}}")
      ) {
        params[key] = value.replace(/\{\{([^}]+)\}\}/g, (_, varName) =>
          data[varName.trim()] !== undefined ? data[varName.trim()] : ""
        );
      }
    });
    return params;
  } catch (e) {
    console.error("Error parsing URL params:", e);
    return null;
  }
}

/**
 * Recursively replaces placeholders (e.g., {{variable}}) in an object.
 */
function replacePlaceholdersInObject(obj, data) {
  if (typeof obj === "string") {
    return obj.replace(/\{\{([^}]+)\}\}/g, (_, varName) =>
      data[varName.trim()] !== undefined ? data[varName.trim()] : ""
    );
  } else if (Array.isArray(obj)) {
    return obj.map((item) => replacePlaceholdersInObject(item, data));
  } else if (typeof obj === "object" && obj !== null) {
    let newObj = {};
    Object.keys(obj).forEach((key) => {
      newObj[key] = replacePlaceholdersInObject(obj[key], data);
    });
    return newObj;
  }
  return obj;
}

/**
 * Fetches data from an API endpoint with data-query support.
 */
async function fetchDataWithQuery(url, query = null) {
  if (!url) return [];
  try {
    const options = query
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(query),
        }
      : {};
    const response = await fetch(url, options);
    if (!response.ok) throw new Error(`Error fetching data from: ${url}`);
    return await response.json();
  } catch (error) {
    console.error("Fetch error:", error);
    return [];
  }
}

/**
 * Update data attributes on elements with allow-dataset-update
 * @param {HTMLElement} element - The element to update attributes on
 * @param {Object} item - The data item to use for updates
 */
function updateDataAttributes(element, item) {
  if (element.hasAttribute("allow-dataset-update")) {
    Array.from(element.attributes)
      .filter(
        (attr) =>
          attr.name.startsWith("data-") &&
          ![
            "data-bind",
            "data-source",
            "data-params",
            "data-query",
            "data-cloned-from",
            "data-template-id",
            "data-orgn-lkup",
          ].includes(attr.name)
      )
      .forEach((attr) => {
        const originalAttrName = `data-orgn-lkup-${attr.name.substring(5)}`;
        let lookupKey;

        if (element.hasAttribute(originalAttrName)) {
          lookupKey = element.getAttribute(originalAttrName).trim();
        } else {
          lookupKey = attr.value.trim();
          element.setAttribute(originalAttrName, lookupKey);
        }

        if (item.hasOwnProperty(lookupKey)) {
          element.setAttribute(attr.name, item[lookupKey]);
        }
      });
  }
}

/**
 * Evaluates a conditional expression with provided context data
 * Enhanced to handle nested object properties
 */
function evaluateConditionExpression(expression, context) {
  // Replace {{variables}} with their actual values
  const processedExpr = expression.replace(/\{\{([^}]+)\}\}/g, (_, path) => {
    // Trim the path and split by dots to handle nested properties
    const parts = path.trim().split(".");
    let value = context;

    // Navigate through the nested properties
    for (const part of parts) {
      if (value === undefined || value === null) {
        console.log(`Path ${path} resolved to undefined/null at part ${part}`);
        return "null";
      }
      value = value[part];
    }

    // console.log(`Path ${path} resolved to:`, value);
    // console.log("Data: ", context);

    // Properly handle different types for comparison
    if (typeof value === "string") {
      return `"${value.replace(/"/g, '\\"')}"`;
    } else if (value === undefined || value === null) {
      return "null";
    } else {
      return value;
    }
  });

  // console.log("Processed expression:", processedExpr);

  try {
    // Evaluate the processed expression
    return new Function("return " + processedExpr)();
  } catch (e) {
    console.error("Error evaluating condition:", expression, e);
    return false;
  }
}

/**
 * Pre-processes conditional elements before they become visible
 * This prevents flickering by hiding elements before they're added to the DOM
 * @param {HTMLElement} element - Element to preprocess
 */
function preprocessConditionalElements(element) {
  // Find all conditional elements and hide them initially
  const conditionalElements = element.querySelectorAll(
    "[data-if], [data-else-if], [data-else]"
  );
  conditionalElements.forEach((el) => {
    // Set display:none by default to prevent any flickering
    el.style.display = "none";
  });
}

/**
 * Handles conditional rendering of elements using data-if, data-else-if, data-else
 * Optimized to prevent flickering
 */
function handleConditionalRendering(container, data) {
  // Find all conditional groups - each starting with data-if
  const allElements = Array.from(
    container.querySelectorAll("[data-if], [data-else-if], [data-else]")
  );

  const groups = [];
  let currentGroup = [];

  // Group related conditional elements
  allElements.forEach((el) => {
    if (el.hasAttribute("data-if")) {
      if (currentGroup.length) groups.push(currentGroup);
      currentGroup = [el];
    } else if (
      el.hasAttribute("data-else-if") ||
      el.hasAttribute("data-else")
    ) {
      currentGroup.push(el);
    }
  });

  if (currentGroup.length) groups.push(currentGroup);

  // Process each group
  groups.forEach((group) => {
    let matched = false;

    group.forEach((el) => {
      let shouldShow = false;

      if (el.hasAttribute("data-if")) {
        shouldShow = evaluateConditionExpression(
          el.getAttribute("data-if"),
          data
        );
      } else if (el.hasAttribute("data-else-if")) {
        shouldShow =
          !matched &&
          evaluateConditionExpression(el.getAttribute("data-else-if"), data);
      } else if (el.hasAttribute("data-else")) {
        shouldShow = !matched;
      }

      // Update matched flag if this condition is true
      if (shouldShow) {
        matched = true;
        el.style.display = ""; // Show the element
      } else {
        el.style.display = "none"; // Hide the element
      }
    });
  });
}

/**
 * Evaluates elements with data-if, data-else-if, or data-else
 * using JavaScript expressions and custom context variables.
 * Removes elements that fail the condition.
 * @param {HTMLElement} container - Root container to search within.
 * @param {Object} context - Variables/functions accessible in expressions.
 */
function handleJsConditionalRendering(container, context = {}) {
  const elements = Array.from(
    container.querySelectorAll("[data-if], [data-else-if], [data-else]")
  );

  const grouped = [];
  let currentGroup = [];

  elements.forEach((el) => {
    // Skip elements already processed
    if (el.hasAttribute("data-condition-processed")) return;

    if (el.hasAttribute("data-if")) {
      if (currentGroup.length) grouped.push(currentGroup);
      currentGroup = [el];
    } else if (
      el.hasAttribute("data-else-if") ||
      el.hasAttribute("data-else")
    ) {
      currentGroup.push(el);
    }
  });
  if (currentGroup.length) grouped.push(currentGroup);

  grouped.forEach((group) => {
    let conditionMatched = false;

    for (const el of group) {
      // Already processed? Skip.
      if (el.hasAttribute("data-condition-processed")) continue;

      const cond =
        el.getAttribute("data-if") || el.getAttribute("data-else-if");

      let shouldKeep = false;

      if (cond) {
        const result = evaluateConditionExpression(cond, context);
        if (result && !conditionMatched) {
          conditionMatched = true;
          shouldKeep = true;
        }
      } else if (el.hasAttribute("data-else")) {
        if (!conditionMatched) {
          conditionMatched = true;
          shouldKeep = true;
        }
      }

      if (shouldKeep) {
        el.setAttribute("data-condition-processed", "true");
      } else {
        el.remove();
      }
    }
  });
}

/**
 * Processes elements with placeholder-data attribute by replacing {{placeholders}}
 * with values from the context object or evaluating expressions.
 * @param {HTMLElement} container - Root container to search within
 * @param {Object} dataContext - Variables/functions accessible for replacements
 */
function processPlaceholderData(container, dataContext = {}) {
  if (!container) {
    console.error("Container element not found");
    return;
  }

  // Find all elements with placeholder-data attribute
  let elements = container.querySelectorAll("[placeholder-data]");
  if (elements.length === 0 && container.hasAttribute("placeholder-data")) {
    elements = [container]; // Process the container itself if it has the attribute
  }

  Array.from(elements).forEach((element) => {
    // Store original content in a data attribute if not already stored
    if (!element.hasAttribute("data-original-content")) {
      const placeholder =
        element.getAttribute("placeholder-data") || element.textContent;
      element.setAttribute("data-original-content", placeholder);
    }

    // Get the original content with placeholders
    let content = element.getAttribute("data-original-content");

    // Replace all {{placeholders}} with their values from context
    const processedContent = content.replace(
      /\{\{([^}]+)\}\}/g,
      (match, expression) => {
        try {
          // console.log("Processing expression:", expression);

          // Handle function calls with parameters - e.g., formatDateTime(booked_test_date_booked)
          if (expression.includes("(") && expression.includes(")")) {
            const funcName = expression
              .substring(0, expression.indexOf("("))
              .trim();
            const paramStr = expression
              .substring(
                expression.indexOf("(") + 1,
                expression.lastIndexOf(")")
              )
              .trim();

            // Extract parameters and evaluate them within the dataContext
            const params = paramStr.split(",").map((param) => {
              const trimmedParam = param.trim();
              // Check if parameter is a property in dataContext
              if (dataContext[trimmedParam] !== undefined) {
                return dataContext[trimmedParam];
              }

              // Check if it's a nested property
              if (trimmedParam.includes(".")) {
                const parts = trimmedParam.split(".");
                let value = dataContext;
                for (const part of parts) {
                  if (value === undefined || value === null) break;
                  value = value[part];
                }
                return value;
              }

              // Otherwise return the parameter as is (could be a string literal)
              return trimmedParam;
            });

            // Find the function in the dataContext
            const func = dataContext[funcName];
            if (typeof func === "function") {
              // console.log(`Calling ${funcName} with params:`, params);
              return func(...params);
            }
          }

          // Handle nested property access (with or without function at the end)
          const parts = expression.split(".");
          let current = dataContext;

          for (let i = 0; i < parts.length; i++) {
            const part = parts[i];
            if (current === undefined || current === null) break;
            current = current[part];
          }

          // If we found a function at the end of the path, execute it
          if (typeof current === "function") {
            // console.log(`Executing function at path: ${expression}`);
            return current();
          }

          // If it's a value, return it
          if (current !== undefined) {
            // console.log(`Found value for ${expression}:`, current);
            return current;
          }

          // If it contains operators, evaluate as expression
          if (/[^a-zA-Z0-9._]/.test(expression)) {
            return evaluateConditionExpression(match, dataContext);
          }

          // If nothing matched, return the original placeholder
          // console.warn(`No match found for ${expression}`);
          return match;
        } catch (error) {
          console.error(`Error processing placeholder: ${match}`, error);
          return match; // Keep original placeholder on error
        }
      }
    );

    // Update the element's content
    if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
      element.value = processedContent;
    } else if (element.tagName === "IMG") {
      element.src = processedContent;
    } else {
      element.textContent = processedContent;
    }
  });
}

/**
 * Modified version of handleConditionalRendering that skips already processed elements
 */
function handleConditionalRenderingWithProtection(container, data) {
  // Find all conditional groups - each starting with data-if
  const allElements = Array.from(
    container.querySelectorAll("[data-if], [data-else-if], [data-else]")
  );

  const groups = [];
  let currentGroup = [];

  // Group related conditional elements and filter out already processed ones
  allElements.forEach((el) => {
    // Skip if this element is already processed by a template
    if (
      el.closest("[data-cloned-from]") ||
      el.hasAttribute("data-condition-processed")
    ) {
      return;
    }

    if (el.hasAttribute("data-if")) {
      if (currentGroup.length) groups.push(currentGroup);
      currentGroup = [el];
    } else if (
      el.hasAttribute("data-else-if") ||
      el.hasAttribute("data-else")
    ) {
      currentGroup.push(el);
    }
  });

  if (currentGroup.length) groups.push(currentGroup);

  // Process each group
  groups.forEach((group) => {
    let matched = false;

    group.forEach((el) => {
      let shouldShow = false;

      if (el.hasAttribute("data-if")) {
        shouldShow = evaluateConditionExpression(
          el.getAttribute("data-if"),
          data
        );
      } else if (el.hasAttribute("data-else-if")) {
        shouldShow =
          !matched &&
          evaluateConditionExpression(el.getAttribute("data-else-if"), data);
      } else if (el.hasAttribute("data-else")) {
        shouldShow = !matched;
      }

      // Update matched flag if this condition is true
      if (shouldShow) {
        matched = true;
        el.style.display = ""; // Show the element
        el.setAttribute("data-condition-processed", "true"); // Mark as processed
      } else {
        el.style.display = "none"; // Hide the element
        el.setAttribute("data-condition-processed", "true"); // Mark as processed
      }
    });
  });
}

/**
 * Modified version of processPlaceholderData that skips already processed elements
 */
function processPlaceholderDataWithProtection(container, dataContext = {}) {
  if (!container) {
    console.error("Container element not found");
    return;
  }

  // Find all elements with placeholder-data attribute
  let elements = container.querySelectorAll("[placeholder-data]");
  if (elements.length === 0 && container.hasAttribute("placeholder-data")) {
    elements = [container]; // Process the container itself if it has the attribute
  }

  Array.from(elements).forEach((element) => {
    // Skip if this element is inside a cloned template or has been processed
    if (
      element.closest("[data-cloned-from]") ||
      element.hasAttribute("data-placeholder-processed")
    ) {
      return;
    }

    // Store original content in a data attribute if not already stored
    if (!element.hasAttribute("data-original-content")) {
      element.setAttribute("data-original-content", element.textContent);
    }

    // Get the original content with placeholders
    let content = element.getAttribute("data-original-content");

    // Replace all {{placeholders}} with their values from context
    const processedContent = content.replace(
      /\{\{([^}]+)\}\}/g,
      (match, expression) => {
        try {
          // Handle function calls with parameters - e.g., formatDateTime(booked_test_date_booked)
          if (expression.includes("(") && expression.includes(")")) {
            const funcName = expression
              .substring(0, expression.indexOf("("))
              .trim();
            const paramStr = expression
              .substring(
                expression.indexOf("(") + 1,
                expression.lastIndexOf(")")
              )
              .trim();

            // Extract parameters and evaluate them within the dataContext
            const params = paramStr.split(",").map((param) => {
              const trimmedParam = param.trim();
              // Check if parameter is a property in dataContext
              if (dataContext[trimmedParam] !== undefined) {
                return dataContext[trimmedParam];
              }

              // Check if it's a nested property
              if (trimmedParam.includes(".")) {
                const parts = trimmedParam.split(".");
                let value = dataContext;
                for (const part of parts) {
                  if (value === undefined || value === null) break;
                  value = value[part];
                }
                return value;
              }

              // Otherwise return the parameter as is (could be a string literal)
              return trimmedParam;
            });

            // Find the function in the dataContext
            const func = dataContext[funcName];
            if (typeof func === "function") {
              return func(...params);
            }
          }

          // Handle nested property access (with or without function at the end)
          const parts = expression.split(".");
          let current = dataContext;

          for (let i = 0; i < parts.length; i++) {
            const part = parts[i];
            if (current === undefined || current === null) break;
            current = current[part];
          }

          // If we found a function at the end of the path, execute it
          if (typeof current === "function") {
            return current();
          }

          // If it's a value, return it
          if (current !== undefined) {
            return current;
          }

          // If it contains operators, evaluate as expression
          if (/[^a-zA-Z0-9._]/.test(expression)) {
            return evaluateConditionExpression(match, dataContext);
          }

          // If nothing matched, return the original placeholder
          console.warn(`No match found for ${expression}`);
          return match;
        } catch (error) {
          console.error(`Error processing placeholder: ${match}`, error);
          return match; // Keep original placeholder on error
        }
      }
    );

    // Update the element's content
    if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
      element.value = processedContent;
    } else {
      element.textContent = processedContent;
    }

    // Mark as processed
    element.setAttribute("data-placeholder-processed", "true");
  });
}

// ... [Previous functions remain unchanged: fadeOut, fadeIn, encodeUrlWithParams, etc.]

/**
 * Global counter to track pending template operations
 */
let pendingTemplateOperations = 0;
let dbDataReadyFired = false;

/**
 * Tracks a pending operation and fires the ready event when all are complete
 */
function trackTemplateOperation() {
  pendingTemplateOperations++;
  return () => {
    pendingTemplateOperations--;
    checkAndFireReadyEvent();
  };
}

/**
 * Checks if all template operations are complete and fires the event if needed
 */
function checkAndFireReadyEvent() {
  if (pendingTemplateOperations === 0 && !dbDataReadyFired) {
    dbDataReadyFired = true;
    console.log("All templates are loaded, firing dbDataReady event");
    document.dispatchEvent(new Event("dbDataReady"));
  }
}

/**
 * Processes a template container with data-source and data-query.
 * Fires individual template-processed event when each template is done.
 */
async function processTemplate(containerElement, parentData = {}) {
  const complete = trackTemplateOperation();

  try {
    let sourceUrl = containerElement.getAttribute("data-source");

    let query = containerElement.hasAttribute("data-query")
      ? JSON.parse(containerElement.getAttribute("data-query"))
      : null;
    if (query) {
      query = replacePlaceholdersInObject(query, parentData);
    }

    const urlParams = containerElement.hasAttribute("data-params")
      ? extractParamsFromAttribute(
          containerElement.getAttribute("data-params"),
          parentData
        )
      : {};
    if (urlParams === null) {
      complete();
      return;
    }

    if (Object.keys(urlParams).length > 0) {
      sourceUrl = encodeUrlWithParams(sourceUrl, urlParams);
    }

    const data = await fetchDataWithQuery(sourceUrl, query);
    const dataSize = Array.isArray(data) ? data.length : 0;

    containerElement.setAttribute("returned-data-size", dataSize);

    let dataArray = Array.isArray(data) ? data : [];

    preprocessConditionalElements(containerElement);

    let elementsToClone = containerElement.querySelectorAll("[clone-element]");
    elementsToClone = Array.from(elementsToClone);

    if (
      elementsToClone.length === 0 &&
      containerElement.hasAttribute("clone-element")
    ) {
      elementsToClone = [containerElement];
    } else if (containerElement.hasAttribute("clone-element")) {
      elementsToClone.unshift(containerElement);
    }

    if (elementsToClone.length === 0) {
      const item = dataArray[0] || {};

      const mergedData = {
        ...parentData,
        ...item,
        ...(containerElement.hasAttribute("allow-data-size")
          ? { dataSize }
          : {}),
      };

      const enhancedData = {
        ...mergedData,
        formatDateTime: function (dateString) {
          if (!dateString) return "";
          const date = new Date(dateString);
          return date.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
          });
        },
      };

      // Apply data binding first
      const elementsToBind = containerElement.querySelectorAll("[data-bind]");
      elementsToBind.forEach((element) => {
        const field = element.getAttribute("data-bind");
        if (item.hasOwnProperty(field)) {
          element.classList.remove("skeleton-loader");
          if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
            element.value = item[field];
          } else {
            element.textContent = item[field];
          }
        } else {
          element.textContent = "undefined key";
        }
      });

      // Apply data attributes
      const elementsToUpdate = [containerElement];
      containerElement
        .querySelectorAll("[allow-dataset-update]")
        .forEach((el) => {
          elementsToUpdate.push(el);
        });

      elementsToUpdate.reverse().forEach((element) => {
        updateDataAttributes(element, item);
      });

      // Process placeholder data after data binding
      processPlaceholderData(containerElement, enhancedData);

      // Handle conditional rendering after data is bound
      handleConditionalRendering(containerElement, mergedData);

      // Process nested templates - we start them but don't await them
      processNestedTemplates(containerElement, mergedData);

      // Fire individual template ready event with container and data
      const templateProcessedEvent = new CustomEvent("templateProcessed", {
        detail: {
          element: containerElement,
          data: mergedData,
        },
      });
      document.dispatchEvent(templateProcessedEvent);

      complete();
      return;
    }

    elementsToClone.forEach((templateElement) => {
      const isChildOfAnotherTemplate = elementsToClone.some(
        (el) => el !== templateElement && el.contains(templateElement)
      );

      if (isChildOfAnotherTemplate) return;

      templateElement.style.display = "none";

      if (!templateElement.dataset.templateId) {
        templateElement.dataset.templateId = `template-${Math.random()
          .toString(36)
          .substr(2, 9)}`;
      }
      const templateId = templateElement.dataset.templateId;

      const parentElement =
        templateElement === containerElement
          ? containerElement.parentElement
          : templateElement.parentElement;

      if (!parentElement) return;

      const existingClones = Array.from(
        parentElement.querySelectorAll(`[data-cloned-from="${templateId}"]`)
      );

      const referenceNode = templateElement.nextSibling;

      dataArray.forEach((item, index) => {
        let clone;

        if (index < existingClones.length) {
          clone = existingClones[index];
        } else {
          clone = templateElement.cloneNode(true);
          // Pre-process conditionals before adding to DOM to prevent flickering
          preprocessConditionalElements(clone);

          clone.style.display = ""; // Will be shown if no conditions apply
          clone.removeAttribute("clone-element");
          clone.dataset.clonedFrom = templateId;
          clone.style.opacity = "0"; // Start invisible for fade in
          parentElement.insertBefore(clone, referenceNode);
        }

        const mergedData = {
          ...parentData,
          ...item,
          ...(containerElement.hasAttribute("allow-data-size")
            ? { dataSize }
            : {}),
        };

        const enhancedData = {
          ...mergedData,
          formatDateTime: function (dateString) {
            if (!dateString) return "";
            const date = new Date(dateString);
            return date.toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
              year: "numeric",
            });
          },
        };

        // Bind data to elements first
        const elementsToBind = [...clone.querySelectorAll("[data-bind]")];
        if (clone.hasAttribute("data-bind")) {
          elementsToBind.unshift(clone);
        }

        elementsToBind.forEach((element) => {
          const field = element.getAttribute("data-bind");
          if (item.hasOwnProperty(field)) {
            element.classList.remove("skeleton-loader");
            if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
              element.value = item[field];
            } else {
              element.textContent = item[field];
            }
          } else {
            element.textContent = "undefined key";
          }
        });

        // Update data attributes
        const elementsToUpdate = [];
        if (clone.hasAttribute("allow-dataset-update")) {
          elementsToUpdate.push(clone);
        }
        clone.querySelectorAll("[allow-dataset-update]").forEach((el) => {
          elementsToUpdate.push(el);
        });

        elementsToUpdate.reverse().forEach((element) => {
          updateDataAttributes(element, item);
        });

        // Process placeholder data after data binding
        processPlaceholderData(clone, enhancedData);

        // Now apply conditional rendering
        handleConditionalRendering(clone, mergedData);

        // Fire individual template ready event for this clone
        const cloneProcessedEvent = new CustomEvent("templateProcessed", {
          detail: {
            element: clone,
            data: mergedData,
          },
        });
        document.dispatchEvent(cloneProcessedEvent);

        // Fade in the clone - not awaiting
        if (clone.style.opacity !== "1") {
          // Track the fade operation
          const fadeDone = trackTemplateOperation();
          fadeIn(clone).then(fadeDone);
        }

        // Process nested templates - not awaiting
        processNestedTemplates(clone, mergedData);
      });

      if (existingClones.length > dataArray.length) {
        for (let i = dataArray.length; i < existingClones.length; i++) {
          existingClones[i].remove();
        }
      }

      if (dataArray.length === 0) {
        const mergedData = {
          ...parentData,
          ...(containerElement.hasAttribute("allow-data-size")
            ? { dataSize: 0 }
            : { dataSize: 0 }),
        };

        // Process placeholder data after data binding
        processPlaceholderData(containerElement, mergedData);

        // Process data-binding for empty data
        const elementsToBind = containerElement.querySelectorAll("[data-bind]");
        elementsToBind.forEach((element) => {
          const field = element.getAttribute("data-bind");
          if (field === "dataSize" && mergedData.hasOwnProperty("dataSize")) {
            element.classList.remove("skeleton-loader");
            element.textContent = mergedData.dataSize;
          } else if (mergedData.hasOwnProperty(field)) {
            element.classList.remove("skeleton-loader");
            if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
              element.value = mergedData[field] || "";
            } else {
              element.textContent = mergedData[field] || "";
            }
          } else {
            element.textContent = "undefined key";
          }
        });

        // Handle conditional rendering after data is bound
        handleConditionalRendering(containerElement, mergedData);

        // Process nested templates (if any) - not awaiting
        processNestedTemplates(containerElement, mergedData);

        // Fire individual template ready event for empty data case
        const emptyTemplateEvent = new CustomEvent("templateProcessed", {
          detail: {
            element: containerElement,
            data: mergedData,
          },
        });
        document.dispatchEvent(emptyTemplateEvent);
      }
    });

    complete();
  } catch (error) {
    console.error("Error processing template:", error);
    complete(); // Ensure we still mark this template as complete, even on error
  }
}

/**
 * Process all nested templates within an element
 * @param {HTMLElement} element - The parent element
 * @param {Object} data - Data context to pass to nested templates
 */
function processNestedTemplates(element, data) {
  const nestedTemplates = element.querySelectorAll("[data-source]");

  nestedTemplates.forEach((nestedTemplate) => {
    // Skip templates that are inside cloned elements and already being processed elsewhere
    if (nestedTemplate.closest("[data-cloned-from]") === element) {
      processTemplate(nestedTemplate, data);
    }
  });
}

/**
 * Refreshes the data for a specific template or all templates
 * @param {string|null} selector - CSS selector for the template to refresh, or null for all
 */
function refreshTemplates(selector = null) {
  const templates = selector
    ? document.querySelectorAll(selector)
    : document.querySelectorAll("[data-source]");

  // Only process top-level templates (not nested in other templates)
  const topLevelTemplates = Array.from(templates).filter(
    (template) =>
      !template.closest("[data-source]") ||
      template.closest("[data-source]") === template
  );

  topLevelTemplates.forEach((container) => {
    if (container.getAttribute("data-autoload") !== "false") {
      processTemplate(container, {});
    }
  });
}

// Initialize on DOM content loaded
document.addEventListener("DOMContentLoaded", () => {
  // Reset tracking variables on page load
  pendingTemplateOperations = 0;
  dbDataReadyFired = false;

  // Start processing templates
  refreshTemplates();

  // Check if there were no template operations started at all
  // This would happen if the page has no templates
  if (pendingTemplateOperations === 0) {
    dbDataReadyFired = true;
    document.dispatchEvent(new Event("dbDataReady"));
  }

  window.refreshTemplates = refreshTemplates;
  window.processTemplate = processTemplate;
});
