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
    // Use requestAnimationFrame to ensure styles are applied
    requestAnimationFrame(() => {
      element.style.opacity = 1;
      setTimeout(() => {
        resolve();
      }, duration);
    });
  });
}

/**
 * Encodes URL parameters safely
 * @param {string} url - Base URL
 * @param {Object} params - Parameters to encode
 * @returns {string} - Encoded URL with parameters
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
 * Extracts URL parameters from a data attribute and processes any template variables
 * @param {string} paramString - Parameter string from data attribute
 * @param {Object} data - Data object to use for template variable replacement
 * @returns {Object|null} - Object with parameter key-value pairs or null if variables couldn't be resolved
 */
function extractParamsFromAttribute(paramString, data = {}) {
  if (!paramString) return {};

  try {
    // Try parsing as JSON
    const params = JSON.parse(paramString);
    let hasUnresolvedVariables = false;

    // Process each value to replace template variables
    Object.keys(params).forEach((key) => {
      const value = params[key];
      if (
        typeof value === "string" &&
        value.includes("{{") &&
        value.includes("}}")
      ) {
        // Extract variable name between {{ and }}
        const matches = value.match(/\{\{([^}]+)\}\}/g);
        if (matches) {
          let processedValue = value;
          matches.forEach((match) => {
            const varName = match.substring(2, match.length - 2).trim();
            if (data[varName] !== undefined) {
              processedValue = processedValue.replace(match, data[varName]);
            } else {
              hasUnresolvedVariables = true;
            }
          });
          params[key] = processedValue;
        }
      }
    });

    // Return null if any variables couldn't be resolved
    return hasUnresolvedVariables ? null : params;
  } catch (e) {
    console.error("Error parsing URL params:", e);
    return null;
  }
}

/**
 * Processes URL template variables in a string
 * @param {string} url - URL string that may contain template variables
 * @param {Object} data - Data object to use for variable replacement
 * @returns {string|null} - Processed URL with variables replaced or null if variables couldn't be resolved
 */
function processUrlTemplateVariables(url, data = {}) {
  if (!url) return null;
  if (!url.includes("{") || !url.includes("}")) return url;

  let processedUrl = url;
  const matches = url.match(/\{([^}]+)\}/g);
  let hasUnresolvedVariables = false;

  if (matches) {
    matches.forEach((match) => {
      // Extract the variable name, which might include data-bind=
      let varName = match.substring(1, match.length - 1);

      // Handle data-bind='variable' format
      if (varName.includes("data-bind=")) {
        varName = varName.split("=")[1].replace(/['"]/g, "");
      }

      if (data[varName] !== undefined) {
        processedUrl = processedUrl.replace(match, data[varName]);
      } else {
        hasUnresolvedVariables = true;
      }
    });
  }

  // Return null if any variables couldn't be resolved
  return hasUnresolvedVariables ? null : processedUrl;
}

/**
 * Fetches data from an API endpoint
 * @param {string} url - API endpoint URL
 * @returns {Promise} - Promise resolving to JSON data
 */
async function fetchData(url) {
  if (!url) {
    console.warn("Attempted to fetch with invalid URL");
    return [];
  }

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Error occurred while fetching data from: ${url}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Fetch error:", error);
    return [];
  }
}

/**
 * Applies data binding to an element and removes any skeleton classes from it and its descendants.
 * @param {HTMLElement} element - Element to bind data to
 * @param {Object} data - Data object containing values
 */
function bindDataToElement(element, data) {
  // Remove any skeleton loader classes from the element and its descendants
  // element.classList.remove("skeleton-loader");
  // element
  //   .querySelectorAll(".skeleton-loader")
  //   .forEach((child) => child.classList.remove("skeleton-loader"));

  // Process data-bind attribute
  if (element.hasAttribute("data-bind")) {
    const field = element.getAttribute("data-bind");
    if (data.hasOwnProperty(field)) {
      element.classList.remove("skeleton-loader");
      if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
        // element.classList.remove("skeleton-loader");
        element.value = data[field];
      } else {
        // element.classList.remove("skeleton-loader");
        element.textContent = data[field];
      }
    } else {
      element.textContent = "undefined key";
    }
  }

  Array.from(element.attributes)
    .filter(
      (attr) =>
        attr.name.startsWith("data-") &&
        !["data-bind", "data-source", "data-params"].includes(attr.name)
    )
    .forEach((attr) => {
      const lookupKey = attr.value.trim(); // Use the attribute's value as the key
      if (data.hasOwnProperty(lookupKey)) {
        // console.log("I WAS HERE @@@", lookupKey, data[lookupKey]);
        element.setAttribute(attr.name, data[lookupKey]);
      }
    });
}

/**
 * Removes skeleton classes from an element and all of its descendants.
 * @param {HTMLElement} element - The element to clean.
 */
function removeSkeletonClasses(element) {
  element.classList.remove("skeleton-loader");
  element
    .querySelectorAll(".skeleton-loader")
    .forEach((el) => el.classList.remove("skeleton-loader"));
}

/**
 * Processes a template element with data-source
 * @param {HTMLElement} templateElement - Template element with data-source
 */
