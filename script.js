
/* ==================================
   FDR REALTY - PROPERTY MATCH WIZARD
================================== */

document.addEventListener("DOMContentLoaded", function () {

  const form = document.getElementById("propertyMatchForm");

  if (!form) return;

  const steps = form.querySelectorAll(".wizard-step");
  const stepLabels = document.querySelectorAll(".wizard-steps span");

  const nextBtn = document.getElementById("wizardNext");
  const backBtn = document.getElementById("wizardBack");
  const count = document.getElementById("wizardCount");
  const error = document.getElementById("wizardError");
  const review = document.getElementById("matchReview");
  const sendBtn = document.getElementById("sendMatch");

  let currentStep = 0;

  const totalSteps = steps.length;

  function showStep(index) {

    steps.forEach((step, i) => {
      step.classList.toggle("active", i === index);
    });

    stepLabels.forEach((label, i) => {
      label.classList.toggle("current", i === index);
    });

    currentStep = index;

    count.textContent =
      String(index + 1).padStart(2, "0") +
      " / " +
      String(totalSteps).padStart(2, "0");

    backBtn.disabled = index === 0;

    nextBtn.style.display =
      index === totalSteps - 1 ? "none" : "inline-block";

    error.textContent = "";

    if (index === 6) {
      createReview();
    }
  }

  function validateStep() {

    const activeStep = steps[currentStep];

    const radioGroups = {};

    activeStep.querySelectorAll(
      'input[type="radio"]'
    ).forEach(input => {
      radioGroups[input.name] = true;
    });

    for (const name of Object.keys(radioGroups)) {

      const selected = activeStep.querySelector(
        'input[name="' + name + '"]:checked'
      );

      if (!selected) {
        error.textContent = "Please select an option to continue.";
        return false;
      }
    }

    error.textContent = "";
    return true;
  }

  function getValue(name) {

    const selected = form.querySelector(
      'input[name="' + name + '"]:checked'
    );

    return selected ? selected.value : "Not selected";
  }

  function createReview() {

    const details = [
      ["Home Type", getValue("homeType")],
      ["Location", getValue("location")],
      ["Budget", getValue("budget")],
      ["Property Size", getValue("size")],
      ["Lifestyle", getValue("lifestyle")]
    ];

    const selectedDetails = [
      ...form.querySelectorAll(
        'input[name="details"]:checked'
      )
    ].map(input => input.value);

    details.push([
      "Additional Details",
      selectedDetails.length
        ? selectedDetails.join(", ")
        : "None selected"
    ]);

    review.replaceChildren();

    details.forEach(([heading, value]) => {

      const item = document.createElement("div");

      const strong = document.createElement("strong");
      strong.textContent = heading + ": ";

      item.appendChild(strong);
      item.appendChild(document.createTextNode(value));

      review.appendChild(item);
    });
  }

  nextBtn.addEventListener("click", function () {

    if (!validateStep()) return;

    if (currentStep < totalSteps - 1) {
      showStep(currentStep + 1);
    }

  });

  backBtn.addEventListener("click", function () {

    if (currentStep > 0) {
      showStep(currentStep - 1);
    }

  });

  sendBtn.addEventListener("click", function () {

    const phone = "919649609236";

    const selectedDetails = [
      "Home Type: " + getValue("homeType"),
      "Location: " + getValue("location"),
      "Budget: " + getValue("budget"),
      "Size: " + getValue("size"),
      "Lifestyle: " + getValue("lifestyle"),
      "Additional Details: " +
        [...form.querySelectorAll(
          'input[name="details"]:checked'
        )].map(input => input.value).join(", ")
    ];

    const message =
      "Hello FDR Realty!\n\n" +
      "I am interested in finding a property.\n\n" +
      selectedDetails.join("\n");

    const whatsappURL =
      "https://wa.me/" + phone +
      "?text=" + encodeURIComponent(message);

    window.open(whatsappURL, "_blank");

  });

  showStep(0);

});
