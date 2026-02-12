(function () {
  "use strict";

  // Store all form contexts in a global map for reference
  const formContexts = new Map();

  function reloadIt() {
    "use strict";
    // console.log("Was triggered");
    // Get all form parent containers
    let stepParentContainers = document.querySelectorAll(".form_steps");
    // console.log("Step Cont: ", stepParentContainers[0]);
    // Preserve existing contexts by ID before rebuilding
    const existingContexts = new Map();
    formContexts.forEach((context, id) => {
      existingContexts.set(id, {
        currentStep: context.currentStep,
        validSets: context.validSets,
        allFormValidInputs: context.allFormValidInputs,
      });
    });

    // Clear current contexts before rebuilding
    formContexts.clear();

    stepParentContainers.forEach((stepParentContainer, index) => {
      // Generate a unique ID for this form if it doesn't have one
      const formId = stepParentContainer.id || `formstepParent-${index}`;
      stepParentContainer.id = formId; // Ensure form has an ID

      // Create a context object to hold form-specific elements and state
      const formContext = {
        container: stepParentContainer,
        formSteps: stepParentContainer.querySelectorAll(".form-step"),
        formIndicationSlider: stepParentContainer.querySelector(
          "#formIndicationSlider"
        ),
        finishBtn: stepParentContainer.querySelector("#finishBtn"),
        validSets: [], // Track validation per step using Set()
        allFormValidInputs: new Set(), // Store valid input elements
        groupsProcessed: new Set(), // Track processed groups for validation
        processedGroups: new Set(), // Track processed groups for event listeners
        eventListenerMap: new Map(), // Track elements with attached listeners to prevent duplicates
        uniqueGroups: new Set(),
        currentStep: 1, // Default to step 1 initially
      };

      // Get form length
      formContext.formStepLength = formContext.formSteps.length;

      // Store this context in our global map
      formContexts.set(formId, formContext);

      // Add a data attribute to identify which form buttons belong to
      stepParentContainer.querySelectorAll("button").forEach((button) => {
        button.setAttribute("data-form-id", formId);
      });

      // Set up finish button properties if it exists
      if (formContext.finishBtn) {
        formContext.originalOnClickMsg = formContext.finishBtn.getAttribute(
          "data-onclick-msg-original"
        );
        formContext.finishBtnParent = formContext.finishBtn.parentElement;

        // Handle click of finish btn to show onclick msg
        // Only add the listener if it doesn't already exist
        if (
          !formContext.finishBtn.hasAttribute("data-click-handler-attached")
        ) {
          formContext.finishBtn.addEventListener("click", function () {
            let onclickMsgProcessing = formContext.finishBtn.getAttribute(
              "data-onclick-msg-processing"
            );
            formContext.finishBtn.textContent = onclickMsgProcessing;
          });
          formContext.finishBtn.setAttribute(
            "data-click-handler-attached",
            "true"
          );
        }
      }

      // Set up form finish note
      formContext.finishFormNote = /*html*/ `
        <div class="finish-form-note">
          <span>💡 Please complete all required inputs to proceed.</span>
        </div>
      `;

      // Process mandatory content
      const excludedTypes = ["checkbox", "radio"];
      formContext.allMandatoryContent = Array.from(
        stepParentContainer.querySelectorAll("[data-mandatory]")
      ).reduce((filtered, item) => {
        if (excludedTypes.includes(item.type)) {
          if (!formContext.uniqueGroups.has(item.name)) {
            formContext.uniqueGroups.add(item.name);
            filtered.push(item); // Only add one per group
          }
        } else {
          filtered.push(item);
        }
        return filtered;
      }, []);

      // Initialize validation sets for each form step
      formContext.formSteps.forEach(() =>
        formContext.validSets.push(new Set())
      );

      // Build the indicator slider specifically for this form
      buildIndicationSlider(formContext);

      // IMPORTANT: Try to restore previous state for this form
      if (existingContexts.has(formId)) {
        const prevState = existingContexts.get(formId);
        formContext.currentStep = prevState.currentStep;

        // Only restore validation state if we're rebuilding an existing form
        if (prevState.validSets && prevState.validSets.length > 0) {
          formContext.validSets = prevState.validSets;
        }
        if (
          prevState.allFormValidInputs &&
          prevState.allFormValidInputs.size > 0
        ) {
          formContext.allFormValidInputs = prevState.allFormValidInputs;
        }
      } else {
        // If this is a new form, check URL params
        const urlParam = new URLSearchParams(window.location.search);
        const stepParam = urlParam.get(`${formId}-step`);
        if (stepParam) {
          formContext.currentStep = parseInt(stepParam) || 1;
        }
      }

      // Attach event listeners specific to this form
      attachIndicatorClickEvents(formContext);

      // Initial update
      updateStep(formContext);

      // Initial validation
      validateForm(formContext);

      // Scroll to current indicator on load
      if (formContext.formIndicationSlider) {
        let scrollToItem = formContext.formIndicationSlider.querySelector(
          `[data-step="${formContext.currentStep.toString()}"]`
        );
        if (scrollToItem) {
          scrollToSlider(formContext.formIndicationSlider, scrollToItem);
        }
      }

      if (formContext.finishBtn) {
        formContext.finishBtn.parentElement.classList.add("disabled");
        formContext.finishBtn.disabled = true; // Disable the finish button initially
      }
    });
  }

  // Global navigation functions that find the correct form context
  function nextStep(event) {
    // Determine which form this button belongs to
    const button = event?.target || event;
    const formId =
      button.getAttribute("data-form-id") || findFormIdFromElement(button);

    if (!formId || !formContexts.has(formId)) {
      console.error("Could not determine which form to navigate", button);
      return;
    }

    const context = formContexts.get(formId);
    if (context.currentStep < context.formStepLength) {
      context.currentStep++;
      updateStep(context);
    }
  }

  function prevStep(event) {
    // // Determine which form this button belongs to
    // const button = event?.target || event;
    // const formId = button.getAttribute('data-form-id') || findFormIdFromElement(button);
    // if (!formId || !formContexts.has(formId)) {
    //   console.error('Could not determine which form to navigate', button);
    //   return;
    // }
    // const context = formContexts.get(formId);
    // if (context.currentStep > 1) {
    //   context.currentStep--;
    //   updateStep(context);
    // }
  }

  // Helper function to find which form an element belongs to
  function findFormIdFromElement(element) {
    // Walk up the DOM tree to find the parent form
    let current = element;
    while (current && current !== document.body) {
      if (current.id && formContexts.has(current.id)) {
        return current.id;
      }
      // Look for a data-form-id attribute
      if (current.getAttribute("data-form-id")) {
        return current.getAttribute("data-form-id");
      }
      current = current.parentElement;
    }

    // Fallback: if there's only one form context, use that
    if (formContexts.size === 1) {
      return Array.from(formContexts.keys())[0];
    }

    return null;
  }

  function buildIndicationSlider(context) {
    const { formIndicationSlider, formSteps } = context;

    if (formIndicationSlider) {
      // Clear existing indicators before rebuilding
      formIndicationSlider.innerHTML = "";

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
        formIndicationSlider.appendChild(formIndicator);
      });

      // Store the form sliders in the context
      context.formSlider =
        formIndicationSlider.querySelectorAll(".form-indicator");
    }
  }

  function attachIndicatorClickEvents(context) {
    const { formIndicationSlider } = context;

    if (formIndicationSlider) {
      formIndicationSlider
        .querySelectorAll(".form-indicator")
        .forEach((item) => {
          // Add click event listener if not already attached
          if (!item.hasAttribute("data-click-handler-attached")) {
            item.addEventListener("click", function () {
              let clickedStep = this.getAttribute("data-step");

              if (clickedStep !== context.currentStep.toString()) {
                context.currentStep = parseInt(clickedStep.trim());
                updateStep(context);
                scrollToSlider(formIndicationSlider, this);
              }
            });
            item.setAttribute("data-click-handler-attached", "true");
          }
        });
    }
  }

  function scrollToSlider(container, item) {
    if (!container || !item) return;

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

  function validateInput(item, stepIndex, mandatoryLength, context) {
    const { container, validSets, allFormValidInputs, groupsProcessed } =
      context;

    let currentFormStep = container.querySelector(".form-step.active");
    let currentFormStepBtn;

    if (currentFormStep) {
      currentFormStepBtn = currentFormStep.querySelector(".input_box button");
    }

    const validSet = validSets[stepIndex];

    let isValid = false;
    let inputContentLength =
      item.type === "password"
        ? 8 // Default min password length
        : item.type === "tel"
        ? 11 // Default min tel length
        : 1;

    switch (item.type) {
      case "text":
        isValid = item.value.trim().length > 0; // Must not be empty
        break;
      case "password":
        isValid = item.value.length >= inputContentLength; // Min length check

        // const form = container.querySelector(".form-step.active");
        // const passwordField = form.querySelector("#password");
        // const confirmPasswordField = form.querySelector("#confirmPassword");

        // if (passwordField && confirmPasswordField) {
        //   if (isValid) {
        //     validSet.delete(passwordField);
        //     allFormValidInputs.delete(passwordField);
        //   }

        //   isValid =
        //     passwordField.value.trim() !== "" &&
        //     confirmPasswordField.value.trim() !== "" &&
        //     passwordField.value === confirmPasswordField.value; // Must match
        // }
        break;
      case "email":
        isValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(
          item.value
        );
        break;
      case "tel":
        isValid =
          item.value.length === inputContentLength && !isNaN(item.value.trim()); // Min length check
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

        // Process the entire group at once
        if (!groupsProcessed.has(groupName)) {
          groupsProcessed.add(groupName); // Track processed groups

          let groupItems = currentFormStep.querySelectorAll(
            `input[name="${groupName}"]`
          );

          // Clear previous validations for this group
          groupItems.forEach((groupItem) => {
            validSet.delete(groupItem);
            allFormValidInputs.delete(groupItem);
          });

          // Check if any input in the group is checked
          isValid = [...groupItems].some((input) => input.checked);

          // Add just one representative item from the group if valid
          if (isValid) {
            validSet.add(item); // Add one representative item
            allFormValidInputs.add(item);
          }
        } else {
          // Skip duplicate processing
          return; // Exit early for already processed groups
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

    // Check if all mandatory fields are valid in this step
    let isStepValid =
      Array.from(validSet).filter(
        (input) => input.type === "checkbox" || input.type === "radio"
      ).length >= mandatoryLength || validSet.size === mandatoryLength;

    if (isStepValid) {
      // console.log("Was here 3");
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
    if (context.finishBtn && context.finishBtnParent) {
      if (allFormValidInputs.size >= context.allMandatoryContent.length) {
        // console.log("Was here 4");
        context.finishBtn.parentElement.classList.remove("disabled");
        context.finishBtn.disabled = false;

        if (context.finishBtnParent.querySelector(".finish-form-note")) {
          context.finishBtnParent.querySelector(".finish-form-note").remove();
        }
      } else {
        context.finishBtn.parentElement.classList.add("disabled");
        context.finishBtn.disabled = true;

        // Check if the finish-form-note already exists
        if (!context.finishBtnParent.querySelector(".finish-form-note")) {
          let finishFormNote = document.createElement("div");
          finishFormNote.classList.add("finish-form-note");
          finishFormNote.innerHTML = `<span>💡 Please complete all required inputs to proceed.</span>`;

          context.finishBtnParent.prepend(finishFormNote);
        }
      }
    }
  }

  function handlePasswordVisibility(context) {
    context.container.querySelectorAll(".password_eye").forEach((toggleBtn) => {
      if (!toggleBtn.hasAttribute("data-listener")) {
        // Prevent multiple listeners
        toggleBtn.setAttribute("data-listener", "true");
        toggleBtn.addEventListener("click", function () {
          const wrapper = this.closest(".password_wrapper");
          const input = wrapper.querySelector("input");
          const passwordVisible = wrapper.querySelector(".password_see");
          const passwordNotVisible = wrapper.querySelector(".password_unsee");

          const isPassword = input.type === "password";
          input.type = isPassword ? "text" : "password";

          passwordVisible.classList.toggle("active", !isPassword);
          passwordNotVisible.classList.toggle("active", isPassword);
        });
      }
    });
  }

  function validateForm(context) {
    const {
      container,
      validSets,
      processedGroups,
      allFormValidInputs,
      eventListenerMap,
    } = context;

    // Clear processed groups tracking for fresh validation
    context.groupsProcessed.clear();

    let currentFormStep = container.querySelector(".form-step.active");
    if (!currentFormStep) return;

    let currentFormStepBtn = currentFormStep.querySelector(".input_box button");

    // Get step index for the current active form
    const stepIndex = Array.from(
      container.querySelectorAll(".form-step")
    ).indexOf(currentFormStep);

    // Ensure we have a validSet for this step
    if (!validSets[stepIndex]) {
      validSets[stepIndex] = new Set();
    }

    // Get mandatory fields for current step
    let mandatoryContent = currentFormStep.querySelectorAll("[data-mandatory]");

    if (mandatoryContent.length > 0) {
      // console.log("Here1");
      // Attach event listeners
      mandatoryContent.forEach((item) => {
        if (item.nodeName === "INPUT" || item.nodeName === "SELECT") {
          // Generate a unique key for this element
          const elementKey = `${currentFormStep.id || "step"}-${
            item.id || item.name || "input"
          }-${item.type}`;

          if (item.type === "radio" || item.type === "checkbox") {
            let groupName = item.name;

            // Only process each group once
            if (!processedGroups.has(groupName)) {
              processedGroups.add(groupName);

              let groupItems = container.querySelectorAll(
                `input[name="${groupName}"]`
              );

              // Attach event listener to each checkbox/radio in the group
              groupItems.forEach((groupItem) => {
                groupItem.addEventListener("change", () => {
                  // Clear previous processing state before validation
                  context.groupsProcessed.clear();
                  // Validate the entire group at once using the first element
                  validateInput(groupItems[0], stepIndex, 1, context);
                });
              });

              // Initial validation - call once per group
              validateInput(groupItems[0], stepIndex, 1, context);
            }
          } else {
            // Handle text inputs, selects, etc.
            // Only add event listener if not already done
            if (!eventListenerMap.has(elementKey)) {
              if (item.type === "password") {
                handlePasswordVisibility(context);
              }

              item.addEventListener("input", () => {
                validateInput(
                  item,
                  stepIndex,
                  mandatoryContent.length,
                  context
                );
              });

              if (item.nodeName === "SELECT") {
                item.addEventListener("change", () =>
                  validateInput(
                    item,
                    stepIndex,
                    mandatoryContent.length,
                    context
                  )
                );
              }

              // Mark as processed
              eventListenerMap.set(elementKey, true);
            }

            // Initial validation for this input
            validateInput(item, stepIndex, mandatoryContent.length, context);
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

      // Check if all form fields are valid
      if (context.finishBtn) {
        if (allFormValidInputs.size < context.allMandatoryContent.length) {
          // console.log("Was here 14");
          context.finishBtn.parentElement.classList.add("disabled");
          context.finishBtn.disabled = true;
        }
      }
    }
    // console.log("Mandatory Content", mandatoryContent.length);

    // Initialize password visibility toggling
    handlePasswordVisibility(context);
  }

  function updateStep(context) {
    const { container, formSteps, formSlider, validSets } = context;

    // Reset tracking sets for fresh validation
    context.groupsProcessed.clear();
    context.processedGroups.clear();

    // Remove active class from all steps and sliders
    formSteps.forEach((form) => {
      form.classList.remove("active");
    });

    if (formSlider) {
      formSlider.forEach((slider) => {
        slider.classList.remove("active");
      });
    }

    // Get current step elements
    const currentStepElement = container.querySelector(
      `#form${context.currentStep}`
    );
    const currentStepIndication = context.formIndicationSlider
      ? context.formIndicationSlider.querySelector(
          `[data-step="${context.currentStep.toString()}"]`
        )
      : null;

    // Make current step active
    if (currentStepElement) {
      currentStepElement.classList.add("active");
    }

    if (currentStepIndication) {
      currentStepIndication.classList.add("active");
    }

    // Setup current step button state
    let currentFormStep = container.querySelector(".form-step.active");
    if (currentFormStep) {
      let currentFormStepBtn =
        currentFormStep.querySelector(".input_box button");
      if (currentFormStepBtn) {
        currentFormStepBtn.disabled = true;
        currentFormStepBtn.parentElement.classList.add("disabled");
      }

      // Get step index
      const stepIndex = Array.from(
        container.querySelectorAll(".form-step")
      ).indexOf(currentFormStep);

      // Ensure we have a validSet for this step
      if (!validSets[stepIndex]) {
        validSets[stepIndex] = new Set();
      }

      // Validate all mandatory inputs in this step
      let mandatoryContent =
        currentFormStep.querySelectorAll("[data-mandatory]");
      mandatoryContent.forEach((item) => {
        validateInput(item, stepIndex, mandatoryContent.length, context);
      });
    }

    // Scroll indicator into view
    if (context.formIndicationSlider && currentStepIndication) {
      scrollToSlider(context.formIndicationSlider, currentStepIndication);
    }

    // Run validation for this step
    validateForm(context);

    // Update URL with form-specific step parameter - only for the currently active form
    const formId = container.id || "form";
    const url = new URL(window.location);

    // Only update URL if this form's param exists or if we're setting it for the first time
    if (
      url.searchParams.has(`${formId}-step`) ||
      !url.searchParams.has(`form`)
    ) {
      url.searchParams.set(`${formId}-step`, context.currentStep);

      // Preserve params for other forms
      formContexts.forEach((otherContext, otherId) => {
        if (otherId !== formId && otherContext.currentStep) {
          url.searchParams.set(`${otherId}-step`, otherContext.currentStep);
        }
      });

      history.pushState({ step: context.currentStep, formId }, "", url);
    }
  }

  // Handle browser back/forward buttons
  window.addEventListener("popstate", function () {
    const urlParams = new URLSearchParams(window.location.search);
    formContexts.forEach((context, formId) => {
      const stepParam = urlParams.get(`${formId}-step`);
      if (stepParam) {
        const newStep = parseInt(stepParam);
        if (!isNaN(newStep)) {
          context.currentStep = newStep;
          updateStep(context);
        }
      }
    });
  });

  // Make functions available globally
  document.addEventListener("DOMContentLoaded", function () {
    reloadIt();

    window.reloadIt = reloadIt;
    window.validateForm = validateForm;
    window.nextStep = nextStep;
    window.prevStep = prevStep;
  });
})();
