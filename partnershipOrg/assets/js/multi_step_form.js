// Get form (stpes) parent container
let stepParentContainer = document.getElementById("formstepParent");
// Get all form steps
let formSteps = document.querySelectorAll(".form-step");
let formStepLength = formSteps.length;
const excludedTypes = ["checkbox", "radio"];
const uniqueGroups = new Set();

let allMandatoryContent = Array.from(
  stepParentContainer.querySelectorAll("[data-mandatory]")
).reduce((filtered, item) => {
  if (excludedTypes.includes(item.type)) {
    if (!uniqueGroups.has(item.name)) {
      uniqueGroups.add(item.name);
      filtered.push(item); // Only add one per group
    }
  } else {
    filtered.push(item);
  }
  return filtered;
}, []);

let finishBtn = document.getElementById("finishBtn");
let finishBtnParent = finishBtn.parentElement;
let finishFormNote = /*html*/ `
  <div class="finish-form-note">
    <span>💡 Please complete all required inputs to proceed.</span>
  </div>
`;

//  Form Inidcation Slider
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
      // console.log("Current Step: ", currentFormStep);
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

const validInputs = new Set(); // Store valid input elements
function validateInput(item, stepIndex, mandatoryLength) {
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
      isValid = item.value.trim().length > inputContentLength; // Must not be empty
      break;
    case "password":
      isValid = item.value.length >= inputContentLength; // Min length check
      break;
    case "email":
      isValid = isValidEmail(item.value);
      break;
    case "tel":
      isValid =
        item.value.length === inputContentLength && isDigitsOnly(item.value); // Min length check
      break;
    case "select-one":
      isValid = item.value.trim() !== ""; // Ensure an option is selected
      break;
    case "number":
      isValid =
        item.value.trim().length !== "" && Number(item.value.length) > 0;

      console.log("Number length: ", item.value.length);
      break;
    case "radio":
    case "checkbox":
      let groupName = item.name;
      let groupItems = currentFormStep.querySelectorAll(
        `input[name="${groupName}"]`
      );

      groupItems.forEach((groupItem) => {
        validSet.delete(groupItem);
        allFormValidInputs.delete(groupItem);
      });
      isValid = [...groupItems].some((input) => input.checked);

      // If no item is checked, remove all from validSet and allFormValidInputs
      if (!isValid) {
        groupItems.forEach((groupItem) => {
          validSet.delete(groupItem);
          allFormValidInputs.delete(groupItem);
        });
      }
      break;
  }

  // Mark as valid or invalid
  if (isValid) {
    validSet.add(item);
    allFormValidInputs.add(item);
  } else {
    validSet.delete(item);
    allFormValidInputs.delete(item);
  }

  // Check if all mandatory fields are valid
  let isStepValid =
    Array.from(validSet).filter(
      (input) => input.type === "checkbox" || input.type === "radio"
    ).length >= mandatoryLength || validSet.size === mandatoryLength;

  if (isStepValid) {
    if (currentFormStepBtn) {
      currentFormStepBtn.disabled = false;
      currentFormStepBtn.parentElement.classList.remove("disabled");
    }
    // console.log("Hallelujah1");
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
      // console.log("Hallelujah2");
      if (finishBtnParent.querySelector(".finish-form-note")) {
        finishBtnParent.querySelector(".finish-form-note").remove();
      }
    }
  } else {
    if (finishBtn) {
      finishBtn.parentElement.classList.add("disabled");
      finishBtn.disabled = true;
      // console.log("here");

      // Check if the finish-form-note already exists
      if (!finishBtnParent.querySelector(".finish-form-note")) {
        let finishFormNote = document.createElement("div");
        finishFormNote.classList.add("finish-form-note");
        finishFormNote.innerHTML = `<span>💡 Please complete all required inputs to proceed.</span>`;

        finishBtnParent.prepend(finishFormNote);
      }
    }
  }

  // console.log("Current form (valid):", validSet.size);
  // console.log("Current form Mandatory Length:", mandatoryLength);
  // console.log("all Valid input count:", allFormValidInputs.size);

  // console.log("All Mandatory Length:", allMandatoryContent.length);

  // console.log("Mandatory Content inside", mandatoryLength);

  // let html = /*html*/ `
  // <!DOCTYPE html>
  // <html lang="en">
  // <head>
  //   <meta charset="UTF-8">
  //   <meta name="viewport" content="width=device-width, initial-scale=1.0">
  //   <title>Document</title>
  // </head>
  // <body>

  // </body>
  // </html>
  // `;
}

