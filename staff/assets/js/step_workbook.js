// Get form (steps) parent container
let stepParentContainer = document.getElementById("formstepParent");
// Get all form steps
let formSteps = document.querySelectorAll(".form-step");
let formStepLength = formSteps.length;
const excludedTypes = ["checkbox", "radio"];

// Group mandatory inputs by name for checkboxes and radios
function getMandatoryContent() {
  // First get all mandatory elements
  const allElements = Array.from(
    stepParentContainer.querySelectorAll("[data-mandatory]")
  );

  // Track unique groups
  const uniqueGroups = new Map();

  // Filter and organize elements
  return allElements.reduce((filtered, item) => {
    if (excludedTypes.includes(item.type)) {
      // For checkboxes and radios, group by name
      if (!uniqueGroups.has(item.name)) {
        uniqueGroups.set(item.name, item);
        filtered.push(item); // Only add one representative per group
      }
    } else {
      // For other inputs, add directly
      filtered.push(item);
    }
    return filtered;
  }, []);
}

// Get all mandatory content with proper grouping
let allMandatoryContent = getMandatoryContent();

let finishBtn = document.getElementById("finishBtn");
let finishBtnParent = finishBtn.parentElement;
let finishFormNote = /*html*/ `
  <div class="finish-form-note">
    <span>💡 Please complete all required inputs to proceed.</span>
  </div>
`;

//  Form Indication Slider
let formInidcationSlider = document.getElementById("formIndicationSlider");
let formSlider;

function buildIndicationSlider() {
  formSteps.forEach((form) => {
    let dataIndicationAttr = form.getAttribute("data-indication");
    let dataStepAttr = form.getAttribute("data-step");

    // Create the container element
    let formIndicator = document.createElement("div");
    formIndicator.className = "form-indicator";
    formIndicator.setAttribute("data-step", dataStepAttr);

    // Create the span element
    let span = document.createElement("span");
    span.textContent = dataIndicationAttr;

    // Append span to formIndicator
    formIndicator.appendChild(span);

    // Append formIndicator to the slider container
    formInidcationSlider.appendChild(formIndicator);

    formSlider = formInidcationSlider.querySelectorAll(".form-indicator");
  });
}

function attachIndicatorClickEvents() {
  document.querySelectorAll(".form-indicator").forEach((item) => {
    item.addEventListener("click", function () {
      const container = formInidcationSlider; // Ensure correct ID

      let currentFormStep = item.getAttribute("data-step");
      if (currentFormStep != currentStep) {
        currentStep = currentFormStep.trim();
        updateStep();
        scrollToSlider(container, item);
      }
    });
  });
}

function scrollToSlider(container, item) {
  const containerRect = container.getBoundingClientRect();
  const itemRect = item.getBoundingClientRect();

  const containerCenter = containerRect.left + containerRect.width / 2;
  const itemCenter = itemRect.left + itemRect.width / 2;

  const scrollOffset = itemCenter - containerCenter;

  container.scrollBy({
    left: scrollOffset,
    behavior: "smooth",
  });
}

const validSets = []; // Track validation per step using Set()

// Initialize Set() for each form step
formSteps.forEach(() => validSets.push(new Set()));

const allFormValidInputs = new Set(); // Store valid input elements

const isValidEmail = (email) =>
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
const isDigitsOnly = (value) => !isNaN(value.trim());

// Get mandatory content for a specific step with proper grouping
function getStepMandatoryContent(currentFormStep) {
  // Get all mandatory elements in this step
  const allElements = Array.from(
    currentFormStep.querySelectorAll("[data-mandatory]")
  );

  // Track unique groups in this step
  const uniqueGroups = new Map();

  // Filter and organize elements for this step
  return allElements.reduce((filtered, item) => {
    if (excludedTypes.includes(item.type)) {
      // For checkboxes and radios, group by name
      if (!uniqueGroups.has(item.name)) {
        uniqueGroups.set(item.name, item);
        filtered.push(item); // Only add one representative per group
      }
    } else {
      // For other inputs, add directly
      filtered.push(item);
    }
    return filtered;
  }, []);
}