async function processTemplate(templateElement) {
  try {
    // Get the parent element to insert clones into
    const parentElement = templateElement.parentElement;
    // Capture the next sibling so clones are inserted in the original position
    const referenceNode = templateElement.nextSibling;

    // Get the source URL and any explicit URL parameters
    let sourceUrl = templateElement.getAttribute("data-source");

    // Check for unresolved variables in the URL
    if (sourceUrl.includes("{") && sourceUrl.includes("}")) {
      console.warn(`Skipping template with unresolved variables: ${sourceUrl}`);
      const comment = document.createComment(
        ` Template skipped - unresolved variables in: ${sourceUrl} `
      );

      parentElement.insertBefore(comment, templateElement.nextSibling);

      templateElement.style.display = "none";

      return;
    }

    const urlParams = templateElement.hasAttribute("data-params")
      ? extractParamsFromAttribute(templateElement.getAttribute("data-params"))
      : {};

    // Skip if parameters couldn't be resolved
    if (urlParams === null) {
      console.warn(
        `Skipping template with unresolved parameter variables: ${sourceUrl}`
      );
      const comment = document.createComment(
        ` Template skipped - unresolved parameter variables `
      );
      parentElement.insertBefore(comment, templateElement.nextSibling);
      templateElement.style.display = "none";
      return;
    }

    // Apply URL parameters if present
    if (Object.keys(urlParams).length > 0) {
      sourceUrl = encodeUrlWithParams(sourceUrl, urlParams);
    }

    // Fetch data
    const data = await fetchData(sourceUrl);

    // Handle empty data
    if (!data || !Array.isArray(data) || data.length === 0) {
      console.warn(`No data returned from: ${sourceUrl}`);
      const comment = document.createComment(
        ` No data returned from: ${sourceUrl} `
      );
      parentElement.insertBefore(comment, templateElement.nextSibling);
      templateElement.style.display = "none";
      return;
    }

    // Hide the original template
    templateElement.style.display = "none";

    // Process each data item concurrently
    data.forEach((item) => {
      // Clone the template
      const clone = templateElement.cloneNode(true);
      clone.style.display = ""; // Make the clone visible
      clone.removeAttribute("data-source");
      clone.removeAttribute("data-params");

      // Process all descendant elements with data-bind or any data-* attribute
      const boundElements = Array.from(clone.querySelectorAll("*")).filter(
        (el) =>
          el.hasAttribute("data-bind") ||
          Array.from(el.attributes).some(
            (attr) =>
              attr.name.startsWith("data-") &&
              !["data-bind", "data-source", "data-params"].includes(attr.name)
          )
      );

      boundElements.forEach((element) => {
        bindDataToElement(element, item);
      });

      // Also process the clone itself if it has any data-* attributes
      if (
        Array.from(clone.attributes).some((attr) =>
          attr.name.startsWith("data-")
        )
      ) {
        bindDataToElement(clone, item);
      }

      // Process nested templates concurrently without blocking
      const nestedTemplates = clone.querySelectorAll("[data-source]");
      nestedTemplates.forEach((nestedTemplate) => {
        processNestedTemplate(nestedTemplate, item);
      });

      // Remove any lingering skeleton classes
      // removeSkeletonClasses(clone);

      // Insert the clone into the parent at the original template position
      parentElement.insertBefore(clone, referenceNode);
      fadeIn(clone);
      templateElement.remove();
    });
  } catch (error) {
    console.error("Error processing template:", error);
    templateElement.style.display = "none";
    const errorMessage = document.createElement("div");
    errorMessage.className = "template-error";
    errorMessage.textContent = `Error loading template: ${error.message}`;
    templateElement.parentElement.appendChild(errorMessage);
  }
}

/**
 * Processes a nested template with data-source
 * @param {HTMLElement} nestedTemplate - Nested template with data-source
 * @param {Object} parentData - Data from parent template
 */
