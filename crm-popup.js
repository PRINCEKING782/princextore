(function () {
  const CRM_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyHQWlZ_b1A7FF_PlKjH2ZDlkHCsLIvZ1Cof9wWYnE4nD1uViyL0IJ49V77dzlK79WTXQ/exec";

  // Popup CSS
  const style = document.createElement("style");
  style.textContent = `
    #px-overlay {
      position: fixed; inset: 0; background: rgba(15, 37, 71, 0.65);
      display: none; align-items: center; justify-content: center;
      z-index: 99999; padding: 16px; backdrop-filter: blur(4px);
    }
    #px-modal {
      background: #fff; width: 100%; max-width: 400px; border-radius: 16px;
      padding: 26px; box-shadow: 0 20px 50px rgba(0,0,0,0.25); position: relative;
      font-family: 'Plus Jakarta Sans', Arial, sans-serif;
    }
    #px-close {
      position: absolute; top: 14px; right: 16px; border: none; background: none;
      font-size: 22px; cursor: pointer; color: #64748b;
    }
    #px-modal h3 { color: #0f2547; font-size: 21px; margin-bottom: 6px; }
    #px-modal p { color: #475569; font-size: 13.5px; margin-bottom: 16px; }
    #px-modal input {
      width: 100%; padding: 11px 14px; margin-bottom: 12px; border: 1.5px solid #cbd5e1;
      border-radius: 10px; font-size: 14px; outline: none;
    }
    #px-modal input:focus { border-color: #1d63dc; }
    #px-submit {
      width: 100%; padding: 12px; background: #0f2547; color: #fff; border: none;
      border-radius: 10px; font-size: 15px; font-weight: 700; cursor: pointer;
    }
    #px-submit:hover { background: #1a3b6e; }
  `;
  document.head.appendChild(style);

  // Popup HTML
  const overlay = document.createElement("div");
  overlay.id = "px-overlay";
  overlay.innerHTML = `
    <div id="px-modal">
      <button id="px-close">&times;</button>
      <h3>Get Best Discount!</h3>
      <p id="px-prod-label">Apni details bharein aur turant deal payein.</p>
      <form id="px-lead-form">
        <input type="text" id="px-name" placeholder="Aapka Naam" required />
        <input type="tel" id="px-phone" placeholder="WhatsApp / Contact Number" required pattern="[0-9+\\s\\-]{8,15}" />
        <input type="email" id="px-email" placeholder="Email Address" required />
        <button type="submit" id="px-submit">Continue to Deal →</button>
      </form>
    </div>
  `;
  document.body.appendChild(overlay);

  let targetUrl = "";
  let selectedProduct = "";

  // Intercept every link click on product cards / wa links
  document.addEventListener("click", function (e) {
    const link = e.target.closest("a.card, a.wa-btn, .contact-info a");
    if (!link) return;
    e.preventDefault();
    targetUrl = link.getAttribute("href");
    const titleEl = link.querySelector("h3");
    selectedProduct = titleEl ? titleEl.textContent.trim() : (link.textContent.trim() || "General Inquiry");
    document.getElementById("px-prod-label").textContent = `Deal: ${selectedProduct} — Apni details enter karein:`;
    overlay.style.display = "flex";
  }, true);

  document.getElementById("px-close").onclick = () => overlay.style.display = "none";
  overlay.onclick = (e) => { if (e.target === overlay) overlay.style.display = "none"; };

  // Save to Google Sheet CRM and redirect to WhatsApp
  document.getElementById("px-lead-form").onsubmit = async function (e) {
    e.preventDefault();
    const btn = document.getElementById("px-submit");
    btn.textContent = "Saving...";
    btn.disabled = true;

    const payload = {
      name: document.getElementById("px-name").value.trim(),
      phone: document.getElementById("px-phone").value.trim(),
      email: document.getElementById("px-email").value.trim(),
      product: selectedProduct
    };

    try {
      await fetch(CRM_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.error("CRM Error:", err);
    }

    overlay.style.display = "none";
    btn.textContent = "Continue to Deal →";
    btn.disabled = false;
    e.target.reset();

    if (targetUrl) {
      window.open(targetUrl, "_blank");
    }
  };
})();
