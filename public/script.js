(() => {
  const client = window.supabaseClient;
  const modal = document.getElementById("authModal");
  const form = document.getElementById("authForm");
  const message = document.getElementById("formMessage");
  const usernameField = document.getElementById("usernameField");
  const usernameInput = form.elements.username;
  const emailInput = form.elements.email;
  const passwordInput = form.elements.password;
  const submitButton = form.querySelector(".submit-button");
  let mode = "login";

  const showMessage = (text, isError = false) => {
    message.textContent = text;
    message.style.color = isError ? "#ff777d" : "#9ed9ad";
  };

  function setMode(nextMode) {
    mode = nextMode;
    const registering = mode === "register";
    usernameField.classList.toggle("hidden", !registering);
    usernameInput.required = registering;
    passwordInput.autocomplete = registering ? "new-password" : "current-password";
    document.getElementById("authTitle").innerHTML = registering
      ? "Create your<br><em>account.</em>"
      : "Welcome<br><em>back.</em>";
    submitButton.innerHTML = registering ? "Create account <span>↗</span>" : "Log in <span>↗</span>";
    document.querySelectorAll("[data-auth-tab]").forEach(button => {
      button.classList.toggle("active", button.dataset.authTab === mode);
    });
    showMessage("");
  }

  function openModal(nextMode) {
    setMode(nextMode);
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    emailInput.focus();
  }
  function closeModal() {
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-auth]").forEach(button => {
    button.addEventListener("click", () => openModal(button.dataset.openAuth));
  });
  document.querySelectorAll("[data-auth-tab]").forEach(button => {
    button.addEventListener("click", () => setMode(button.dataset.authTab));
  });
  document.getElementById("closeAuth").addEventListener("click", closeModal);
  modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });

  document.getElementById("menuToggle").addEventListener("click", event => {
    const nav = document.getElementById("mobileNav");
    const opened = nav.classList.toggle("open");
    event.currentTarget.setAttribute("aria-expanded", String(opened));
  });
  document.querySelectorAll("#mobileNav a").forEach(link => link.addEventListener("click", () => {
    document.getElementById("mobileNav").classList.remove("open");
    document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
  }));

  async function updateSession() {
    if (!client) return;
    const { data: { session } } = await client.auth.getSession();
    const status = document.getElementById("sessionStatus");
    const name = document.getElementById("previewUsername");
    const login = document.querySelector(".preview-login");
    const logout = document.getElementById("logoutButton");
    if (session?.user) {
      const username = session.user.user_metadata?.username || session.user.email || "Miembro";
      name.textContent = username;
      status.textContent = "SIGNED IN";
      login.classList.add("hidden");
      logout.classList.remove("hidden");
    } else {
      name.textContent = "Tu usuario.";
      status.textContent = "NOT SIGNED IN";
      login.classList.remove("hidden");
      logout.classList.add("hidden");
    }
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!client) {
      showMessage("Supabase is not configured. Check supabase-config.js.", true);
      return;
    }
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    submitButton.disabled = true;
    submitButton.style.opacity = ".6";
    showMessage(mode === "register" ? "Creating your account..." : "Signing in...");
    try {
      if (mode === "register") {
        const username = usernameInput.value.trim();
        if (username.length < 3) throw new Error("Username must be at least 3 characters.");
        const { data, error } = await client.auth.signUp({
          email, password, options: { data: { username }, emailRedirectTo: window.location.origin + "/" }
        });
        if (error) throw error;
        if (data.session) {
          showMessage("Account created successfully.");
          await updateSession();
          setTimeout(closeModal, 900);
        } else {
          showMessage("Sign-up started. Check your email to confirm your account.");
        }
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        showMessage("Signed in successfully.");
        await updateSession();
        setTimeout(closeModal, 700);
      }
    } catch (error) {
      showMessage(error.message || "Something went wrong. Please try again.", true);
    } finally {
      submitButton.disabled = false;
      submitButton.style.opacity = "1";
    }
  });

  document.getElementById("logoutButton").addEventListener("click", async () => {
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) {
      showMessage(error.message, true);
      return;
    }
    await updateSession();
  });

  if (client) {
    client.auth.onAuthStateChange(() => { updateSession(); });
    updateSession();
  }


  // Discord OAuth verification status returned by the Netlify callback.
  const discordStatus = document.getElementById("discordVerificationStatus");
  const discordMessage = document.getElementById("discordVerifyMessage");
  const discordParams = new URLSearchParams(window.location.search);
  const discordResult = discordParams.get("discord");
  const discordMessages = {
    verified: ["VERIFIED", "Discord verification completed successfully.", false],
    cancelled: ["NOT VERIFIED", "Discord authorization was cancelled.", true],
    invalid_state: ["NOT VERIFIED", "Verification session expired or could not be validated. Please try again.", true],
    oauth_failed: ["NOT VERIFIED", "Discord authorization failed. Check the OAuth2 configuration.", true],
    identity_failed: ["NOT VERIFIED", "Could not retrieve your Discord account. Please try again.", true],
    bot_permissions: ["NOT VERIFIED", "The bot lacks permission to add members or assign this role. Check its server permissions and role hierarchy.", true],
    guild_failed: ["NOT VERIFIED", "Could not add you to the Discord server. Check the bot, server and role configuration.", true],
    server_error: ["NOT VERIFIED", "A server error occurred. Please try again later.", true]
  };
  if (discordResult && discordMessages[discordResult]) {
    const [label, text, isError] = discordMessages[discordResult];
    if (discordStatus) discordStatus.textContent = label;
    if (discordMessage) {
      discordMessage.textContent = text;
      discordMessage.style.color = isError ? "#ff777d" : "#9ed9ad";
    }
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete("discord");
    window.history.replaceState({}, "", cleanUrl.pathname + cleanUrl.hash);
  }

  // Continuous layered winter snowfall. Decorative only; respects reduced-motion settings.
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const snowLayer = document.createElement("div");
    snowLayer.className = "snow-layer";
    snowLayer.setAttribute("aria-hidden", "true");
    document.body.appendChild(snowLayer);
    const flakes = ["❄", "❅", "❆", "·", "✦"];
    const total = window.innerWidth < 700 ? 34 : 64;
    for (let i = 0; i < total; i++) {
      const flake = document.createElement("span");
      flake.className = "snowflake";
      flake.textContent = flakes[Math.floor(Math.random() * flakes.length)];
      flake.style.setProperty("--left", `${Math.random() * 100}vw`);
      flake.style.setProperty("--size", `${7 + Math.random() * 15}px`);
      flake.style.setProperty("--opacity", `${.22 + Math.random() * .62}`);
      flake.style.setProperty("--duration", `${9 + Math.random() * 17}s`);
      flake.style.setProperty("--delay", `${-Math.random() * 25}s`);
      flake.style.setProperty("--sway", `${-35 + Math.random() * 70}px`);
      snowLayer.appendChild(flake);
    }
  }
})();