async function processNestedTemplate(nestedTemplate, parentData) {
  try {
    const parentElement = nestedTemplate.parentElement;
    const referenceNode = nestedTemplate.nextSibling;

    let sourceUrl = processUrlTemplateVariables(
      nestedTemplate.getAttribute("data-source"),
      parentData
    );

    if (sourceUrl === null) {
      console.warn("Skipping nested template with unresolved URL variables");
      const comment = document.createComment(
        ` Nested template skipped - unresolved URL variables `
      );
      parentElement.insertBefore(comment, nestedTemplate.nextSibling);
      nestedTemplate.style.display = "none";
      return;
    }

    const explicitParams = nestedTemplate.hasAttribute("data-params")
      ? extractParamsFromAttribute(
          nestedTemplate.getAttribute("data-params"),
          parentData
        )
      : {};

    if (explicitParams === null) {
      console.warn(
        "Skipping nested template with unresolved parameter variables"
      );
      const comment = document.createComment(
        ` Nested template skipped - unresolved parameter variables `
      );
      parentElement.insertBefore(comment, nestedTemplate.nextSibling);
      nestedTemplate.style.display = "none";
      return;
    }

    if (Object.keys(explicitParams).length > 0) {
      sourceUrl = encodeUrlWithParams(sourceUrl, explicitParams);
    }

    const data = await fetchData(sourceUrl);

    if (!data || !Array.isArray(data) || data.length === 0) {
      console.warn(`No data returned from nested template: ${sourceUrl}`);
      const comment = document.createComment(
        ` No data returned from nested template: ${sourceUrl} `
      );
      parentElement.insertBefore(comment, nestedTemplate.nextSibling);
      nestedTemplate.style.display = "none";
      return;
    }

    nestedTemplate.style.display = "none";

    data.forEach((item) => {
      const mergedData = { ...parentData, ...item };

      const clone = nestedTemplate.cloneNode(true);
      clone.style.display = "";
      clone.removeAttribute("data-source");
      clone.removeAttribute("data-params");

      const boundElements = Array.from(clone.querySelectorAll("*")).filter(
        (el) =>
          el.hasAttribute("data-bind") ||
          Array.from(el.attributes).some(
            (attr) =>
              attr.name.startsWith("data-") &&
              !["data-bind", "data-source", "data-params"].includes(attr.name)
          )
      );

      boundElements.forEach((element) => {
        bindDataToElement(element, mergedData);
      });

      if (
        Array.from(clone.attributes).some((attr) =>
          attr.name.startsWith("data-")
        )
      ) {
        bindDataToElement(clone, mergedData);
      }

      parentElement.insertBefore(clone, referenceNode);
      fadeIn(clone);
      document.dispatchEvent(new Event("dbDataReady"));
      nestedTemplate.remove();
    });
  } catch (error) {
    console.error("Error processing nested template:", error);
    nestedTemplate.style.display = "none";
    const errorMessage = document.createElement("div");
    errorMessage.className = "template-error";
    errorMessage.textContent = `Error loading nested template: ${error.message}`;
    nestedTemplate.parentElement.appendChild(errorMessage);
  }
}

// Main execution: Process all top-level templates concurrently
document.addEventListener("DOMContentLoaded", async () => {
  const templates = document.querySelectorAll("[data-source]");
  Promise.all(
    Array.from(templates).map((template) => processTemplate(template))
  );

  // initializeForm();
});

// /**
//  * Fades out an element over the given duration (in ms)
//  * and returns a promise that resolves when the fade is complete.
//  * @param {HTMLElement} element - The element to fade out.
//  * @param {number} duration - Duration of the fade in milliseconds.
//  * @returns {Promise}
//  */
// function fadeOut(element, duration = 500) {
//   return new Promise((resolve) => {
//     element.style.transition = `opacity ${duration}ms`;
//     element.style.opacity = 0;
//     setTimeout(() => {
//       resolve();
//     }, duration);
//   });
// }

// /**
//  * Fades in an element over the given duration (in ms)
//  * @param {HTMLElement} element - The element to fade in.
//  * @param {number} duration - Duration of the fade in milliseconds.
//  * @returns {Promise}
//  */
// function fadeIn(element, duration = 500) {
//   return new Promise((resolve) => {
//     element.style.transition = `opacity ${duration}ms`;
//     requestAnimationFrame(() => {
//       element.style.opacity = 1;
//       setTimeout(() => {
//         resolve();
//       }, duration);
//     });
//   });
// }

// /**
//  * Encodes URL parameters safely.
//  */
// function encodeUrlWithParams(url, params = {}) {
//   if (!url || Object.keys(params).length === 0) return url;
//   const queryString = Object.keys(params)
//     .map(
//       (key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`
//     )
//     .join("&");
//   return `${url}${url.includes("?") ? "&" : "?"}${queryString}`;
// }

// /**
//  * Extracts URL parameters from a data attribute and processes any template variables.
//  */
// function extractParamsFromAttribute(paramString, data = {}) {
//   if (!paramString) return {};
//   try {
//     const params = JSON.parse(paramString);
//     Object.keys(params).forEach((key) => {
//       const value = params[key];
//       if (
//         typeof value === "string" &&
//         value.includes("{{") &&
//         value.includes("}}")
//       ) {
//         params[key] = value.replace(/\{\{([^}]+)\}\}/g, (_, varName) =>
//           data[varName.trim()] !== undefined ? data[varName.trim()] : ""
//         );
//       }
//     });
//     return params;
//   } catch (e) {
//     console.error("Error parsing URL params:", e);
//     return null;
//   }
// }

// /**
//  * Recursively replaces placeholders (e.g., {{variable}}) in an object.
//  * If a placeholder is not found in the provided data, it will be replaced with an empty string.
//  */
// function replacePlaceholdersInObject(obj, data) {
//   if (typeof obj === "string") {
//     return obj.replace(/\{\{([^}]+)\}\}/g, (_, varName) =>
//       data[varName.trim()] !== undefined ? data[varName.trim()] : ""
//     );
//   } else if (Array.isArray(obj)) {
//     return obj.map((item) => replacePlaceholdersInObject(item, data));
//   } else if (typeof obj === "object" && obj !== null) {
//     let newObj = {};
//     Object.keys(obj).forEach((key) => {
//       newObj[key] = replacePlaceholdersInObject(obj[key], data);
//     });
//     return newObj;
//   }
//   return obj;
// }

