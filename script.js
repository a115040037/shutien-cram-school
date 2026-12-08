/**
 * 臺北市私立書田文理短期補習班 — 全站共用原生腳本 (script.js)
 * 功能：手機版漢堡選單開合、跨頁導覽 active 同步、一鍵複製回饋
 */
(function () {
  "use strict";

  /**
   * 1. 手機版頂部導覽列漢堡選單開合控制
   */
  function initMobileNav() {
    const toggleBtn = document.querySelector(".nav-toggle");
    const navMenu = document.querySelector("#primary-nav");

    if (!toggleBtn || !navMenu) return;

    function setMenuState(isOpen) {
      navMenu.classList.toggle("is-open", isOpen);
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
    }

    toggleBtn.addEventListener("click", function () {
      const nextOpen = !navMenu.classList.contains("is-open");
      setMenuState(nextOpen);
    });

    // 點擊導覽連結後自動收合選單
    navMenu.querySelectorAll(".nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuState(false);
      });
    });

    // 點擊導覽列外部自動收合選單
    document.addEventListener("click", function (event) {
      if (!navMenu.classList.contains("is-open")) return;
      const clickedInsideNav = navMenu.contains(event.target);
      const clickedToggle = toggleBtn.contains(event.target);
      if (!clickedInsideNav && !clickedToggle) {
        setMenuState(false);
      }
    });

    // 按下 Escape 鍵收合選單並還原焦點
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        setMenuState(false);
        toggleBtn.focus();
      }
    });

    // 視窗放大至桌機寬度時重設手機選單狀態
    window.addEventListener("resize", function () {
      if (window.innerWidth > 768 && navMenu.classList.contains("is-open")) {
        setMenuState(false);
      }
    });
  }

  /**
   * 2. 跨頁導覽列 .active 高亮狀態同步
   */
  function initActiveNavLink() {
    const navLinks = document.querySelectorAll(".site-nav .nav-link");
    if (!navLinks.length) return;

    const rawPath = window.location.pathname;
    const segments = rawPath.split("/").filter(Boolean);
    const currentFile = segments.length ? segments[segments.length - 1] : "index.html";
    const normalizedCurrent = currentFile.endsWith(".html") ? currentFile : "index.html";

    navLinks.forEach(function (link) {
      const href = link.getAttribute("href") || "";
      const isMatch = href === normalizedCurrent;
      link.classList.toggle("active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /**
   * 3. 一鍵複製電話 / LINE ID / 地址與回饋狀態
   */
  function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }

    // 相容本機 file:// 開啟時的備援複製方式
    return new Promise(function (resolve, reject) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();

      try {
        const succeeded = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (succeeded) {
          resolve();
        } else {
          reject(new Error("execCommand copy failed"));
        }
      } catch (err) {
        document.body.removeChild(textarea);
        reject(err);
      }
    });
  }

  function initCopyButtons() {
    const copyButtons = document.querySelectorAll("[data-copy]");
    if (!copyButtons.length) return;

    copyButtons.forEach(function (button) {
      const originalLabel = button.textContent.trim();
      let resetTimer = null;

      button.addEventListener("click", function () {
        const value = button.getAttribute("data-copy");
        if (!value) return;

        copyTextToClipboard(value)
          .then(function () {
            button.textContent = "已複製！";
            button.classList.add("is-copied");
            if (resetTimer) window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(function () {
              button.textContent = originalLabel;
              button.classList.remove("is-copied");
            }, 2000);
          })
          .catch(function () {
            button.textContent = "請手動選取複製";
            if (resetTimer) window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(function () {
              button.textContent = originalLabel;
            }, 2200);
          });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMobileNav();
    initActiveNavLink();
    initCopyButtons();
  });
})();
