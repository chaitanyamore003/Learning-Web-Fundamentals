const CHECKOUT_URL = "https://checkout.razorpay.com/v1/checkout.js";

let scriptPromise = null;
let checkoutInProgress = false;

// Load the official Razorpay script only when required.
export function loadRazorpay() {
  if (typeof window.Razorpay === "function") {
    return Promise.resolve(window.Razorpay);
  }

  if (scriptPromise) {
    return scriptPromise;
  }

  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");

    script.src = CHECKOUT_URL;
    script.async = true;

    function cleanup() {
      window.clearTimeout(timeout);
      script.onload = null;
      script.onerror = null;
    }

    function fail(message) {
      cleanup();
      script.remove();
      reject(new Error(message));
    }

    const timeout = window.setTimeout(() => {
      fail("Payment gateway took too long to load. Please try again.");
    }, 15000);

    script.onload = () => {
      if (typeof window.Razorpay !== "function") {
        fail("Unable to initialize the payment gateway.");
        return;
      }

      cleanup();
      resolve(window.Razorpay);
    };

    script.onerror = () => {
      fail("Unable to load the payment gateway. Check your connection.");
    };

    document.head.appendChild(script);
  }).catch((error) => {
    scriptPromise = null;
    throw error;
  });

  return scriptPromise;
}

// Validate the payment details received from our backend.
function validatePayment(appointment) {
  const payment = appointment?.payment;

  if (
    appointment?.id == null ||
    appointment.status !== "PENDING_PAYMENT" ||
    payment?.status !== "PENDING"
  ) {
    throw new Error("This appointment is not awaiting payment.");
  }

  // Blissora supports Test Mode only.
  if (
    typeof payment.keyId !== "string" ||
    !payment.keyId.startsWith("rzp_test_")
  ) {
    throw new Error("Only Razorpay Test Mode payments are supported.");
  }

  if (
    typeof payment.razorpayOrderId !== "string" ||
    !payment.razorpayOrderId.startsWith("order_") ||
    !Number.isSafeInteger(payment.amountPaise) ||
    payment.amountPaise <= 0 ||
    payment.currency !== "INR"
  ) {
    throw new Error("Invalid payment details received from the server.");
  }

  return payment;
}

// Open checkout using an existing appointment reservation.
export async function openRazorpayCheckout(appointment, customer = {}) {
  if (checkoutInProgress) {
    throw new Error("A payment checkout is already in progress.");
  }

  const payment = validatePayment(appointment);

  checkoutInProgress = true;

  try {
    const Razorpay = await loadRazorpay();

    return await new Promise((resolve, reject) => {
      let settled = false;
      let paymentFailure = null;

      function finish(result) {
        if (settled) return;

        settled = true;
        resolve(result);
      }

      function fail(error) {
        if (settled) return;

        settled = true;
        reject(error);
      }

      const options = {
        key: payment.keyId,
        order_id: payment.razorpayOrderId,
        amount: payment.amountPaise,
        currency: payment.currency,

        name: "Blissora",
        description: appointment.serviceName || "Salon appointment",

        prefill: {
          name: customer.name || "",
          email: customer.email || "",
          contact: customer.phone || "",
        },

        theme: {
          color: "#51366D",
        },

        remember_customer: false,

        // Let our booking page manage retries using the same order.
        retry: {
          enabled: false,
        },

        handler(response) {
          const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
            response;

          if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
          ) {
            fail(new Error("Incomplete payment response received."));
            return;
          }

          // Payment still requires backend verification.
          finish({
            status: "submitted",
            paymentResponse: {
              razorpay_order_id,
              razorpay_payment_id,
              razorpay_signature,
            },
          });
        },

        modal: {
          confirm_close: true,
          escape: true,
          backdropclose: false,

          ondismiss() {
            if (paymentFailure) {
              finish({
                status: "failed",
                message: paymentFailure,
              });
              return;
            }

            finish({
              status: "dismissed",
              message: "Payment checkout was closed.",
            });
          },
        },
      };

      try {
        const checkout = new Razorpay(options);

        checkout.on("payment.failed", (response) => {
          paymentFailure =
            response?.error?.description ||
            "Payment could not be completed. Please try again.";
        });

        checkout.open();
      } catch (error) {
        fail(error);
      }
    });
  } finally {
    checkoutInProgress = false;
  }
}