// /**
//  * Fetches data from an API endpoint with data-query support.
//  */
// async function fetchDataWithQuery(url, query = null) {
//   if (!url) return [];
//   try {
//     const options = query
//       ? {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(query),
//         }
//       : {};
//     const response = await fetch(url, options);
//     if (!response.ok) throw new Error(`Error fetching data from: ${url}`);
//     return await response.json();
//   } catch (error) {
//     console.error("Fetch error:", error);
//     return [];
//   }
// }

// /**
//  * Processes a template element with data-source and data-query.
//  * It replaces any placeholders in the query using the parent data context.
//  */
// async function processTemplate(templateElement, parentData = {}) {
//   try {
//     const parentElement = templateElement.parentElement;
//     const referenceNode = templateElement.nextSibling;
//     let sourceUrl = templateElement.getAttribute("data-source");

//     // Process data-query placeholders using parentData
//     let query = templateElement.hasAttribute("data-query")
//       ? JSON.parse(templateElement.getAttribute("data-query"))
//       : null;
//     if (query) {
//       query = replacePlaceholdersInObject(query, parentData);
//     }

//     // Process data-params placeholders using parentData
//     const urlParams = templateElement.hasAttribute("data-params")
//       ? extractParamsFromAttribute(
//           templateElement.getAttribute("data-params"),
//           parentData
//         )
//       : {};
//     if (urlParams === null) return;
//     if (Object.keys(urlParams).length > 0) {
//       sourceUrl = encodeUrlWithParams(sourceUrl, urlParams);
//     }

//     const data = await fetchDataWithQuery(sourceUrl, query);
//     if (!data || !Array.isArray(data) || data.length === 0) return;

//     templateElement.style.display = "none";
//     data.forEach((item) => {
//       const clone = templateElement.cloneNode(true);
//       clone.style.display = "";
//       clone.removeAttribute("data-source");
//       clone.removeAttribute("data-query");
//       clone.removeAttribute("data-params");

//       // Bind values to child elements using data-bind attributes
//       Array.from(clone.querySelectorAll("[data-bind]")).forEach((element) => {
//         const field = element.getAttribute("data-bind");
//         if (item.hasOwnProperty(field)) {
//           element.classList.remove("skeleton-loader");
//           // element.textContent = item[field];
//           if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
//             // element.classList.remove("skeleton-loader");
//             element.value = item[field];
//           } else {
//             // element.classList.remove("skeleton-loader");
//             element.textContent = item[field];
//           }
//         } else {
//           element.textContent = "undefined key";
//         }

//         Array.from(element.attributes)
//           .filter(
//             (attr) =>
//               attr.name.startsWith("data-") &&
//               !["data-bind", "data-source", "data-params"].includes(attr.name)
//           )
//           .forEach((attr) => {
//             const lookupKey = attr.value.trim(); // Use the attribute's value as the key
//             if (item.hasOwnProperty(lookupKey)) {
//               // console.log("I WAS HERE @@@", lookupKey, item[lookupKey]);
//               element.setAttribute(attr.name, item[lookupKey]);
//             }
//           });
//       });

//       parentElement.insertBefore(clone, referenceNode);
//       fadeIn(clone);

//       // Process nested templates inside the newly inserted clone
//       Array.from(clone.querySelectorAll("[data-source]")).forEach((nested) => {
//         processNestedTemplate(nested, item);
//       });
//     });
//   } catch (error) {
//     console.error("Error processing template:", error);
//   }
// }

// /**
//  * Processes a nested template, inheriting parent data values.
//  */
// async function processNestedTemplate(nestedTemplate, parentData) {
//   try {
//     const parentElement = nestedTemplate.parentElement;
//     const referenceNode = nestedTemplate.nextSibling;
//     let sourceUrl = nestedTemplate.getAttribute("data-source");

//     // Process data-query placeholders using parentData
//     let query = nestedTemplate.hasAttribute("data-query")
//       ? JSON.parse(nestedTemplate.getAttribute("data-query"))
//       : null;
//     if (query) {
//       query = replacePlaceholdersInObject(query, parentData);
//     }

//     // Process data-params placeholders using parentData
//     const explicitParams = nestedTemplate.hasAttribute("data-params")
//       ? extractParamsFromAttribute(
//           nestedTemplate.getAttribute("data-params"),
//           parentData
//         )
//       : {};
//     if (explicitParams === null) return;
//     if (Object.keys(explicitParams).length > 0) {
//       sourceUrl = encodeUrlWithParams(sourceUrl, explicitParams);
//     }

//     const data = await fetchDataWithQuery(sourceUrl, query);
//     if (!data || !Array.isArray(data) || data.length === 0) return;

//     nestedTemplate.style.display = "none";
//     data.forEach((item) => {
//       const clone = nestedTemplate.cloneNode(true);
//       clone.style.display = "";
//       clone.removeAttribute("data-source");
//       clone.removeAttribute("data-query");
//       clone.removeAttribute("data-params");

