function initGlobalUI() {
  // 1. Accordion Logic
  const accordionGroups = document.querySelectorAll('.faq-group');
  accordionGroups.forEach((group) => {
    if ((group as HTMLElement).dataset.init === "true") return;
    (group as HTMLElement).dataset.init = "true";

    const toggleFaq = (item: HTMLElement, open: boolean) => {
      item.setAttribute("data-open", String(open));
      const trigger = item.querySelector(".faq-trigger");
      const content = item.querySelector(".faq-content") as HTMLElement;
      const icon = item.querySelector(".faq-icon") as HTMLElement;

      if (trigger) trigger.setAttribute("aria-expanded", String(open));
      if (content) {
        content.style.maxHeight = open ? `${content.scrollHeight}px` : "0px";
        content.style.opacity = open ? "1" : "0";
      }
      if (icon) icon.style.transform = open ? "rotate(180deg)" : "rotate(0deg)";
    };

    group.addEventListener("click", (e) => {
      const trigger = (e.target as HTMLElement).closest(".faq-trigger");
      if (!trigger) return;

      const currentItem = trigger.closest(".faq-item") as HTMLElement;
      const isOpen = currentItem.getAttribute("data-open") === "true";

      // Close all currently open items in this group
      group
        .querySelectorAll('.faq-item[data-open="true"]')
        .forEach((openItem) => {
          if (openItem !== currentItem)
            toggleFaq(openItem as HTMLElement, false);
        });

      // Toggle clicked item
      toggleFaq(currentItem, !isOpen);
    });

    // Initialize height and state for any item open by default
    group
      .querySelectorAll('.faq-item[data-open="true"]')
      .forEach((item) => toggleFaq(item as HTMLElement, true));
  });

  // 2. Date Min-Today Validation & Default Today Value
  const dateInputs = document.querySelectorAll('input[type="date"].date-min-today');
  if (dateInputs.length > 0) {
    const today = new Date().toISOString().split("T")[0];
    dateInputs.forEach((input) => {
      const el = input as HTMLInputElement;
      el.min = today;
      if (!el.value) el.value = today;
    });
  }

  // 2b. Page Context & Dynamic Service Price Sync
  const pageName =
    window.location.pathname === "/" ? "Home Page" : window.location.href;
  document.querySelectorAll(".page-title-hidden").forEach((el) => {
    if (el instanceof HTMLInputElement) {
      el.value = pageName;
    }
  });

  document
    .querySelectorAll("form[data-service-prices]:not([data-service-titles])")
    .forEach((formEl) => {
      const form = formEl as HTMLFormElement;
      if (form.dataset.priceInit === "true") return;
      form.dataset.priceInit = "true";

      const pricesData = form.getAttribute("data-service-prices");
      const servicePrices = pricesData ? JSON.parse(pricesData) : {};
      const serviceSelect = form.querySelector(
        'select[name="Service Required"]',
      ) as HTMLSelectElement | null;
      const priceInput = form.querySelector(
        'input[name="Estimated Price"]',
      ) as HTMLInputElement | null;

      const updatePrice = () => {
        if (!serviceSelect || !priceInput) return;
        const selected = serviceSelect.value;
        if (selected === "General Enquiry" || selected === "") {
          priceInput.value = "";
          priceInput.disabled = true;
        } else {
          priceInput.disabled = false;
          priceInput.value = servicePrices[selected] || "N/A";
        }
      };

      if (serviceSelect) {
        serviceSelect.addEventListener("change", updatePrice);
        updatePrice();
      }
    });

  // 3. Web3Forms Dynamic Redirect Origin Setup & Resilient Submission Handler
  const redirectInputs = document.querySelectorAll('.web3-redirect');
  redirectInputs.forEach((el) => {
    if (el instanceof HTMLInputElement) {
      el.value = window.location.origin + "/thank-you/";
    }
  });

  const web3Forms = document.querySelectorAll(
    'form[action="https://api.web3forms.com/submit"]',
  );

  const showFormFallback = (form: HTMLFormElement, message: string) => {
    let alertBox = form.querySelector(".web3-error-banner") as HTMLElement | null;
    if (!alertBox) {
      alertBox = document.createElement("div");
      alertBox.className =
        "web3-error-banner rounded-xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-900 space-y-3";
      alertBox.setAttribute("role", "alert");

      const msgEl = document.createElement("p");
      msgEl.className = "font-medium leading-relaxed";
      msgEl.textContent = message;
      alertBox.appendChild(msgEl);

      const whatsappHref = form.dataset.whatsappUrl;
      const callHref = form.dataset.callUrl;
      if (whatsappHref || callHref) {
        const actions = document.createElement("div");
        actions.className = "flex flex-wrap gap-2";

        if (whatsappHref) {
          const wa = document.createElement("a");
          wa.href = whatsappHref;
          wa.target = "_blank";
          wa.rel = "noopener noreferrer";
          wa.className =
            "inline-flex items-center justify-center rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2 text-xs uppercase tracking-wider transition-colors";
          wa.textContent = "Chat on WhatsApp";
          actions.appendChild(wa);
        }

        if (callHref) {
          const call = document.createElement("a");
          call.href = callHref;
          call.className =
            "inline-flex items-center justify-center rounded-lg bg-brand-900 hover:bg-brand-800 text-white font-bold px-3.5 py-2 text-xs uppercase tracking-wider transition-colors";
          call.textContent = "Call Now";
          actions.appendChild(call);
        }

        alertBox.appendChild(actions);
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const submitContainer = submitBtn?.parentElement;
      if (submitContainer && submitContainer.parentElement === form) {
        form.insertBefore(alertBox, submitContainer);
      } else if (submitBtn?.parentElement) {
        submitBtn.parentElement.insertBefore(alertBox, submitBtn);
      } else {
        form.appendChild(alertBox);
      }
    } else {
      const msgEl = alertBox.querySelector("p");
      if (msgEl) msgEl.textContent = message;
    }
  };

  web3Forms.forEach((formEl) => {
    const form = formEl as HTMLFormElement;
    if (form.dataset.submitInit === "true") return;
    form.dataset.submitInit = "true";

    form.addEventListener("input", () => {
      form.querySelector(".web3-error-banner")?.remove();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      form.querySelector(".web3-error-banner")?.remove();

      const accessKeyInput = form.querySelector(
        'input[name="access_key"]',
      ) as HTMLInputElement | null;
      if (!accessKeyInput?.value?.trim()) {
        showFormFallback(
          form,
          "Online form delivery is temporarily unavailable. Please message us on WhatsApp or call directly for an instant quote.",
        );
        return;
      }

      const submitBtn = form.querySelector(
        'button[type="submit"]',
      ) as HTMLButtonElement | null;
      const labelSpan = submitBtn?.querySelector("span");
      const originalLabel = labelSpan?.textContent || submitBtn?.textContent || "Submit";

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add("opacity-75", "cursor-wait");
        if (labelSpan) labelSpan.textContent = "Sending Request...";
      }

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        const result = await response.json().catch(() => null);

        if (response.ok && result?.success !== false) {
          const redirectInput = form.querySelector(
            ".web3-redirect",
          ) as HTMLInputElement | null;
          const targetUrl =
            redirectInput?.value || `${window.location.origin}/thank-you/`;
          window.location.assign(targetUrl);
          return;
        }

        showFormFallback(
          form,
          "We could not submit your form right now. Please tap WhatsApp or Call below to send your enquiry directly—we reply promptly.",
        );
      } catch {
        showFormFallback(
          form,
          "Network error while sending your enquiry. Please tap WhatsApp or Call below so we can arrange your cab right away.",
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove("opacity-75", "cursor-wait");
          if (labelSpan) labelSpan.textContent = originalLabel;
        }
      }
    });
  });
}

// Register for Astro View Transitions (ClientRouter)
initGlobalUI();
document.addEventListener("astro:page-load", initGlobalUI);
