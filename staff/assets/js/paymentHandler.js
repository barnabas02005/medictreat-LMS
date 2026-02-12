function PaymentHandler() {
  const payMethodCheckBoxes = document.querySelectorAll(".payment-method");
  const paymentConfirmationContent = document.getElementById(
    "paymentConfirmationContent"
  );

  const productSelected = document.querySelectorAll("[data-price]");
  console.log("Product: ", productSelected.length);

  window.allProductPrice;

  window.totalPrice = 0;
  window.selectedItems = {};
  window.paymentOptionChoosen = null;
  window.theBalanceDue = null;

  function updateTotalPrice(price, isAdding, itemName) {
    price = parseFloat(price) || 0;

    if (isAdding) {
      window.totalPrice += price;
      window.selectedItems[itemName] = price;
    } else {
      window.totalPrice -= price;
      delete window.selectedItems[itemName];
    }

    window.allProductPrice = window.totalPrice;
    console.log("Total Price:", window.totalPrice);
    console.log("Selected Items:", window.selectedItems);

    // Update the UI when prices change
    updatePaymentUI();
  }

  function getProductPrice(event) {
    let productPrice = event.target.getAttribute("data-price");
    let itemName = event.target.getAttribute("data-rl-value");
    let isCheckedOrSelected = false;

    if (event.target.type === "checkbox" || event.target.type === "radio") {
      isCheckedOrSelected = event.target.checked;
    } else if (
      event.target.tagName === "SELECT" ||
      event.target.tagName === "INPUT"
    ) {
      isCheckedOrSelected = event.target.value !== "";
    }

    updateTotalPrice(productPrice, isCheckedOrSelected, itemName);
  }

  productSelected.forEach((product) => {
    product.addEventListener("change", getProductPrice);
  });

  // Check on page load if no checkboxes are checked
  function checkInitialSelection() {
    let anyChecked = Array.from(payMethodCheckBoxes).some(
      (checkbox) => checkbox.checked
    );
    if (!anyChecked) {
      prevStep(); // Call prevStep() if no method is selected
    }
  }

  checkInitialSelection(); // Run check on page load

  payMethodCheckBoxes.forEach((checkbox) => {
    checkbox.addEventListener("change", updatePaymentDetails);
  });

  let payLaterSelectedChecked = document.querySelector(
    "input[value='paylater']"
  );

  // New function to update UI without requiring payment method reselection
  function updatePaymentUI() {
    // If no payment method is selected yet, don't update UI
    if (!document.querySelector(".payment-method:checked")) return;

    // Get currently selected payment methods
    let selectedMethods = [];
    let payLaterSelected = null;

    payMethodCheckBoxes.forEach((checkbox) => {
      if (checkbox.checked) {
        selectedMethods.push(checkbox.value);
        if (checkbox.value === "paylater") {
          payLaterSelected = checkbox;
        }
      }
    });

    // Update pricing in existing UI based on payment selection
    if (selectedMethods.length === 1) {
      if (selectedMethods[0] === "paylater") {
        // Update the Pay Later price display
        const pricingElement =
          paymentConfirmationContent.querySelector(".pricing");
        if (pricingElement) {
          pricingElement.textContent = `₦${window.totalPrice}`;
        }
        window.theBalanceDue = window.totalPrice;
      } else {
        // Update the Pay Now price display
        const strongElement = paymentConfirmationContent.querySelector(
          ".confirm_note strong"
        );
        if (strongElement) {
          strongElement.textContent = `₦${window.totalPrice}`;
        }
        window.theBalanceDue = null;
      }
    } else if (selectedMethods.length > 1) {
      // Multiple payment methods - update balance due
      updateBalanceDue(
        selectedMethods.filter((m) => m !== "paylater"),
        payLaterSelected
      );
    }
  }

  function updatePaymentDetails() {
    let selectedMethods = [];
    let payLaterSelected = null;
    let payNow = null;

    // Collect selected payment methods
    payMethodCheckBoxes.forEach((checkbox) => {
      if (checkbox.checked) {
        selectedMethods.push(checkbox.value);
        if (checkbox.value === "paylater") {
          payLaterSelected = checkbox;
        } else {
          payNow = checkbox;
        }
      }
    });

    // Reset content
    paymentConfirmationContent.innerHTML = "";
    paymentConfirmationContent.classList.add("hidden");

    if (selectedMethods.length === 0) return;

    let contentHTML = "";

    if (selectedMethods.length === 1) {
      if (selectedMethods[0] === "paylater") {
        contentHTML = `
          <div class="gif_pulse icon">
                          <!-- SVG wallet icon -->
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                              <path
                                d="M18.04 13.55C17.62 13.96 17.38 14.55 17.44 15.18C17.53 16.26 18.52 17.05 19.6 17.05H21.5V18.24C21.5 20.31 19.81 22 17.74 22H7.64C8.47 21.27 9 20.2 9 19C9 16.79 7.21 15 5 15C4.06 15 3.19 15.33 2.5 15.88V11.51C2.5 9.44001 4.18999 7.75 6.25999 7.75H17.74C19.81 7.75 21.5 9.44001 21.5 11.51V12.95H19.48C18.92 12.95 18.41 13.17 18.04 13.55Z"
                                stroke-width="1.5"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              />
                              <path
                                d="M2.5 11.5101V7.84014C2.5 6.65014 3.23 5.59009 4.34 5.17009L12.28 2.17009C13.52 1.71009 14.85 2.62012 14.85 3.95012V7.75011"
                                stroke-width="1.5"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              />
                              <path
                                d="M22.5588 13.9702V16.0302C22.5588 16.5802 22.1188 17.0302 21.5588 17.0502H19.5988C18.5188 17.0502 17.5288 16.2602 17.4388 15.1802C17.3788 14.5502 17.6188 13.9602 18.0388 13.5502C18.4088 13.1702 18.9188 12.9502 19.4788 12.9502H21.5588C22.1188 12.9702 22.5588 13.4202 22.5588 13.9702Z"
                                stroke-width="1.5"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              />
                              <path
                                d="M7 12H14"
                                stroke-width="1.5"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              />
                              <path
                                d="M9 19C9 20.2 8.47 21.27 7.64 22C6.93 22.62 6.01 23 5 23C2.79 23 1 21.21 1 19C1 17.74 1.58 16.61 2.5 15.88C3.19 15.33 4.06 15 5 15C7.21 15 9 16.79 9 19Z"
                                stroke-width="1.5"
                                stroke-miterlimit="10"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              />
                              <path
                                d="M5.25 17.75V19.25L4 20"
                                stroke-width="1.5"
                                stroke-miterlimit="10"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              />
                          </svg>
          </div>
          <div class="confirm_note">
            🕒 Pay Later – The patient is to pay <strong class="pricing">₦${window.totalPrice}</strong> later.
          </div>
        `;
        window.theBalanceDue = window.totalPrice;
        window.paymentOptionChoosen = "paylater";
      } else {
        contentHTML = `
          <div class="gif_pulse">
              <img src="../../global_asset/img/gifs/Pulse_Animation - 1739825032775.gif" alt="pulse animation" />
          </div>
          <div class="confirm_note">
          ✅ Confirm payment of <strong>₦${window.totalPrice}</strong> via <strong>${selectedMethods[0]}</strong>.
          </div>
        `;
        window.theBalanceDue = null;
        window.paymentOptionChoosen = "paynow";
      }
    } else {
      window.allProductPrice = window.totalPrice;
      let methodExcludingPayLater = selectedMethods.filter(
        (m) => m !== "paylater"
      );

      contentHTML = `<div class="instruct_input_entry">Enter Amount Per Payment</div>`;

      methodExcludingPayLater.forEach((method) => {
        contentHTML += `
          <input type="number" id="${method}Amount" class="amount-input" placeholder="Enter amount for ${method}" data-mandatory />
        `;
      });

      contentHTML += `<div class="confirm_note" id="balanceDueMessage">🕒 Pay Later – Remaining Balance: <strong>₦${window.totalPrice}</strong>.</div>`;
    }

    paymentConfirmationContent.innerHTML = contentHTML;
    paymentConfirmationContent.classList.remove("hidden");

    // Add event listeners for inputs
    if (selectedMethods.length > 1) {
      document.querySelectorAll(".amount-input").forEach((input) => {
        input.addEventListener("input", () => {
          enforceMaxLimit(selectedMethods.filter((m) => m !== "paylater"));
          updateBalanceDue(
            selectedMethods.filter((m) => m !== "paylater"),
            payLaterSelected
          );
        });
      });
    }
  }

  function updateBalanceDue(methods, payLaterSelected) {
    let totalPaid = 0;

    methods.forEach((method) => {
      let input = document.getElementById(`${method}Amount`);
      if (input && input.value) {
        totalPaid += parseFloat(input.value) || 0;
      }
    });

    let balanceDue = window.totalPrice - totalPaid;
    let balanceDueMessage = document.getElementById("balanceDueMessage");

    if (balanceDueMessage) {
      if (balanceDue > 0) {
        balanceDueMessage.innerHTML = `🕒! Pay Later – Remaining Balance: <strong>₦${balanceDue}</strong>.`;
        window.theBalanceDue = balanceDue;

        // Auto-check "Pay Later" if balance remains
        if (payLaterSelectedChecked) {
          window.paymentOptionChoosen = "paylater";
          payLaterSelectedChecked.checked = true;
        }
      } else {
        window.theBalanceDue = null;
        balanceDueMessage.innerHTML = `✅ Payment Complete!`;
        if (payLaterSelectedChecked && payLaterSelectedChecked.checked) {
          window.paymentOptionChoosen = "paynow";
          payLaterSelectedChecked.checked = false; // Uncheck Pay Later if no balance is due
        }
      }
    }
  }

  function enforceMaxLimit(methods) {
    let totalPaid = 0;

    methods.forEach((method) => {
      let input = document.getElementById(`${method}Amount`);
      if (input && input.value) {
        totalPaid += parseFloat(input.value) || 0;
      }
    });

    let excessAmount = totalPaid - window.totalPrice;

    if (excessAmount > 0) {
      let highestInput = null;
      let highestValue = 0;

      methods.forEach((method) => {
        let input = document.getElementById(`${method}Amount`);
        if (input && parseFloat(input.value) > highestValue) {
          highestValue = parseFloat(input.value);
          highestInput = input;
        }
      });

      if (highestInput) {
        highestInput.value = highestValue - excessAmount;
      }
    }

    // Prevent increasing inputs when sum reaches total price
    document.querySelectorAll(".amount-input").forEach((input) => {
      let currentTotal = 0;
      document.querySelectorAll(".amount-input").forEach((inp) => {
        currentTotal += parseFloat(inp.value) || 0;
      });

      let maxValue = parseFloat(input.value) || 0;
      input.addEventListener("input", () => {
        let newTotal = 0;
        document.querySelectorAll(".amount-input").forEach((inp) => {
          newTotal += parseFloat(inp.value) || 0;
        });

        if (newTotal > window.totalPrice) {
          input.value = maxValue;
        }
      });
    });
  }
}