function validateInput(item, stepIndex, stepMandatoryLength) {
  let currentFormStep = document.querySelector(".form-step.active");
  let currentFormStepBtn;
  if (currentFormStep) {
    currentFormStepBtn = currentFormStep.querySelector(".input_box button");
  }
  const validSet = validSets[stepIndex];

  let isValid = false;
  let inputContentLength =
    item.type === "password"
      ? minPasswordChar || 8
      : item.type === "tel"
      ? minMobileNumberChar || 11
      : 1; // Set min length per type

  switch (item.type) {
    case "text":
      isValid = item.value.trim().length >= inputContentLength; // Must not be empty
      break;
    case "password":
      isValid = item.value.length >= inputContentLength; // Min length check
      break;
    case "email":
      isValid = isValidEmail(item.value);
      break;
    case "tel":
      isValid =
        item.value.length >= inputContentLength && isDigitsOnly(item.value); // Min length check
      break;
    case "select-one":
      isValid = item.value.trim() !== ""; // Ensure an option is selected
      break;
    case "number":
      isValid = item.value.trim() !== "" && Number(item.value) > 0;
      break;
    case "radio":
    case "checkbox":
      let groupName = item.name;
      let groupItems = currentFormStep.querySelectorAll(
        `input[name="${groupName}"]`
      );

      // Check if any item in the group is checked
      isValid = [...groupItems].some((input) => input.checked);

      // Store the validation status by group name rather than individual inputs
      if (isValid) {
        // Use groupName as key in validSet
        validSet.add(groupName);
        allFormValidInputs.add(groupName);
      } else {
        validSet.delete(groupName);
        allFormValidInputs.delete(groupName);
      }
      return; // Exit early since we already handled Set storage for groups
      break;
  }

  // Mark as valid or invalid (for non-radio/checkbox)
  if (isValid) {
    validSet.add(item);
    allFormValidInputs.add(item);
  } else {
    validSet.delete(item);
    allFormValidInputs.delete(item);
  }

  // Check if all mandatory fields in current step are valid
  const isStepValid = validSet.size >= stepMandatoryLength;

  if (isStepValid) {
    if (currentFormStepBtn) {
      currentFormStepBtn.disabled = false;
      currentFormStepBtn.parentElement.classList.remove("disabled");
    }
  } else {
    if (currentFormStepBtn) {
      currentFormStepBtn.disabled = true;
      currentFormStepBtn.parentElement.classList.add("disabled");
    }
  }

  // Check if all form fields are valid
  if (allFormValidInputs.size >= allMandatoryContent.length) {
    if (finishBtn) {
      finishBtn.parentElement.classList.remove("disabled");
      finishBtn.disabled = false;

      if (finishBtnParent.querySelector(".finish-form-note")) {
        finishBtnParent.querySelector(".finish-form-note").remove();
      }
    }
  } else {
    if (finishBtn) {
      finishBtn.parentElement.classList.add("disabled");
      finishBtn.disabled = true;

      // Check if the finish-form-note already exists
      if (!finishBtnParent.querySelector(".finish-form-note")) {
        let finishFormNote = document.createElement("div");
        finishFormNote.classList.add("finish-form-note");
        finishFormNote.innerHTML = `<span>💡 Please complete all required inputs to proceed.</span>`;

        finishBtnParent.prepend(finishFormNote);
      }
    }
  }

  console.log("Current form (valid):", validSet.size);
  console.log("Current form Mandatory Length:", stepMandatoryLength);
  console.log("All Valid input count:", allFormValidInputs.size);
  console.log("All Mandatory Length:", allMandatoryContent.length);
}

