document.addEventListener("DOMContentLoaded", function () {
  const payMethodCheckBoxes = document.querySelectorAll(".payment-method");
  const productSelected = document.querySelectorAll("[data-price]");

  window.totalPrice = 0;
  window.selectedItems = {};
  window.paymentOptionChoosen = null;

  function updateTotalPrice(price, isAdding, itemName) {
    price = parseFloat(price) || 0;

    if (isAdding) {
      window.totalPrice += price;
      window.selectedItems[itemName] = price;
    } else {
      window.totalPrice -= price;
      delete window.selectedItems[itemName];
    }

    console.log("Total Price:", window.totalPrice);
    console.log("Selected Items:", window.selectedItems);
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

  function updatePaymentDetails(event) {
    if (event.target.checked) {
      payMethodCheckBoxes.forEach((checkbox) => {
        if (checkbox !== event.target) {
          checkbox.checked = false; // Uncheck the other checkbox
        }
      });

      if (event.target.value === "paynow") {
        window.paymentOptionChoosen = "paynow";
      } else if (event.target.value === "paylater") {
        window.paymentOptionChoosen = "paylater";
      }
    } else {
      // If no checkboxes are checked, reset payment option to null
      const anyChecked = Array.from(payMethodCheckBoxes).some(
        (checkbox) => checkbox.checked
      );
      if (!anyChecked) {
        window.paymentOptionChoosen = null;
      }
    }
  }

  productSelected.forEach((product) => {
    product.addEventListener("change", getProductPrice);
  });

  payMethodCheckBoxes.forEach((checkbox) => {
    checkbox.addEventListener("change", updatePaymentDetails);
  });
});
