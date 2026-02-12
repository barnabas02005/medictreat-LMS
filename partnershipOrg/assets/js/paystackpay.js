document.getElementById("payButton").addEventListener("click", function () {
  let paymentData = {
    amount: window.totalPrice, // Amount in Naira (converted to Kobo in PHP)
  };

  // Fetch Paystack public key first
  fetch("../pay_key.php")
    .then((response) => response.json())
    .then((keyData) => {
      if (!keyData.public_key) {
        throw new Error("Public key not found");
      }

      let paystackPublicKey = keyData.public_key;

      // Call the PHP payment endpoint
      return fetch("../phpHelper/verify_payment.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paymentData),
      })
        .then((response) => response.json())
        .then((data) => {
          if (data.success) {
            let paystack = new PaystackPop(); // NEW SYNTAX
            paystack.newTransaction({
              key: paystackPublicKey, // Fetched securely
              email: "medictreat@gmail.com",
              amount: paymentData.amount * 100, // Convert to Kobo
              currency: "NGN",
              reference: data.reference,
              onSuccess: function (response) {
                console.log("Payment successful!", response);

                let form = document.getElementById("bookTestForm");
                let formData = new FormData(form);

                formData.append("paid", "1");
                formData.append("payment_reference_id", response.reference);

                // ✅ Use window.submitForm since it's now global
                MyApp.submitForm(
                  "bookTestForm",
                  "../phpHelper/bookTestAppointment.php",
                  formData
                );
                console.log("Ready to be submitted to database");
              },

              onCancel: function () {
                alert("Payment cancelled.");
              },
            });
          } else {
            alert("Payment failed: " + data.message);
          }
        });
    })
    .catch((error) => console.error("Error:", error));
});
