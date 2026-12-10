(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const config = window.JOURNAL_CONFIG || {};
  const toast = (message) => {
    const el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    window.setTimeout(() => el.classList.remove("show"), 3200);
  };
  const setMessage = (id, message, kind = "") => {
    const el = $(id);
    el.textContent = message || "";
    el.className = `message ${kind === "error" ? "error-message" : kind === "success" ? "success-message" : ""}`;
  };
  const safeDate = (value) => {
    if (!value) return "Date unavailable";
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? "Date unavailable" : d.toLocaleString();
  };
  const node = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  };

  if (!window.supabase?.createClient || !config.supabaseUrl || !config.supabasePublishableKey) {
    $("connection-status").textContent = "Configuration error";
    setMessage("login-error", "Supabase configuration is missing. Check config.js.", "error");
    return;
  }

  const client = window.supabase.createClient(config.supabaseUrl, config.supabasePublishableKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });

  let busy = false;
  const setBusy = (button, value, label) => {
    button.disabled = value;
    if (value) button.dataset.originalLabel = button.textContent;
    button.textContent = value ? label : (button.dataset.originalLabel || label);
  };

  async function adminRequest(action, payload = {}) {
    // Always attach the signed-in user's access token explicitly. The publishable
    // key identifies the project; it is NOT a user session/JWT.
    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    const accessToken = sessionData?.session?.access_token;
    if (sessionError || !accessToken) {
      throw new Error("Your login session is missing. Sign in again, then retry.");
    }

    const { data, error } = await client.functions.invoke("journal-admin", {
      body: { action, ...payload },
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    if (error) {
      let detail = error.message || "Request failed";
      try {
        const context = error.context;
        if (context && typeof context.json === "function") {
          const body = await context.json();
          if (body?.error) detail = body.error;
        }
      } catch (_) {}
      throw new Error(detail);
    }
    if (data?.error) throw new Error(data.error);
    return data;
  }

  function showLogin() {
    $("login-view").classList.remove("hidden");
    $("dashboard-view").classList.add("hidden");
    $("logout-button").classList.add("hidden");
    $("connection-status").innerHTML = '<span class="status-dot"></span> Signed out';
  }
  function showDashboard() {
    $("login-view").classList.add("hidden");
    $("dashboard-view").classList.remove("hidden");
    $("logout-button").classList.remove("hidden");
    $("connection-status").innerHTML = '<span class="status-dot"></span> Secure session';
  }

  function renderMembers(members) {
    const list = $("members-list");
    list.replaceChildren();
    $("member-total-label").textContent = `${members.length} member${members.length === 1 ? "" : "s"}`;
    if (!members.length) {
      list.append(node("p", "empty-state", "No members have been added yet."));
      return;
    }
    for (const member of members) {
      const row = node("div", "member-row");
      const info = node("div");
      info.append(node("div", "member-name", member.display_name || "Journal member"));
      info.append(node("div", "member-email", member.email || "Email not available"));
      const remove = node("button", "remove-button", "Revoke access");
      remove.type = "button";
      remove.addEventListener("click", async () => {
        const label = member.display_name || member.email || "this member";
        if (!window.confirm(`Revoke ${label}'s access to the shared journal? Their Supabase account will not be deleted.`)) return;
        remove.disabled = true;
        try {
          const result = await adminRequest("remove_member", { user_id: member.user_id });
          toast(result.message || "Journal access revoked.");
          await loadDashboard();
        } catch (error) {
          toast(error.message || "Could not revoke access.");
          remove.disabled = false;
        }
      });
      info.append(node("div", "meta", `Added ${safeDate(member.created_at)}`));
      row.append(info, remove);
      list.append(row);
    }
  }

  function renderEntries(entries) {
    const list = $("entries-list");
    list.replaceChildren();
    if (!entries.length) {
      list.append(node("p", "empty-state", "No journal entries yet."));
      return;
    }
    for (const entry of entries) {
      const card = node("article", "entry-card");
      const top = node("div", "entry-top");
      const title = node("h3", "", entry.title || "Untitled memory");
      const mood = node("span", "mood", entry.mood || "No mood");
      top.append(title, mood);
      card.append(top);
      card.append(node("div", "meta", `${entry.author_name || "A journal member"} · ${safeDate(entry.created_at)}`));
      card.append(node("p", "entry-body", entry.message || ""));
      list.append(card);
    }
  }

  function renderActivity(events) {
    const list = $("activity-list");
    list.replaceChildren();
    if (!events.length) {
      list.append(node("p", "empty-state", "No recorded activity yet."));
      return;
    }
    for (const event of events) {
      const row = node("div", "activity-row");
      const info = node("div");
      const eventName = String(event.event_type || "journal event").replaceAll("_", " ");
      info.append(node("div", "activity-title", eventName));
      const details = event.details && typeof event.details === "object"
        ? Object.entries(event.details).map(([k, v]) => `${k}: ${String(v)}`).join(" · ")
        : "";
      info.append(node("div", "activity-detail", `${event.target_type || "record"}${details ? " · " + details : ""}`));
      row.append(info, node("time", "activity-date", safeDate(event.created_at)));
      list.append(row);
    }
  }

  async function loadDashboard() {
    $("refresh-button").disabled = true;
    $("dashboard-error").textContent = "";
    try {
      const data = await adminRequest("dashboard");
      const members = Array.isArray(data.members) ? data.members : [];
      const entries = Array.isArray(data.entries) ? data.entries : [];
      const activity = Array.isArray(data.activity) ? data.activity : [];
      $("member-count").textContent = data.counts?.members ?? members.length;
      $("entry-count").textContent = data.counts?.entries ?? entries.length;
      $("event-count").textContent = data.counts?.events ?? activity.length;
      renderMembers(members);
      renderEntries(entries);
      renderActivity(activity);
    } catch (error) {
      $("dashboard-error").textContent = error.message || "Could not load the dashboard.";
      if (/administrator|403/i.test(error.message || "")) {
        await client.auth.signOut();
        showLogin();
        setMessage("login-error", "This account does not have administrator access.", "error");
      }
    } finally {
      $("refresh-button").disabled = false;
    }
  }

  $("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy) return;
    busy = true;
    const button = $("login-button");
    setBusy(button, true, "Signing in…");
    setMessage("login-error", "");
    try {
      const email = $("email").value.trim();
      const password = $("password").value;
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      // The backend function independently checks the administrator table.
      await adminRequest("dashboard");
      showDashboard();
      await loadDashboard();
    } catch (error) {
      await client.auth.signOut();
      showLogin();
      setMessage("login-error", error.message || "Sign in failed.", "error");
    } finally {
      busy = false;
      setBusy(button, false, "Enter private journal ↗");
    }
  });

  $("forgot-password-button").addEventListener("click", async () => {
    if (busy) return;
    const email = $("email").value.trim();
    if (!email) {
      setMessage("login-error", "Enter your account email first, then choose Forgot password.", "error");
      $("email").focus();
      return;
    }

    busy = true;
    const button = $("forgot-password-button");
    setBusy(button, true, "Sending recovery email…");
    setMessage("login-error", "");
    try {
      const redirectTo = new URL("./reset-password.html", window.location.href).toString();
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) throw error;
      setMessage("login-error", "If this account exists, Supabase will send a password-recovery email. Check your inbox and spam folder.", "success");
    } catch (error) {
      setMessage("login-error", error.message || "Could not send the recovery email. Check your connection and try again.", "error");
    } finally {
      busy = false;
      setBusy(button, false, "Forgot password?");
    }
  });

  $("invite-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = $("invite-button");
    const email = $("invite-email").value.trim();
    const display_name = $("invite-name").value.trim();
    if (!email || !display_name) return;
    setBusy(button, true, "Adding member…");
    setMessage("invite-message", "");
    try {
      const result = await adminRequest("add_member", { email, display_name });
      setMessage("invite-message", result.message || "Member added.", "success");
      $("invite-form").reset();
      await loadDashboard();
    } catch (error) {
      setMessage("invite-message", error.message || "Could not add member.", "error");
    } finally {
      setBusy(button, false, "Add / invite member");
    }
  });

  $("refresh-button").addEventListener("click", loadDashboard);
  $("logout-button").addEventListener("click", async () => {
    await client.auth.signOut();
    showLogin();
    setMessage("login-error", "You have signed out.", "success");
  });

  client.auth.onAuthStateChange((_event, session) => {
    if (!session) showLogin();
  });

  (async () => {
    $("connection-status").innerHTML = '<span class="status-dot"></span> Checking session';
    const { data: { session } } = await client.auth.getSession();
    if (!session) return showLogin();
    try {
      await adminRequest("dashboard");
      showDashboard();
      await loadDashboard();
    } catch (_) {
      await client.auth.signOut();
      showLogin();
      setMessage("login-error", "Please sign in with the administrator account.", "error");
    }
  })();
})();
