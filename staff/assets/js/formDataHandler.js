const formValues = {}; // Object to store form data

function getInputValue(input) {
  // If the input has the data-rl-value attribute, return its value; otherwise, return the input.value
  return input.hasAttribute("data-rl-value")
    ? input.getAttribute("data-rl-value")
    : input.value;
}

function updateObject(event) {
  const input = event.target;
  const key = input.id || input.name; // Use id or fallback to name if id is missing
  if (!key) return; // Skip elements without id or name

  let value;
  if (input.type === "checkbox") {
    // For checkboxes, collect all checked checkboxes with the same name using getInputValue()
    const checkboxes = document.querySelectorAll(
      `input[name="${input.name}"]:checked`
    );
    value = Array.from(checkboxes).map((cb) => getInputValue(cb));
  } else {
    value = getInputValue(input) || null;
  }

  formValues[key] = value;
  // console.log("Form value in object format: ", formValues);
  updateSummary(); // Update the displayed text
}

function updateSummary() {
  document.querySelectorAll(".extract_f_input").forEach((span) => {
    // Use data-user if present, otherwise use data-key
    const key = span.dataset.user || span.dataset.key;
    // Only update the span if we have a non-empty value in formValues for this key.
    if (
      formValues.hasOwnProperty(key) &&
      formValues[key] !== null &&
      formValues[key] !== ""
    ) {
      const value = formValues[key];
      span.textContent = Array.isArray(value) ? value.join(", ") : value;
      // console.log("Value: ", value);
    }
    // Otherwise, leave the existing text (for example, from the database)
  });
}

// Attach event listeners to all input and select elements
document.querySelectorAll("input, select").forEach((input) => {
  input.addEventListener("input", updateObject);
});

// Initialize the form values on page load (if needed)
document.addEventListener("DOMContentLoaded", updateSummary);