//       // Bind values to child elements using data-bind attributes
//       Array.from([clone, ...clone.querySelectorAll("[data-bind]")]).forEach((element) => {
//         const field = element.getAttribute("data-bind");
//         if (item.hasOwnProperty(field)) {
//           element.classList.remove("skeleton-loader");
//           // element.textContent = item[field];
//           if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
//             // element.classList.remove("skeleton-loader");
//             element.value = item[field];
//           } else {
//             // element.classList.remove("skeleton-loader");
//             element.textContent = item[field];
//           }
//         } else {
//           element.textContent = "undefined key";
//         }

//         Array.from(element.attributes)
//           .filter(
//             (attr) =>
//               attr.name.startsWith("data-") &&
//               !["data-bind", "data-source", "data-params"].includes(attr.name)
//           )
//           .forEach((attr) => {
//             const lookupKey = attr.value.trim(); // Use the attribute's value as the key
//             if (item.hasOwnProperty(lookupKey)) {
//               // console.log("I WAS HERE @@@", lookupKey, item[lookupKey]);
//               element.setAttribute(attr.name, item[lookupKey]);
//             }
//           });
//       });

//       parentElement.insertBefore(clone, referenceNode);
//       fadeIn(clone);
//     });
//   } catch (error) {
//     console.error("Error processing nested template:", error);
//   }
// }

// document.addEventListener("DOMContentLoaded", () => {
//   document.querySelectorAll("[data-source]").forEach(processTemplate);
// });

// WORKING, BUT ELEMENT HAVE TO HAVE clone-element attribute for data-bind to work
/**
//  * Fades out an element over the given duration (in ms)
//  * and returns a promise that resolves when the fade is complete.
//  * @param {HTMLElement} element - The element to fade out.
//  * @param {number} duration - Duration of the fade in milliseconds.
//  * @returns {Promise}
//  */
// function fadeOut(element, duration = 500) {
//   return new Promise((resolve) => {
//     element.style.transition = `opacity ${duration}ms`;
//     element.style.opacity = 0;
//     setTimeout(() => {
//       resolve();
//     }, duration);
//   });
// }

// /**
//  * Fades in an element over the given duration (in ms)
//  * @param {HTMLElement} element - The element to fade in.
//  * @param {number} duration - Duration of the fade in milliseconds.
//  * @returns {Promise}
//  */
// function fadeIn(element, duration = 500) {
//   return new Promise((resolve) => {
//     element.style.transition = `opacity ${duration}ms`;
//     requestAnimationFrame(() => {
//       element.style.opacity = 1;
//       setTimeout(() => {
//         resolve();
//       }, duration);
//     });
//   });
// }

// /**
//  * Encodes URL parameters safely.
//  */
// function encodeUrlWithParams(url, params = {}) {
//   if (!url || Object.keys(params).length === 0) return url;
//   const queryString = Object.keys(params)
//     .map(
//       (key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`
//     )
//     .join("&");
//   return `${url}${url.includes("?") ? "&" : "?"}${queryString}`;
// }

// /**
//  * Extracts URL parameters from a data attribute and processes any template variables.
//  */
// function extractParamsFromAttribute(paramString, data = {}) {
//   if (!paramString) return {};
//   try {
//     const params = JSON.parse(paramString);
//     Object.keys(params).forEach((key) => {
//       const value = params[key];
//       if (
//         typeof value === "string" &&
//         value.includes("{{") &&
//         value.includes("}}")
//       ) {
//         params[key] = value.replace(/\{\{([^}]+)\}\}/g, (_, varName) =>
//           data[varName.trim()] !== undefined ? data[varName.trim()] : ""
//         );
//       }
//     });
//     return params;
//   } catch (e) {
//     console.error("Error parsing URL params:", e);
//     return null;
//   }
// }

// /**
//  * Recursively replaces placeholders (e.g., {{variable}}) in an object.
//  */
// function replacePlaceholdersInObject(obj, data) {
//   if (typeof obj === "string") {
//     return obj.replace(/\{\{([^}]+)\}\}/g, (_, varName) =>
//       data[varName.trim()] !== undefined ? data[varName.trim()] : ""
//     );
//   } else if (Array.isArray(obj)) {
//     return obj.map((item) => replacePlaceholdersInObject(item, data));
//   } else if (typeof obj === "object" && obj !== null) {
//     let newObj = {};
//     Object.keys(obj).forEach((key) => {
//       newObj[key] = replacePlaceholdersInObject(obj[key], data);
//     });
//     return newObj;
//   }
//   return obj;
// }

// /**
//  * Fetches data from an API endpoint with data-query support.
//  */
// async function fetchDataWithQuery(url, query = null) {
//   if (!url) return [];
//   try {
//     const options = query
//       ? {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(query),
//         }
//       : {};
//     const response = await fetch(url, options);
//     if (!response.ok) throw new Error(`Error fetching data from: ${url}`);
//     return await response.json();
//   } catch (error) {
//     console.error("Fetch error:", error);
//     return [];
//   }
// }
// /**
//  * Processes a template container with data-source and data-query.
//  * Clones only elements with 'clone-element' attribute.
//  * @param {HTMLElement} containerElement - The container element with data-source
//  * @param {Object} parentData - Data from parent template, if any
//  */
// async function processTemplate(containerElement, parentData = {}) {
//   try {
//     // Get the data source info from the container
//     let sourceUrl = containerElement.getAttribute("data-source");

