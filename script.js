
document.addEventListener("DOMContentLoaded", function () {

  // MOBILE MENU
  const menuBtn = document.querySelector(".menu");
  const siteNav = document.querySelector(".site-nav");

  if (menuBtn && siteNav) {

    function openMenu() {
      siteNav.classList.add("open");
      menuBtn.classList.add("active");
      menuBtn.setAttribute("aria-expanded", "true");
      menuBtn.innerHTML = "&times;";
      document.body.classList.add("menu-open");
    }

    function closeMenu() {
      siteNav.classList.remove("open");
      menuBtn.classList.remove("active");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.innerHTML = "&#9776;";
      document.body.classList.remove("menu-open");
    }

    menuBtn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();

      if (siteNav.classList.contains("open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close after clicking a menu link
    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    // Close when clicking outside
    document.addEventListener("click", function (event) {
      if (
        !siteNav.contains(event.target) &&
        !menuBtn.contains(event.target)
      ) {
        closeMenu();
      }
    });

    // Close with Escape key
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    // Close when switching to desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 800) {
        closeMenu();
      }
    });
  }

  // SCROLL REVEAL ANIMATION
  const revealTargets = document.querySelectorAll(
    "section, .property, .page-hero, .dark-panel, .split img"
  );

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealTargets.forEach(function (element) {
      element.classList.add("reveal");
      revealObserver.observe(element);
    });
  } else {
    revealTargets.forEach(function (element) {
      element.classList.add("visible");
    });
  }

  // SCROLL ZOOM EFFECT
  const zoomTargets = document.querySelectorAll(".hero, .split img");

  if ("IntersectionObserver" in window) {
    const zoomObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("zoom-visible");
        }
      });
    }, { threshold: 0.15 });

    zoomTargets.forEach(function (element) {
      element.classList.add("zoom-on-scroll");
      zoomObserver.observe(element);
    });
  }

  // SAVE PROPERTY BUTTONS
  document.querySelectorAll("[data-save]").forEach(function (button) {
    const key = button.dataset.save;
    let saved = [];

    try {
      saved = JSON.parse(
        localStorage.getItem("fdrSavedHomes") || "[]"
      );
    } catch (error) {}

    button.textContent = saved.includes(key) ? "♥ Saved" : "♡ Save";

    button.addEventListener("click", function () {
      try {
        let items = JSON.parse(
          localStorage.getItem("fdrSavedHomes") || "[]"
        );

        if (items.includes(key)) {
          items = items.filter(function (item) {
            return item !== key;
          });
        } else {
          items.push(key);
        }

        localStorage.setItem("fdrSavedHomes", JSON.stringify(items));

        button.textContent = items.includes(key)
          ? "♥ Saved"
          : "♡ Save";

      } catch (error) {
        button.textContent = "Saved";
      }
    });
  });

});
