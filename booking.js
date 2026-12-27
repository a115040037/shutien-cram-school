/**
 * 臺北市私立書田文理短期補習班 — 線上預約表單專用腳本 (booking.js)
 * 負責：前端欄位驗證、方便聯繫時間整合、防連點與防重複鎖、串接 Google Apps Script Web App
 */
(function () {
  "use strict";

  // 部署 Google Apps Script 網頁應用程式後，請將取得的 /exec 網址貼入下方引號內
  const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxnxLELzQYpT-lfgs2-CfQzp_sqsBVq5E0vXc6sasElkTHPECi25leRzYCF2jPaCb2h/exec";

  const ALLOWED_REQUEST_TYPES = ["課程諮詢", "體驗課程申請"];
  const ALLOWED_GRADES = [
    "國小1年級",
    "國小2年級",
    "國小3年級",
    "國小4年級",
    "國小5年級",
    "國小6年級",
    "國中一年級",
    "國中二年級",
    "國中三年級",
    "高中一年級",
    "高中二年級",
    "高中三年級"
  ];
  const ALLOWED_REFERRALS = ["網路搜尋", "路過教室", "DM", "朋友介紹", "Line", "其他"];

  const SUBMIT_COOLDOWN_MS = 60000;
  let lastSubmitFingerprint = "";
  let lastSubmitAt = 0;

  function setFieldError(fieldId, errorId, message) {
    const input = fieldId ? document.getElementById(fieldId) : null;
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
      errorEl.textContent = message;
    }
    if (input) {
      input.classList.toggle("is-invalid", Boolean(message));
      if (message) {
        input.setAttribute("aria-invalid", "true");
      } else {
        input.removeAttribute("aria-invalid");
      }
    }
  }

  function clearAllErrors() {
    setFieldError("requestType", "requestTypeError", "");
    setFieldError("parentName", "parentNameError", "");
    setFieldError("studentName", "studentNameError", "");
    setFieldError("studentGrade", "studentGradeError", "");
    setFieldError("subjectNeed", "subjectNeedError", "");
    setFieldError("phone", "phoneError", "");
    setFieldError("email", "emailError", "");
    setFieldError("contactTimeOther", "contactTimeError", "");
    setFieldError("", "referralSourceError", "");
    setFieldError("notes", "notesError", "");
  }

  function showFormStatus(type, message) {
    const statusBox = document.getElementById("formStatus");
    if (!statusBox) return;
    statusBox.hidden = false;
    statusBox.className = "form-status is-" + type;
    statusBox.textContent = message;
  }

  function hideFormStatus() {
    const statusBox = document.getElementById("formStatus");
    if (!statusBox) return;
    statusBox.hidden = true;
    statusBox.className = "form-status";
    statusBox.textContent = "";
  }

  function isValidTaiwanPhone(rawPhone) {
    const trimmed = rawPhone.trim();
    if (!/^[0-9+\-\s()]+$/.test(trimmed)) return false;
    const digitsOnly = trimmed.replace(/\D/g, "");
    return digitsOnly.length >= 8 && digitsOnly.length <= 15;
  }

  function isValidEmail(rawEmail) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rawEmail.trim());
  }

  function collectContactTime() {
    const checkedBoxes = Array.from(
      document.querySelectorAll('input[name="contactTime"]:checked')
    );
    const otherTextEl = document.getElementById("contactTimeOther");
    const otherText = otherTextEl ? otherTextEl.value.trim() : "";

    const parts = [];
    checkedBoxes.forEach(function (box) {
      if (box.value === "其他") {
        if (otherText) {
          parts.push("其他：" + otherText);
        } else {
          parts.push("其他");
        }
      } else {
        parts.push(box.value);
      }
    });

    if (!checkedBoxes.some(function (box) { return box.value === "其他"; }) && otherText) {
      parts.push("其他：" + otherText);
    }

    return parts.join("、");
  }

  function validateForm() {
    clearAllErrors();
    let firstInvalidTarget = null;
    let isValid = true;

    function fail(fieldId, errorId, message, focusTarget) {
      setFieldError(fieldId, errorId, message);
      isValid = false;
      if (!firstInvalidTarget && focusTarget) {
        firstInvalidTarget = focusTarget;
      }
    }

    const requestTypeEl = document.getElementById("requestType");
    const parentNameEl = document.getElementById("parentName");
    const studentNameEl = document.getElementById("studentName");
    const studentGradeEl = document.getElementById("studentGrade");
    const subjectNeedEl = document.getElementById("subjectNeed");
    const phoneEl = document.getElementById("phone");
    const emailEl = document.getElementById("email");
    const otherCheckEl = document.getElementById("contactTimeOtherCheck");
    const otherTextEl = document.getElementById("contactTimeOther");
    const referralChecked = document.querySelector('input[name="referralSource"]:checked');
    const notesEl = document.getElementById("notes");

    const requestType = requestTypeEl ? requestTypeEl.value.trim() : "";
    const parentName = parentNameEl ? parentNameEl.value.trim() : "";
    const studentName = studentNameEl ? studentNameEl.value.trim() : "";
    const studentGrade = studentGradeEl ? studentGradeEl.value.trim() : "";
    const subjectNeed = subjectNeedEl ? subjectNeedEl.value.trim() : "";
    const phone = phoneEl ? phoneEl.value.trim() : "";
    const email = emailEl ? emailEl.value.trim() : "";
    const otherText = otherTextEl ? otherTextEl.value.trim() : "";
    const referralSource = referralChecked ? referralChecked.value.trim() : "";
    const notes = notesEl ? notesEl.value.trim() : "";

    if (!ALLOWED_REQUEST_TYPES.includes(requestType)) {
      fail("requestType", "requestTypeError", "請選擇需求項目。", requestTypeEl);
    }

    if (!parentName) {
      fail("parentName", "parentNameError", "請填寫您的姓名。", parentNameEl);
    } else if (parentName.length > 50) {
      fail("parentName", "parentNameError", "姓名長度請勿超過 50 字。", parentNameEl);
    }

    if (!studentName) {
      fail("studentName", "studentNameError", "請填寫學生姓名。", studentNameEl);
    } else if (studentName.length > 50) {
      fail("studentName", "studentNameError", "學生姓名長度請勿超過 50 字。", studentNameEl);
    }

    if (!ALLOWED_GRADES.includes(studentGrade)) {
      fail("studentGrade", "studentGradeError", "請選擇學生年級。", studentGradeEl);
    }

    if (!subjectNeed) {
      fail("subjectNeed", "subjectNeedError", "請填寫科目需求。", subjectNeedEl);
    } else if (subjectNeed.length > 100) {
      fail("subjectNeed", "subjectNeedError", "科目需求請勿超過 100 字。", subjectNeedEl);
    }

    if (!phone) {
      fail("phone", "phoneError", "請填寫電話號碼。", phoneEl);
    } else if (!isValidTaiwanPhone(phone)) {
      fail("phone", "phoneError", "請輸入有效的電話號碼（至少 8 碼數字）。", phoneEl);
    }

    if (!email) {
      fail("email", "emailError", "請填寫 E-mail。", emailEl);
    } else if (!isValidEmail(email) || email.length > 120) {
      fail("email", "emailError", "請輸入正確格式的 E-mail。", emailEl);
    }

    if (otherCheckEl && otherCheckEl.checked && !otherText) {
      fail("contactTimeOther", "contactTimeError", "您已勾選「其他」，請填寫方便聯繫時間。", otherTextEl);
    } else if (otherText.length > 100) {
      fail("contactTimeOther", "contactTimeError", "其他方便聯繫時間請勿超過 100 字。", otherTextEl);
    }

    if (!ALLOWED_REFERRALS.includes(referralSource)) {
      const firstRadio = document.querySelector('input[name="referralSource"]');
      fail("", "referralSourceError", "請選擇如何得知書田文理。", firstRadio);
    }

    if (notes.length > 1000) {
      fail("notes", "notesError", "問題或建議請勿超過 1000 字。", notesEl);
    }

    if (!isValid && firstInvalidTarget && typeof firstInvalidTarget.focus === "function") {
      firstInvalidTarget.focus();
    }

    return {
      isValid: isValid,
      payload: {
        requestType: requestType,
        parentName: parentName,
        studentName: studentName,
        studentGrade: studentGrade,
        subjectNeed: subjectNeed,
        phone: phone,
        email: email,
        contactTime: collectContactTime(),
        referralSource: referralSource,
        notes: notes,
        website: (document.getElementById("website") || {}).value || ""
      }
    };
  }

  function initOtherTimeSync() {
    const otherCheckEl = document.getElementById("contactTimeOtherCheck");
    const otherTextEl = document.getElementById("contactTimeOther");
    if (!otherCheckEl || !otherTextEl) return;

    otherTextEl.addEventListener("input", function () {
      if (otherTextEl.value.trim() !== "") {
        otherCheckEl.checked = true;
      }
      setFieldError("contactTimeOther", "contactTimeError", "");
    });

    otherCheckEl.addEventListener("change", function () {
      if (otherCheckEl.checked) {
        otherTextEl.focus();
      } else {
        setFieldError("contactTimeOther", "contactTimeError", "");
      }
    });
  }

  function initBookingForm() {
    const form = document.getElementById("bookingForm");
    const submitBtn = document.getElementById("submitBtn");
    if (!form || !submitBtn) return;

    const defaultBtnText = submitBtn.textContent.trim();
    initOtherTimeSync();

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      hideFormStatus();

      const result = validateForm();
      if (!result.isValid) {
        showFormStatus("error", "請檢查並補齊上方標示的必填或格式錯誤欄位。");
        return;
      }

      const payload = result.payload;

      // 前端蜜罐檢查
      if (payload.website.trim() !== "") {
        showFormStatus("error", "表單送出驗證未通過，請重新整理頁面後再試，或直接來電 (02)-2509-0612。");
        return;
      }

      // 60 秒內防止重複提交相同資料
      const fingerprint = payload.phone.replace(/\D/g, "") + "|" + payload.requestType;
      const now = Date.now();
      if (fingerprint === lastSubmitFingerprint && now - lastSubmitAt < SUBMIT_COOLDOWN_MS) {
        showFormStatus("error", "您剛剛已送出相同資料，請勿重複提交；如需補充說明，請直接來電 (02)-2509-0612。");
        return;
      }

      // 尚未設定 Apps Script 正式部署網址時的友善保護
      if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.indexOf("https://script.google.com/") !== 0) {
        showFormStatus(
          "error",
          "線上預約系統後端尚未完成連線設定，請先直接撥打 (02)-2509-0612 或加入官方 LINE @027lbyhr，由教室人員為您安排。"
        );
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "資料傳送中，請稍候…";

      try {
        const response = await fetch(APPS_SCRIPT_URL, {
          method: "POST",
          headers: {
            "Content-Type": "text/plain;charset=utf-8"
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error("HTTP_" + response.status);
        }

        const data = await response.json();
        if (!data || data.ok !== true) {
          throw new Error((data && data.message) || "SUBMIT_REJECTED");
        }

        lastSubmitFingerprint = fingerprint;
        lastSubmitAt = Date.now();
        form.reset();
        clearAllErrors();
        showFormStatus(
          "success",
          "已收到您的線上預約申請！感謝您的填寫，教室行政人員將於營業時段主動與您聯繫確認。"
        );
      } catch (err) {
        const customMessage =
          err && err.message && err.message.indexOf("HTTP_") !== 0 && err.message !== "SUBMIT_REJECTED"
            ? err.message
            : "資料傳送失敗或網路連線不穩，目前尚未完成預約登記。請稍後再試，或直接來電 (02)-2509-0612／官方 LINE @027lbyhr 聯繫我們。";
        showFormStatus("error", customMessage);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultBtnText;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initBookingForm();
  });
})();