function validateForm() {
  let currentFormStep = document.querySelector(".form-step.active");
  if (!currentFormStep) return;

  let currentFormStepBtn = currentFormStep.querySelector(".input_box button");

  // Check if a validSet exists for the current step, else initialize it
  const stepIndex = Array.from(document.querySelectorAll(".form-step")).indexOf(
    currentFormStep
  );

  if (!validSets[stepIndex]) {
    validSets[stepIndex] = new Set();
  }

  // Get properly grouped mandatory content for this step
  let stepMandatoryContent = getStepMandatoryContent(currentFormStep);

  if (stepMandatoryContent.length > 0) {
    // Attach event listeners
    stepMandatoryContent.forEach((item) => {
      if (item.nodeName === "INPUT" || item.nodeName === "SELECT") {
        if (item.type === "radio" || item.type === "checkbox") {
          let groupName = item.name;
          let groupItems = currentFormStep.querySelectorAll(
            `input[name="${groupName}"]`
          );

          // Attach event listener to each checkbox/radio in the group
          groupItems.forEach((groupItem) => {
            // Remove any existing listeners (optional, to prevent duplicates)
            const newGroupItem = groupItem.cloneNode(true);
            groupItem.parentNode.replaceChild(newGroupItem, groupItem);

            // Add the event listener
            newGroupItem.addEventListener("change", () =>
              validateInput(
                newGroupItem,
                stepIndex,
                stepMandatoryContent.length
              )
            );
          });

          // Validate initial state
          validateInput(item, stepIndex, stepMandatoryContent.length);
        } else {
          // For other input types
          // Clone to remove existing listeners (optional)
          const newItem = item.cloneNode(true);
          item.parentNode.replaceChild(newItem, item);

          // Add event listeners
          newItem.addEventListener("input", () =>
            validateInput(newItem, stepIndex, stepMandatoryContent.length)
          );

          if (newItem.nodeName === "SELECT") {
            newItem.addEventListener("change", () =>
              validateInput(newItem, stepIndex, stepMandatoryContent.length)
            );
          }

          // Validate initial state
          validateInput(newItem, stepIndex, stepMandatoryContent.length);
        }
      }
    });
  } else {
    // No mandatory fields in this step
    if (currentFormStepBtn) {
      currentFormStepBtn.disabled = false;
      currentFormStepBtn.parentElement.classList.remove("disabled");
    }
  }

  console.log("Step Mandatory Content Count:", stepMandatoryContent.length);
}

function getQueryParam(param) {
  const urlParam = new URLSearchParams(window.location.search);
  return urlParam.get(param);
}

// current step
let currentStep = parseInt(getQueryParam("form")) || 1;
window.addEventListener("DOMContentLoaded", function () {
  // Re-calculate all mandatory content when DOM loads
  allMandatoryContent = getMandatoryContent();

  let scrollToItem = formInidcationSlider.querySelector(
    `[data-step="${currentStep.toString()}"]`
  );
  scrollToSlider(formInidcationSlider, scrollToItem);
  if (finishBtn) {
    finishBtn.parentElement.classList.add("disabled");
    finishBtn.disabled = true; // Disable the finish button
  }
});

window.addEventListener("popstate", function (event) {
  const state = event.state;
  if (state) {
    currentStep = state.step;
    updateStep();
  }
});

function nextStep() {
  if (currentStep < formStepLength) {
    currentStep++;
    updateStep();
  }
}

function prevStep() {
  if (currentStep > 1) {
    currentStep--;
    updateStep();
  }
}

buildIndicationSlider();
attachIndicatorClickEvents(); // Attach event listeners after elements are created
updateStep();
validateForm();

function updateStep() {
  formSteps.forEach((form) => {
    form.classList.remove("active");
  });

  formSlider.forEach((slider) => {
    slider.classList.remove("active");
  });

  const currentStepElement = document.getElementById(`form${currentStep}`);
  const currentStepIndication = formInidcationSlider.querySelector(
    `[data-step = "${currentStep.toString()}"]`
  );

  if (currentStepElement) {
    currentStepElement.classList.add("active");
  }
  if (currentStepIndication) {
    currentStepIndication.classList.add("active");
  }

  scrollToSlider(formInidcationSlider, currentStepIndication);
  validateForm(); // This will properly set up validation for the new step

  // Update the browser's history state
  history.pushState({ step: currentStep }, null, `?form=${currentStep}`);
}

// Update the browser's history state
history.replaceState(
  {
    step: currentStep,
  },
  null,
  `?form=${currentStep}`
);
