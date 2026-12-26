
/* ==========================================
   FDR REALTY - COMPLETE WEBSITE JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", function () {

  /* ==========================================
     1. MOBILE MENU
  ========================================== */

  const menuBtn = document.querySelector(".menu");
  const siteNav = document.querySelector("#siteNav");

  if (menuBtn && siteNav) {

    menuBtn.addEventListener("click", function () {

      const isOpen = siteNav.classList.toggle("open");

      menuBtn.setAttribute("aria-expanded", isOpen);

      menuBtn.innerHTML = isOpen ? "&times;" : "&#9776;";

    });

    siteNav.querySelectorAll("a").forEach(link => {

      link.addEventListener("click", function () {
        siteNav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.innerHTML = "&#9776;";
      });

    });

    document.addEventListener("click", function (event) {

      if (
        !menuBtn.contains(event.target) &&
        !siteNav.contains(event.target)
      ) {
        siteNav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.innerHTML = "&#9776;";
      }

    });

    document.addEventListener("keydown", function (event) {

      if (event.key === "Escape") {
        siteNav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.innerHTML = "&#9776;";
      }

    });

  }


  /* ==========================================
     2. PROPERTY MATCH WIZARD
  ========================================== */

  const form = document.getElementById("propertyMatchForm");

  if (form) {

    const steps = form.querySelectorAll(".wizard-step");

    const labels = document.querySelectorAll(
      ".wizard-steps span"
    );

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

      labels.forEach((label, i) => {
        label.classList.toggle("current", i === index);
      });

      currentStep = index;

      if (count) {
        count.textContent =
          String(index + 1).padStart(2, "0") +
          " / " +
          String(totalSteps).padStart(2, "0");
      }

      if (backBtn) {
        backBtn.disabled = index === 0;
      }

      if (nextBtn) {
        nextBtn.style.display =
          index === totalSteps - 1 ? "none" : "inline-block";
      }

      if (error) error.textContent = "";

      if (index === 6) {
        createReview();
      }

      form.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });

    }


    function validateStep() {

      const activeStep = steps[currentStep];

      const radioNames = [
        ...new Set(
          [...activeStep.querySelectorAll(
            'input[type="radio"]'
          )].map(input => input.name)
        )
      ];

      for (const name of radioNames) {

        const selected = activeStep.querySelector(
          'input[name="' + name + '"]:checked'
        );

        if (!selected) {
          error.textContent = "Please select an option first.";
          return false;
        }

      }

      return true;

    }


    function getValue(name) {

      const selected = form.querySelector(
        'input[name="' + name + '"]:checked'
      );

      return selected ? selected.value : "Not selected";

    }


    function getAdditionalDetails() {

      return [
        ...form.querySelectorAll(
          'input[name="details"]:checked'
        )
      ].map(input => input.value);

    }


    function createReview() {

      if (!review) return;

      const data = [
        ["Home Type", getValue("homeType")],
        ["Location", getValue("location")],
        ["Budget", getValue("budget")],
        ["Property Size", getValue("size")],
        ["Lifestyle", getValue("lifestyle")],
        [
          "Additional Details",
          getAdditionalDetails().join(", ") || "None selected"
        ]
      ];

      review.replaceChildren();

      data.forEach(([heading, value]) => {

        const item = document.createElement("div");

        const strong = document.createElement("strong");

        strong.textContent = heading + ": ";

        item.appendChild(strong);

        item.appendChild(
          document.createTextNode(value)
        );

        review.appendChild(item);

      });

    }


    if (nextBtn) {

      nextBtn.addEventListener("click", function () {

        if (!validateStep()) return;

        if (currentStep < totalSteps - 1) {
          showStep(currentStep + 1);
        }

      });

    }


    if (backBtn) {

      backBtn.addEventListener("click", function () {

        if (currentStep > 0) {
          showStep(currentStep - 1);
        }

      });

    }


    if (sendBtn) {

      sendBtn.addEventListener("click", function () {

        const phone = "919649609236";

        const details = [
          "Home Type: " + getValue("homeType"),
          "Location: " + getValue("location"),
          "Budget: " + getValue("budget"),
          "Size: " + getValue("size"),
          "Lifestyle: " + getValue("lifestyle"),
          "Additional Details: " +
            (getAdditionalDetails().join(", ") || "None")
        ];

        const message =
          "Hello FDR Realty!\n\n" +
          "I want to find a property.\n\n" +
          details.join("\n");

        const url =
          "https://wa.me/" + phone +
          "?text=" + encodeURIComponent(message);

        window.open(url, "_blank");

      });

    }

    showStep(0);

  }


  /* ==========================================
     3. BUTTON ANIMATIONS
  ========================================== */

  document.querySelectorAll("button").forEach(button => {

    button.addEventListener("pointerdown", function () {
      button.style.transform = "scale(0.96)";
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach(event => {

      button.addEventListener(event, function () {
        button.style.transform = "";
      });

    });

  });


  /* ==========================================
     4. SCROLL REVEAL / ZOOM
  ========================================== */

  const revealElements = document.querySelectorAll(
    "section, .property-card, .feature-card, .location-card"
  );

  if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver(
      function (entries) {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add("scroll-visible");

            observer.unobserve(entry.target);

          }

        });

      },
      {
        threshold: 0.12
      }
    );

    revealElements.forEach(element => {

      element.classList.add("scroll-reveal");

      observer.observe(element);

    });

  } else {

    revealElements.forEach(element => {
      element.classList.add("scroll-visible");
    });

  }


  /* ==========================================
     5. SMOOTH SCROLL
  ========================================== */

  document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", function (event) {

      const targetId = this.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (target) {

        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

      }

    });

  });


  /* ==========================================
     6. CONSOLE STATUS
  ========================================== */

  console.log("FDR Realty Website JavaScript Loaded Successfully!");

});