//     // Process query with parent data if needed
//     let query = containerElement.hasAttribute("data-query")
//       ? JSON.parse(containerElement.getAttribute("data-query"))
//       : null;
//     if (query) {
//       query = replacePlaceholdersInObject(query, parentData);
//     }

//     // Process URL parameters with parent data
//     const urlParams = containerElement.hasAttribute("data-params")
//       ? extractParamsFromAttribute(
//           containerElement.getAttribute("data-params"),
//           parentData
//         )
//       : {};
//     if (urlParams === null) return;
//     if (Object.keys(urlParams).length > 0) {
//       sourceUrl = encodeUrlWithParams(sourceUrl, urlParams);
//     }

//     // Fetch data
//     const data = await fetchDataWithQuery(sourceUrl, query);
//     if (!data || !Array.isArray(data) || data.length === 0) return;

//     // Find elements with clone-element attribute in the container
//     let elementsToClone = containerElement.querySelectorAll("[clone-element]");

//     // Convert NodeList to Array for easier manipulation
//     elementsToClone = Array.from(elementsToClone);

//     // If none found and container itself has clone-element, use it
//     if (
//       elementsToClone.length === 0 &&
//       containerElement.hasAttribute("clone-element")
//     ) {
//       elementsToClone = [containerElement];
//     }
//     // Also add the container itself if it has clone-element (even if children do too)
//     else if (containerElement.hasAttribute("clone-element")) {
//       elementsToClone.unshift(containerElement);
//     }

//     // If still no elements to clone, return
//     if (elementsToClone.length === 0) {
//       console.warn(
//         "No elements with 'clone-element' attribute found in container:",
//         containerElement
//       );
//       return;
//     }

//     // Process each template element for each data item
//     elementsToClone.forEach((templateElement) => {
//       // Skip if the element is a child of another element that will be cloned
//       // to prevent nested clones of the same data
//       const isChildOfAnotherTemplate = elementsToClone.some(
//         (el) => el !== templateElement && el.contains(templateElement)
//       );

//       if (isChildOfAnotherTemplate) return;

//       // Hide original template
//       templateElement.style.display = "none";

//       // Use templateElement's parent for insertion
//       // If templateElement is the container itself, find appropriate parent
//       const parentElement =
//         templateElement === containerElement
//           ? containerElement.parentElement
//           : templateElement.parentElement;

//       if (!parentElement) return;

//       const referenceNode = templateElement.nextSibling;

//       // Process each data item
//       data.forEach((item) => {
//         // Clone the template
//         const clone = templateElement.cloneNode(true);
//         clone.style.display = "";
//         clone.removeAttribute("clone-element");
//         // templateElement.remove();

//         // Update data attributes on the cloned element and its children
//         [clone, ...clone.querySelectorAll("[allow-dataset-update]")].forEach(
//           (element) => {
//             if (element.hasAttribute("allow-dataset-update")) {
//               Array.from(element.attributes)
//                 .filter(
//                   (attr) =>
//                     attr.name.startsWith("data-") &&
//                     ![
//                       "data-bind",
//                       "data-source",
//                       "data-params",
//                       "data-query",
//                     ].includes(attr.name)
//                 )
//                 .forEach((attr) => {
//                   const lookupKey = attr.value.trim();
//                   if (item.hasOwnProperty(lookupKey)) {
//                     element.setAttribute(attr.name, item[lookupKey]);
//                   }
//                 });
//             }
//           }
//         );

//         // Find all elements with data-bind at any level within the clone
//         const elementsToBind = [...clone.querySelectorAll("[data-bind]")];

//         // Add the clone itself if it has data-bind
//         if (clone.hasAttribute("data-bind")) {
//           elementsToBind.unshift(clone);
//         }

//         // Bind data to elements
//         elementsToBind.forEach((element) => {
//           const field = element.getAttribute("data-bind");
//           if (item.hasOwnProperty(field)) {
//             element.classList.remove("skeleton-loader");
//             if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
//               element.value = item[field];
//             } else {
//               element.textContent = item[field];
//             }
//           } else {
//             element.textContent = "undefined key";
//           }
//         });

//         // Insert the processed clone
//         parentElement.insertBefore(clone, referenceNode);
//         fadeIn(clone);

//         // Merge parent data with current item data for nested templates
//         const mergedData = { ...parentData, ...item };

//         // Process nested templates with the merged data context
//         processNestedTemplates(clone, mergedData);
//         document.dispatchEvent(new Event("dbDataReady"));
//       });
//     });
//   } catch (error) {
//     console.error("Error processing template:", error);
//   }
// }

// /**
//  * Process all nested templates within an element
//  * @param {HTMLElement} element - The parent element
//  * @param {Object} data - Data context to pass to nested templates
//  */
// function processNestedTemplates(element, data) {
//   const nestedTemplates = element.querySelectorAll("[data-source]");
//   nestedTemplates.forEach((nestedTemplate) => {
//     processTemplate(nestedTemplate, data);
//   });
// }

