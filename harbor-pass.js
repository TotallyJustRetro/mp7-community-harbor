/* Harbor Pass: accessible flip, foil tilt, stamp effect, and pass-code copy. */
(() => {
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setStatus(message) {
    const status = document.querySelector("[data-pass-status]");
    if (status) status.textContent = message;
  }

  function setFlipped(card, flipped) {
    card.classList.toggle("is-flipped", flipped);
    card.dataset.passFlipped = String(flipped);
    const front = card.querySelector(".hs-pass-front");
    const back = card.querySelector(".hs-pass-back");
    if (front) {
      front.setAttribute("aria-hidden", String(flipped));
      if (flipped) front.setAttribute("inert", "");
      else front.removeAttribute("inert");
    }
    if (back) {
      back.setAttribute("aria-hidden", String(!flipped));
      if (flipped) back.removeAttribute("inert");
      else back.setAttribute("inert", "");
    }
    document.querySelectorAll("[data-pass-flip]").forEach(button => {
      button.setAttribute("aria-pressed", String(flipped));
      button.textContent = flipped ? "Show pass front ↻" : "Flip for member details ↻";
      button.setAttribute("aria-label", flipped ? "Show the front of your Harbor Pass" : "Flip your Harbor Pass to show member details");
    });
    setStatus(flipped ? "Member manifest: your Harbor stats and earned medals." : "Your pass is ready for boarding.");
  }

  document.addEventListener("click", async event => {
    if (!(event.target instanceof Element)) return;
    const flipButton = event.target.closest("[data-pass-flip]");
    if (flipButton) {
      const card = document.getElementById(flipButton.getAttribute("aria-controls") || "hsHarborPassCard");
      if (card) setFlipped(card, !card.classList.contains("is-flipped"));
      return;
    }

    const copyButton = event.target.closest("[data-pass-copy-code]");
    if (copyButton) {
      const card = document.getElementById("hsHarborPassCard");
      const passCode = card && card.dataset.passCode;
      if (!passCode) return;
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
        setStatus("Clipboard access is unavailable in this browser context.");
        return;
      }
      try {
        await navigator.clipboard.writeText(passCode);
        copyButton.textContent = "Copied to clipboard ✓";
        setStatus("Pass code copied: " + passCode);
        window.setTimeout(() => {
          if (copyButton.isConnected) copyButton.textContent = "Copy pass code ▣";
        }, 1700);
      } catch (error) {
        setStatus("The pass code could not be copied. You can select it on the front of the card.");
      }
      return;
    }

    const stampButton = event.target.closest("[data-pass-stamp]");
    if (stampButton) {
      const card = stampButton.closest(".hs-pass-card");
      if (!card) return;
      card.classList.remove("is-stamped");
      void card.offsetWidth;
      card.classList.add("is-stamped");
      stampButton.setAttribute("aria-pressed", "true");
      setStatus("All aboard! Your Harbor crew badge is sparkling.");
      window.setTimeout(() => {
        card.classList.remove("is-stamped");
        if (stampButton.isConnected) stampButton.setAttribute("aria-pressed", "false");
      }, 950);
    }
  });

  if (!reducedMotion) {
    document.addEventListener("pointermove", event => {
      if (event.pointerType === "touch" || !(event.target instanceof Element)) return;
      const card = event.target.closest(".hs-pass-card");
      if (!card) return;
      const inner = card.querySelector(".hs-pass-card-inner");
      const bounds = card.getBoundingClientRect();
      if (!inner || !bounds.width || !bounds.height) return;
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      inner.style.setProperty("--pass-tilt-x", ((0.5 - y) * 7).toFixed(2) + "deg");
      inner.style.setProperty("--pass-tilt-y", ((x - 0.5) * 8).toFixed(2) + "deg");
    }, { passive: true });

    document.addEventListener("pointerout", event => {
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest(".hs-pass-card");
      if (!card || (event.relatedTarget instanceof Node && card.contains(event.relatedTarget))) return;
      const inner = card.querySelector(".hs-pass-card-inner");
      if (inner) {
        inner.style.setProperty("--pass-tilt-x", "0deg");
        inner.style.setProperty("--pass-tilt-y", "0deg");
      }
    });
  }
})();
