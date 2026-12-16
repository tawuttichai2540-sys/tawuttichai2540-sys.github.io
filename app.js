(() => {
  const srLive = document.getElementById("sr-live");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll("#product-grid .card");
  const addButtons = document.querySelectorAll(".add-to-cart");

  const openCartBtn = document.getElementById("open-cart-btn");
  const closeCartBtn = document.getElementById("close-cart-btn");
  const cartModal = document.getElementById("cart-modal");
  const cartCountEl = document.getElementById("cart-count");
  const cartItemsEl = document.getElementById("cart-items");
  const cartTotalEl = document.getElementById("cart-total");
  const copyOrderBtn = document.getElementById("copy-order-btn");
  const clearCartBtn = document.getElementById("clear-cart-btn");
  const cartFeedback = document.getElementById("cart-feedback");

  const faqButtons = document.querySelectorAll(".faq-q");
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  let cart = [];
  let lastFocusedEl = null;

  function announce(msg) {
    if (!srLive) return;
    srLive.textContent = "";
    window.setTimeout(() => {
      srLive.textContent = msg;
    }, 30);
  }

  // Category Filtering
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.filter || "all";
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      let visibleCount = 0;
      cards.forEach((card) => {
        const show = target === "all" || card.dataset.category === target;
        card.hidden = !show;
        if (show) visibleCount++;
      });

      announce(`แสดงหมวด ${btn.textContent.trim()} จำนวน ${visibleCount} รายการ`);
    });
  });

  // Cart Rendering
  function renderCart() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartCountEl.textContent = String(totalCount);
    cartTotalEl.textContent = `฿${totalPrice.toLocaleString("th-TH")}`;
    cartItemsEl.innerHTML = "";

    if (cart.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "ยังไม่มีสินค้าในตะกร้า";
      cartItemsEl.appendChild(empty);
      return;
    }

    cart.forEach((item) => {
      const row = document.createElement("div");
      row.className = "cart-row";

      const info = document.createElement("div");
      info.innerHTML = `<strong>${item.name}</strong><br><small>฿${item.price.toLocaleString("th-TH")} × ${item.qty}</small>`;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn btn-outline";
      removeBtn.textContent = "ลบ";
      removeBtn.setAttribute("aria-label", `ลบ ${item.name} ออกจากตะกร้า`);
      removeBtn.addEventListener("click", () => {
        cart = cart.filter((x) => x.id !== item.id);
        renderCart();
        announce(`ลบ ${item.name} ออกจากตะกร้าแล้ว`);
      });

      row.appendChild(info);
      row.appendChild(removeBtn);
      cartItemsEl.appendChild(row);
    });
  }

  addButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const name = btn.dataset.name;
      const price = Number(btn.dataset.price || 0);

      const existing = cart.find((item) => item.id === id);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ id, name, price, qty: 1 });
      }
      renderCart();
      announce(`เพิ่ม ${name} ลงตะกร้าแล้ว`);
    });
  });

  function openCart() {
    lastFocusedEl = document.activeElement;
    cartFeedback.textContent = "";
    renderCart();
    cartModal.hidden = false;
    closeCartBtn.focus();
  }

  function closeCart() {
    cartModal.hidden = true;
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  openCartBtn.addEventListener("click", openCart);
  closeCartBtn.addEventListener("click", closeCart);
  cartModal.addEventListener("click", (e) => {
    if (e.target && e.target.hasAttribute("data-close-cart")) {
      closeCart();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !cartModal.hidden) {
      closeCart();
    }
    if (e.key === "Escape" && authModal && !authModal.hidden) {
      closeAuth();
    }
  });

  copyOrderBtn.addEventListener("click", async () => {
    if (cart.length === 0) {
      cartFeedback.textContent = "กรุณาเพิ่มสินค้าก่อนคัดลอกรายการ";
      return;
    }
    const lines = cart.map(
      (i) => `- ${i.name} x${i.qty} = ฿${(i.price * i.qty).toLocaleString("th-TH")}`
    );
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const summary = `สรุปคำสั่งซื้อ Wuttichai Studio:\n${lines.join("\n")}\nรวมทั้งหมด: ฿${total.toLocaleString("th-TH")}`;

    try {
      await navigator.clipboard.writeText(summary);
      cartFeedback.textContent = "คัดลอกสรุปคำสั่งซื้อแล้ว สามารถนำไปวางส่งในช่องติดต่อหรือ LINE ได้เลยครับ";
    } catch {
      cartFeedback.textContent = summary;
    }
  });

  clearCartBtn.addEventListener("click", () => {
    cart = [];
    renderCart();
    cartFeedback.textContent = "ล้างตะกร้าเรียบร้อยแล้ว";
  });

  // Accessible FAQ Accordion
  faqButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panel = btn.nextElementSibling;
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) {
        panel.hidden = expanded;
      }
      const icon = btn.querySelector("span[aria-hidden='true']");
      if (icon) {
        icon.textContent = expanded ? "+" : "−";
      }
    });
  });

  const copyLineBtn = document.getElementById("copy-line-btn");
  const quickContactStatus = document.getElementById("quick-contact-status");
  if (copyLineBtn) {
    copyLineBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("0646450210");
        quickContactStatus.textContent = "คัดลอกเบอร์/LINE ID: 0646450210 เรียบร้อยแล้ว";
        announce("คัดลอก LINE ID 0646450210 แล้ว");
      } catch {
        quickContactStatus.textContent = "LINE ID: 0646450210";
      }
    });
  }

  // Contact Form -> FormSubmit AJAX to tawuttichai2540@gmail.com
  const submitBtn = document.getElementById("contact-submit-btn");
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("contact-name").value.trim();
    const contact = document.getElementById("contact-email").value.trim();
    const msg = document.getElementById("contact-msg").value.trim();

    if (!name || !contact || !msg) {
      formStatus.textContent = "กรุณากรอกชื่อ, ช่องทางติดต่อ และข้อความให้ครบถ้วนครับ";
      announce(formStatus.textContent);
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    formStatus.textContent = "กำลังส่งข้อความ...";
    announce("กำลังส่งข้อความ");

    try {
      const resp = await fetch("https://formsubmit.co/ajax/tawuttichai2540@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `[Wuttichai Studio] ข้อความใหม่จาก ${name}`,
          name,
          contact,
          message: msg,
        }),
      });
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      formStatus.textContent = `ส่งข้อความเรียบร้อยแล้วครับ คุณ ${name}! (หากเป็นการส่งครั้งแรก กรุณากด Confirm ในอีเมล tawuttichai2540@gmail.com 1 ครั้ง)`;
      contactForm.reset();
    } catch {
      const mailto = `mailto:tawuttichai2540@gmail.com?subject=${encodeURIComponent(
        `[Wuttichai Studio] ติดต่อจาก ${name}`
      )}&body=${encodeURIComponent(`ชื่อ: ${name}\nติดต่อกลับ: ${contact}\n\n${msg}`)}`;
      formStatus.textContent = "ไม่สามารถส่งอัตโนมัติได้ กำลังเปิดแอปอีเมลของคุณ...";
      window.location.href = mailto;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      announce(formStatus.textContent);
    }
  });

  renderCart();

  // ==================== SUPABASE MEMBER SYSTEM ====================
  const SUPABASE_URL = "https://txcbltinlzpmxcwjxojd.supabase.co";
  const SUPABASE_KEY = "sb_publishable_TSU0c6RgV69-Wrd6SVkSBw_jKIwgF-t";
  const sb =
    window.supabase && typeof window.supabase.createClient === "function"
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
      : null;

  const openAuthBtn = document.getElementById("open-auth-btn");
  const closeAuthBtn = document.getElementById("close-auth-btn");
  const authModal = document.getElementById("auth-modal");
  const authGuestView = document.getElementById("auth-guest-view");
  const authMemberView = document.getElementById("auth-member-view");
  const tabLogin = document.getElementById("tab-login");
  const tabSignup = document.getElementById("tab-signup");
  const authNameRow = document.getElementById("auth-name-row");
  const authForm = document.getElementById("auth-form");
  const authSubmitBtn = document.getElementById("auth-submit-btn");
  const authStatus = document.getElementById("auth-status");
  const memberNameDisplay = document.getElementById("member-name-display");
  const memberEmailDisplay = document.getElementById("member-email-display");
  const memberLicensesList = document.getElementById("member-licenses-list");
  const refreshLicensesBtn = document.getElementById("refresh-licenses-btn");
  const logoutBtn = document.getElementById("logout-btn");

  let authMode = "login"; // "login" or "signup"
  let currentUser = null;

  function setAuthMode(mode) {
    authMode = mode;
    const isSignup = mode === "signup";
    tabLogin.classList.toggle("is-active", !isSignup);
    tabLogin.setAttribute("aria-selected", String(!isSignup));
    tabSignup.classList.toggle("is-active", isSignup);
    tabSignup.setAttribute("aria-selected", String(isSignup));
    authNameRow.hidden = !isSignup;
    authSubmitBtn.textContent = isSignup ? "สมัครสมาชิก" : "เข้าสู่ระบบ";
    authStatus.textContent = "";
  }

  async function loadMemberLicenses(user) {
    if (!sb || !user) return;
    memberLicensesList.innerHTML = "<p>กำลังโหลดข้อมูล...</p>";
    try {
      const { data, error } = await sb
        .from("member_licenses")
        .select("product_name, license_key, status")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        memberLicensesList.innerHTML =
          "<p>ยังไม่มีตาราง License Key หรือยังไม่มีคีย์ในระบบ — หากสั่งซื้อแล้วสามารถแจ้งแอดมินเพื่อเพิ่มคีย์ให้ได้ครับ</p>";
        return;
      }

      if (!data || data.length === 0) {
        memberLicensesList.innerHTML = "<p>ยังไม่มี License Key ในบัญชีนี้</p>";
        return;
      }

      memberLicensesList.innerHTML = "";
      data.forEach((row) => {
        const div = document.createElement("div");
        div.className = "cart-row";
        div.innerHTML = `<div><strong>${row.product_name}</strong><br><small>Key: ${row.license_key}</small></div><span>${row.status}</span>`;
        memberLicensesList.appendChild(div);
      });
    } catch {
      memberLicensesList.innerHTML = "<p>ไม่สามารถโหลดข้อมูลคีย์ได้ในขณะนี้</p>";
    }
  }

  function updateAuthUI(user) {
    currentUser = user || null;
    if (currentUser) {
      const displayName =
        (currentUser.user_metadata && currentUser.user_metadata.display_name) ||
        currentUser.email;
      openAuthBtn.textContent = `บัญชี: ${displayName}`;
      authGuestView.hidden = true;
      authMemberView.hidden = false;
      memberNameDisplay.textContent = displayName;
      memberEmailDisplay.textContent = currentUser.email || "-";

      const contactEmailInput = document.getElementById("contact-email");
      if (contactEmailInput && !contactEmailInput.value.trim() && currentUser.email) {
        contactEmailInput.value = currentUser.email;
      }
      loadMemberLicenses(currentUser);
    } else {
      openAuthBtn.textContent = "สมาชิก / เข้าสู่ระบบ";
      authGuestView.hidden = false;
      authMemberView.hidden = true;
    }
  }

  function openAuth() {
    lastFocusedEl = document.activeElement;
    authStatus.textContent = "";
    authModal.hidden = false;
    closeAuthBtn.focus();
  }

  function closeAuth() {
    authModal.hidden = true;
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  if (openAuthBtn && authModal) {
    openAuthBtn.addEventListener("click", openAuth);
    closeAuthBtn.addEventListener("click", closeAuth);
    authModal.addEventListener("click", (e) => {
      if (e.target && e.target.hasAttribute("data-close-auth")) {
        closeAuth();
      }
    });
    tabLogin.addEventListener("click", () => setAuthMode("login"));
    tabSignup.addEventListener("click", () => setAuthMode("signup"));

    authForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!sb) {
        authStatus.textContent = "ไม่สามารถเชื่อมต่อระบบสมาชิกได้ (กรุณาเช็กอินเทอร์เน็ต)";
        return;
      }
      const email = document.getElementById("auth-email").value.trim();
      const password = document.getElementById("auth-password").value;
      const displayName = document.getElementById("auth-name").value.trim();

      if (!email || password.length < 6) {
        authStatus.textContent = "กรุณากรอกอีเมลและรหัสผ่านอย่างน้อย 6 ตัวอักษรครับ";
        announce(authStatus.textContent);
        return;
      }

      authSubmitBtn.disabled = true;
      authStatus.textContent = authMode === "signup" ? "กำลังสมัครสมาชิก..." : "กำลังเข้าสู่ระบบ...";

      try {
        if (authMode === "signup") {
          const { data, error } = await sb.auth.signUp({
            email,
            password,
            options: { data: { display_name: displayName || email.split("@")[0] } },
          });
          if (error) throw error;
          if (data.session && data.user) {
            updateAuthUI(data.user);
            authStatus.textContent = "สมัครสมาชิกและเข้าสู่ระบบสำเร็จ!";
          } else {
            authStatus.textContent = "สมัครสมาชิกสำเร็จ! กรุณาตรวจสอบอีเมลของคุณเพื่อกดยืนยันบัญชีครับ";
          }
        } else {
          const { data, error } = await sb.auth.signInWithPassword({ email, password });
          if (error) throw error;
          updateAuthUI(data.user);
          authStatus.textContent = "เข้าสู่ระบบสำเร็จ!";
        }
      } catch (err) {
        authStatus.textContent = `เกิดข้อผิดพลาด: ${err.message || "ไม่สามารถดำเนินการได้"}`;
      } finally {
        authSubmitBtn.disabled = false;
        announce(authStatus.textContent);
      }
    });

    refreshLicensesBtn.addEventListener("click", () => {
      if (currentUser) loadMemberLicenses(currentUser);
    });

    logoutBtn.addEventListener("click", async () => {
      if (!sb) return;
      await sb.auth.signOut();
      updateAuthUI(null);
      authStatus.textContent = "ออกจากระบบเรียบร้อยแล้ว";
      announce("ออกจากระบบเรียบร้อยแล้ว");
    });

    if (sb) {
      sb.auth.getSession().then(({ data }) => {
        updateAuthUI(data && data.session ? data.session.user : null);
      });
      sb.auth.onAuthStateChange((_event, session) => {
        updateAuthUI(session ? session.user : null);
      });
    }
  }
})();
