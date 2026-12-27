
document.addEventListener("DOMContentLoaded", () => {

  // ==================================
  // 1. MOBILE MENU
  // ==================================

  const menu = document.querySelector(".menu");
  const nav = document.querySelector("#siteNav");

  if (menu && nav) {
    menu.addEventListener("click", (e) => {
      e.stopPropagation();

      nav.classList.toggle("open");
      menu.classList.toggle("active");

      menu.setAttribute(
        "aria-expanded",
        nav.classList.contains("open")
      );
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menu.classList.remove("active");
        menu.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (e) => {
      if (!nav.contains(e.target) && !menu.contains(e.target)) {
        nav.classList.remove("open");
        menu.classList.remove("active");
        menu.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        nav.classList.remove("open");
        menu.classList.remove("active");
        menu.setAttribute("aria-expanded", "false");
      }
    });
  }


  // ==================================
  // 2. PROPERTY MATCH WIZARD
  // ==================================

  const form = document.getElementById("propertyMatchForm");

  if (form) {

    const steps = [...form.querySelectorAll(".wizard-step")];
    const stepLabels = document.querySelectorAll(".wizard-steps span");

    const nextBtn = document.getElementById("wizardNext");
    const backBtn = document.getElementById("wizardBack");
    const count = document.getElementById("wizardCount");
    const error = document.getElementById("wizardError");
    const review = document.getElementById("matchReview");
    const sendBtn = document.getElementById("sendMatch");

    let currentStep = 0;

    function getValue(name) {
      const selected = form.querySelector(
        `[name="${name}"]:checked`
      );
      return selected ? selected.value : "";
    }

    function getDetails() {
      return [...form.querySelectorAll(
        '[name="details"]:checked'
      )].map(item => item.value);
    }

    function validateStep() {
      const activeStep = steps[currentStep];

      if (currentStep === 5) {
        return true;
      }

      if (currentStep === 6 || currentStep === 7) {
        return true;
      }

      const selected = activeStep.querySelector(
        'input[type="radio"]:checked'
      );

      if (!selected) {
        error.textContent = "Please select an option to continue.";
        return false;
      }

      error.textContent = "";
      return true;
    }

    function createReview() {
      const data = {
        "Home Type": getValue("homeType"),
        "Location": getValue("location"),
        "Budget": getValue("budget"),
        "Size": getValue("size"),
        "Lifestyle": getValue("lifestyle"),
        "Important Details": getDetails().join(", ") || "Not specified"
      };

      review.innerHTML = "";

      Object.entries(data).forEach(([label, value]) => {
        const row = document.createElement("p");
        const strong = document.createElement("strong");

        strong.textContent = label + ": ";
        row.appendChild(strong);
        row.appendChild(document.createTextNode(value));

        review.appendChild(row);
      });
    }

    function showStep(index) {
      currentStep = index;

      steps.forEach((step, i) => {
        step.classList.toggle("active", i === index);
      });

      stepLabels.forEach((label, i) => {
        label.classList.toggle("current", i === index);
      });

      count.textContent =
        String(index + 1).padStart(2, "0") +
        " / " +
        String(steps.length).padStart(2, "0");

      backBtn.disabled = index === 0;

      if (index === steps.length - 1) {
        nextBtn.style.display = "none";
      } else {
        nextBtn.style.display = "";
      }

      error.textContent = "";

      if (index === 6) {
        createReview();
      }

      form.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    }

    nextBtn.addEventListener("click", () => {
      if (!validateStep()) return;

      if (currentStep < steps.length - 1) {
        showStep(currentStep + 1);
      }
    });

    backBtn.addEventListener("click", () => {
      if (currentStep > 0) {
        showStep(currentStep - 1);
      }
    });

    form.addEventListener("change", () => {
      error.textContent = "";
    });

    sendBtn.addEventListener("click", () => {

      const details = getDetails();

      const message = `
Hello FDR Realty!

I am interested in finding a property.

Home Type: ${getValue("homeType")}
Location: ${getValue("location")}
Budget: ${getValue("budget")}
Size: ${getValue("size")}
Lifestyle: ${getValue("lifestyle")}
Important Details: ${details.join(", ") || "Not specified"}

Please contact me with suitable property options.

Thank you!
      `;

      const whatsappURL =
        "https://wa.me/919649609236?text=" +
        encodeURIComponent(message);

      window.open(whatsappURL, "_blank");

    });

    showStep(0);
  }


  // ==================================
  // 3. SCROLL REVEAL ANIMATION
  // ==================================

  const revealItems = document.querySelectorAll(
    "section, .property-card, .feature-card, .location-card"
  );

  if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("scroll-visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12
    });

    revealItems.forEach(item => {
      item.classList.add("scroll-reveal");
      observer.observe(item);
    });

  } else {
    revealItems.forEach(item => {
      item.classList.add("scroll-visible");
    });
  }


  // ==================================
  // 4. SAVE PROPERTY BUTTON
  // ==================================

  document.querySelectorAll(".save-property").forEach(button => {

    button.addEventListener("click", () => {

      button.classList.toggle("saved");

      const isSaved = button.classList.contains("saved");

      button.textContent = isSaved ? "♥" : "♡";

      const propertyId =
        button.dataset.propertyId ||
        button.closest("[data-property-id]")?.dataset.propertyId ||
        button.closest(".property-card")?.querySelector("h3")?.textContent ||
        "property";

      let saved = [];

      try {
        saved = JSON.parse(
          localStorage.getItem("fdrSavedProperties") || "[]"
        );
      } catch (e) {
        saved = [];
      }

      if (isSaved) {
        if (!saved.includes(propertyId)) {
          saved.push(propertyId);
        }
      } else {
        saved = saved.filter(item => item !== propertyId);
      }

      localStorage.setItem(
        "fdrSavedProperties",
        JSON.stringify(saved)
      );

    });

  });


  // ==================================
  // 5. BUTTON ANIMATION
  // ==================================

  document.querySelectorAll("button, .btn").forEach(button => {

    button.addEventListener("pointerdown", () => {
      button.classList.add("button-pressed");
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach(event => {
      button.addEventListener(event, () => {
        button.classList.remove("button-pressed");
      });
    });

  });


  // ==================================
  // 6. SMOOTH ANCHOR SCROLL
  // ==================================

  document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", function(e) {

      const target = document.querySelector(
        this.getAttribute("href")
      );

      if (target) {
        e.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }

    });

  });

});