function validateForm() {
  let currentFormStep = document.querySelector(".form-step.active");
  let currentFormStepBtn;
  if (currentFormStep) {
    currentFormStepBtn = currentFormStep.querySelector(".input_box button");

    // Check if a validSet exists for the current step, else initialize it
    const stepIndex = Array.from(
      document.querySelectorAll(".form-step")
    ).indexOf(currentFormStep);
    if (!validSets[stepIndex]) {
      validSets[stepIndex] = new Set();
    }

    // VALIDATE INPUTS
    let mandatoryContent = currentFormStep.querySelectorAll("[data-mandatory]");

    if (mandatoryContent.length > 0) {
      // Attach event listeners
      mandatoryContent.forEach((item) => {
        if (item.nodeName === "INPUT" || item.nodeName === "SELECT") {
          if (item.type === "radio" || item.type === "checkbox") {
            let groupName = item.name;
            let groupItems = stepParentContainer.querySelectorAll(
              `input[name="${groupName}"]`
            );

            // Attach event listener to each checkbox/radio in the group
            groupItems.forEach((groupItem) => {
              groupItem.addEventListener(
                "change",
                () => validateInput(groupItem, stepIndex, 1) // Count as 1 group
              );

              validateInput(groupItem, stepIndex, 1);
            });
          } else {
            item.addEventListener("input", () =>
              validateInput(item, stepIndex, mandatoryContent.length)
            );
            if (item.nodeName === "SELECT") {
              item.addEventListener("change", () =>
                validateInput(item, stepIndex, mandatoryContent.length)
              );
            }
          }
        }
      });
    } else {
      // Enable button if all mandatory fields in the current step are valid
      if (validSets[stepIndex].size === mandatoryContent.length) {
        if (currentFormStepBtn) {
          currentFormStepBtn.disabled = false;
          currentFormStepBtn.parentElement.classList.remove("disabled");
        }
      }
      if (allFormValidInputs.size < allMandatoryContent.length) {
        if (finishBtn) {
          finishBtn.parentElement.classList.add("disabled");
          finishBtn.disabled = true;
        }
      } else {
      }
    }
    console.log("Mandatory Content", mandatoryContent.length);
  }
}

function getQueryParam(param) {
  const urlParam = new URLSearchParams(window.location.search);
  return urlParam.get(param);
}

// current step
let currentStep = parseInt(getQueryParam("form")) || 1;
window.addEventListener("DOMContentLoaded", function () {
  let scrollToItem = formInidcationSlider.querySelector(
    `[data-step="${currentStep.toString()}"]`
  );
  scrollToSlider(formInidcationSlider, scrollToItem);
  if (finishBtn) {
    finishBtn.parentElement.classList.add("disabled");
    finishBtn.disabled = true; // Disable the finsih button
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

  let currentFormStep = document.querySelector(".form-step.active");
  let currentFormStepBtn;
  if (currentFormStep) {
    currentFormStepBtn = currentFormStep.querySelector(".input_box button");
    currentFormStepBtn.disabled = true;
    currentFormStepBtn.parentElement.classList.add("disabled");

    // Check if a validSet exists for the current step, else initialize it
    const stepIndex = Array.from(
      document.querySelectorAll(".form-step")
    ).indexOf(currentFormStep);
    if (!validSets[stepIndex]) {
      validSets[stepIndex] = new Set();
    }

    // VALIDATE INPUTS
    let mandatoryContent = currentFormStep.querySelectorAll("[data-mandatory]");

    mandatoryContent.forEach((item) => {
      // console.log(item);
      validateInput(item, stepIndex, mandatoryContent.length);
    });
  }

  scrollToSlider(formInidcationSlider, currentStepIndication);
  validateForm();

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