// // Initialize on DOM content loaded
// document.addEventListener("DOMContentLoaded", () => {
//   // Process all top-level templates
//   document.querySelectorAll("[data-source]").forEach((container) => {
//     processTemplate(container, {});
//   });
// });

// 28TH OF March, 2025
// /**
//  * Fades out an element over the given duration (in ms)
//  * and returns a promise that resolves when the fade is complete.
//  * @param {HTMLElement} element - The element to fade out.
//  * @param {number} duration - Duration of the fade in milliseconds.
//  * @returns {Promise}
//  */
// function fadeOut(element, duration = 500) {
//   return new Promise((resolve) => {
//     element.style.transition = `opacity ${duration}ms`;
//     element.style.opacity = 0;
//     setTimeout(() => {
//       resolve();
//     }, duration);
//   });
// }

// /**
//  * Fades in an element over the given duration (in ms)
//  * @param {HTMLElement} element - The element to fade in.
//  * @param {number} duration - Duration of the fade in milliseconds.
//  * @returns {Promise}
//  */
// function fadeIn(element, duration = 500) {
//   return new Promise((resolve) => {
//     element.style.transition = `opacity ${duration}ms`;
//     requestAnimationFrame(() => {
//       element.style.opacity = 1;
//       setTimeout(() => {
//         resolve();
//       }, duration);
//     });
//   });
// }

// /**
//  * Encodes URL parameters safely.
//  */
// function encodeUrlWithParams(url, params = {}) {
//   if (!url || Object.keys(params).length === 0) return url;
//   const queryString = Object.keys(params)
//     .map(
//       (key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`
//     )
//     .join("&");
//   return `${url}${url.includes("?") ? "&" : "?"}${queryString}`;
// }

// /**
//  * Extracts URL parameters from a data attribute and processes any template variables.
//  */
// function extractParamsFromAttribute(paramString, data = {}) {
//   if (!paramString) return {};
//   try {
//     const params = JSON.parse(paramString);
//     Object.keys(params).forEach((key) => {
//       const value = params[key];
//       if (
//         typeof value === "string" &&
//         value.includes("{{") &&
//         value.includes("}}")
//       ) {
//         params[key] = value.replace(/\{\{([^}]+)\}\}/g, (_, varName) =>
//           data[varName.trim()] !== undefined ? data[varName.trim()] : ""
//         );
//       }
//     });
//     return params;
//   } catch (e) {
//     console.error("Error parsing URL params:", e);
//     return null;
//   }
// }

// /**
//  * Recursively replaces placeholders (e.g., {{variable}}) in an object.
//  */
// function replacePlaceholdersInObject(obj, data) {
//   if (typeof obj === "string") {
//     return obj.replace(/\{\{([^}]+)\}\}/g, (_, varName) =>
//       data[varName.trim()] !== undefined ? data[varName.trim()] : ""
//     );
//   } else if (Array.isArray(obj)) {
//     return obj.map((item) => replacePlaceholdersInObject(item, data));
//   } else if (typeof obj === "object" && obj !== null) {
//     let newObj = {};
//     Object.keys(obj).forEach((key) => {
//       newObj[key] = replacePlaceholdersInObject(obj[key], data);
//     });
//     return newObj;
//   }
//   return obj;
// }

// /**
//  * Fetches data from an API endpoint with data-query support.
//  */
// async function fetchDataWithQuery(url, query = null) {
//   if (!url) return [];
//   try {
//     const options = query
//       ? {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(query),
//         }
//       : {};
//     const response = await fetch(url, options);
//     if (!response.ok) throw new Error(`Error fetching data from: ${url}`);
//     return await response.json();
//   } catch (error) {
//     console.error("Fetch error:", error);
//     return [];
//   }
// }

// /**
//  * Processes a template container with data-source and data-query.
//  * Binds data to any child elements with data-bind attributes.
//  * @param {HTMLElement} containerElement - The container element with data-source
//  * @param {Object} parentData - Data from parent template, if any
//  */
// async function processTemplate(containerElement, parentData = {}) {
//   try {
//     // Get the data source info from the container
//     let sourceUrl = containerElement.getAttribute("data-source");

//     // Process query with parent data if needed
//     let query = containerElement.hasAttribute("data-query")
//       ? JSON.parse(containerElement.getAttribute("data-query"))
//       : null;
//     if (query) {
//       query = replacePlaceholdersInObject(query, parentData);
//     }

//     // Process URL parameters with parent data
//     const urlParams = containerElement.hasAttribute("data-params")
//       ? extractParamsFromAttribute(
//           containerElement.getAttribute("data-params"),
//           parentData
//         )
//       : {};
//     if (urlParams === null) return;
//     if (Object.keys(urlParams).length > 0) {
//       sourceUrl = encodeUrlWithParams(sourceUrl, urlParams);
//     }

//     // Fetch data
//     const data = await fetchDataWithQuery(sourceUrl, query);
//     if (!data || !Array.isArray(data) || data.length === 0) return;

//     // Find elements with clone-element attribute in the container
//     let elementsToClone = containerElement.querySelectorAll("[clone-element]");

//     // Convert NodeList to Array for easier manipulation
//     elementsToClone = Array.from(elementsToClone);

//     // If none found and container itself has clone-element, use it
//     if (
//       elementsToClone.length === 0 &&
//       containerElement.hasAttribute("clone-element")
//     ) {
//       elementsToClone = [containerElement];
//     }
//     // Also add the container itself if it has clone-element (even if children do too)
//     else if (containerElement.hasAttribute("clone-element")) {
//       elementsToClone.unshift(containerElement);
//     }

//     // If still no elements to clone, just bind the data to elements with data-bind
//     // without cloning anything
//     if (elementsToClone.length === 0) {
//       // If no elements to clone, just bind the first data item to elements with data-bind
//       if (data.length > 0) {
//         const item = data[0];

//         // Find all elements with data-bind within the container
//         const elementsToBind = containerElement.querySelectorAll("[data-bind]");

//         elementsToBind.forEach((element) => {
//           const field = element.getAttribute("data-bind");
//           if (item.hasOwnProperty(field)) {
//             element.classList.remove("skeleton-loader");
//             if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
//               element.value = item[field];
//             } else {
//               element.textContent = item[field];
//             }
//           } else {
//             element.textContent = "undefined key";
//           }
//         });

//         // Process nested templates with the data
//         const mergedData = { ...parentData, ...item };
//         processNestedTemplates(containerElement, mergedData);
//         document.dispatchEvent(new Event("dbDataReady"));
//       }
//       return;
//     }

//     // Process each template element for each data item
//     elementsToClone.forEach((templateElement) => {
//       // Skip if the element is a child of another element that will be cloned
//       // to prevent nested clones of the same data
//       const isChildOfAnotherTemplate = elementsToClone.some(
//         (el) => el !== templateElement && el.contains(templateElement)
//       );

//       if (isChildOfAnotherTemplate) return;

//       // Hide original template
//       templateElement.style.display = "none";

//       // Use templateElement's parent for insertion
//       // If templateElement is the container itself, find appropriate parent
//       const parentElement =
//         templateElement === containerElement
//           ? containerElement.parentElement
//           : templateElement.parentElement;

//       if (!parentElement) return;

//       const referenceNode = templateElement.nextSibling;

//       // Process each data item
//       data.forEach((item) => {
//         // Clone the template
//         const clone = templateElement.cloneNode(true);
//         clone.style.display = "";
//         clone.removeAttribute("clone-element");

//         // Update data attributes on the cloned element and its children
//         [clone, ...clone.querySelectorAll("[allow-dataset-update]")].forEach(
//           (element) => {
//             if (element.hasAttribute("allow-dataset-update")) {
//               Array.from(element.attributes)
//                 .filter(
//                   (attr) =>
//                     attr.name.startsWith("data-") &&
//                     ![
//                       "data-bind",
//                       "data-source",
//                       "data-params",
//                       "data-query",
//                     ].includes(attr.name)
//                 )
//                 .forEach((attr) => {
//                   const lookupKey = attr.value.trim();
//                   if (item.hasOwnProperty(lookupKey)) {
//                     element.setAttribute(attr.name, item[lookupKey]);
//                   }
//                 });
//             }
//           }
//         );

//         // Find all elements with data-bind at any level within the clone
//         const elementsToBind = [...clone.querySelectorAll("[data-bind]")];

//         // Add the clone itself if it has data-bind
//         if (clone.hasAttribute("data-bind")) {
//           elementsToBind.unshift(clone);
//         }

//         // Bind data to elements
//         elementsToBind.forEach((element) => {
//           const field = element.getAttribute("data-bind");
//           if (item.hasOwnProperty(field)) {
//             element.classList.remove("skeleton-loader");
//             if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
//               element.value = item[field];
//             } else {
//               element.textContent = item[field];
//             }
//           } else {
//             element.textContent = " undefined key";
//           }
//         });

//         // Insert the processed clone
//         parentElement.insertBefore(clone, referenceNode);
//         fadeIn(clone);

//         // Merge parent data with current item data for nested templates
//         const mergedData = { ...parentData, ...item };

//         // Process nested templates with the merged data context
//         processNestedTemplates(clone, mergedData);
//         document.dispatchEvent(new Event("dbDataReady"));
//       });
//     });
//   } catch (error) {
//     console.error("Error processing template:", error);
//   }
// }

// /**
//  * Process all nested templates within an element
//  * @param {HTMLElement} element - The parent element
//  * @param {Object} data - Data context to pass to nested templates
//  */
// function processNestedTemplates(element, data) {
//   const nestedTemplates = element.querySelectorAll("[data-source]");
//   nestedTemplates.forEach((nestedTemplate) => {
//     processTemplate(nestedTemplate, data);
//   });
// }

// // Initialize on DOM content loaded
// document.addEventListener("DOMContentLoaded", () => {
//   // Process all top-level templates
//   document.querySelectorAll("[data-source]").forEach((container) => {
//     if (container.getAttribute("data-autoload") !== "false") {
//       processTemplate(container, {});
//     }
//   });
// });
