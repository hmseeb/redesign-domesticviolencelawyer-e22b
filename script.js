/* ==========================================================================
   Miss Demeanor — Law Offices of Victoria Clemans
   Progressive enhancement only: the form works without JavaScript.
   ========================================================================== */
(function () {
  'use strict';

  var FORM_ENDPOINT = 'https://vision.leadrai.com/api/forms/82c142735181b0358244c0d5a80964a4';

  /* ---------------------------------------------- Footer year */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------------------------------------------- Hidden _page field */
  var pageField = document.getElementById('form-page');
  if (pageField) pageField.value = window.location.href;

  var form = document.getElementById('consult-form');
  var success = document.getElementById('form-success');

  /* ---------------------------------------------- Show confirmation after
     a plain (no-JS) HTML submission that returned with ?submitted=1 */
  function showSuccess(scroll) {
    if (!success) return;
    success.hidden = false;
    if (form) form.hidden = true;
    if (scroll) {
      success.setAttribute('tabindex', '-1');
      success.focus({ preventScroll: true });
      success.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  try {
    var params = new URLSearchParams(window.location.search);
    if (params.get('submitted') === '1') showSuccess(true);
  } catch (e) { /* no-op */ }

  if (!form) return;

  /* ---------------------------------------------- Inline validation */
  function errorNode(field) {
    var node = field.parentNode.querySelector('.field-error');
    if (!node) {
      node = document.createElement('span');
      node.className = 'field-error';
      node.setAttribute('role', 'alert');
      field.parentNode.appendChild(node);
    }
    return node;
  }

  function clearError(field) {
    field.removeAttribute('aria-invalid');
    var node = field.parentNode.querySelector('.field-error');
    if (node) node.remove();
  }

  function setError(field, message) {
    field.setAttribute('aria-invalid', 'true');
    errorNode(field).textContent = message;
  }

  function validate() {
    var problems = [];
    var checks = [
      { el: form.elements['name'], msg: 'Please enter your name.' },
      { el: form.elements['phone'], msg: 'Please enter a phone number we can reach you on.' },
      { el: form.elements['email'], msg: 'Please enter a valid email address.' },
      { el: form.elements['What happened'], msg: 'Please tell us briefly what happened.' }
    ];

    checks.forEach(function (check) {
      var el = check.el;
      if (!el) return;
      var value = String(el.value || '').trim();
      var bad = value === '';

      if (!bad && el.type === 'email') {
        bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      }
      if (!bad && el.type === 'tel') {
        bad = (value.replace(/[^0-9]/g, '').length < 7);
        if (bad) check.msg = 'Please enter a phone number with at least 7 digits.';
      }

      if (bad) {
        setError(el, check.msg);
        problems.push(el);
      } else {
        clearError(el);
      }
    });

    return problems;
  }

  Array.prototype.forEach.call(form.querySelectorAll('input, select, textarea'), function (el) {
    el.addEventListener('input', function () {
      if (el.getAttribute('aria-invalid') === 'true') clearError(el);
    });
  });

  /* ---------------------------------------------- Submit via fetch
     Falls back to a normal browser POST if fetch is unavailable. */
  form.addEventListener('submit', function (event) {
    var problems = validate();
    if (problems.length) {
      event.preventDefault();
      problems[0].focus();
      return;
    }

    if (typeof window.fetch !== 'function') return; // native POST proceeds

    event.preventDefault();

    var button = form.querySelector('button[type="submit"]');
    var original = button ? button.textContent : '';
    if (button) {
      button.disabled = true;
      button.textContent = 'Sending…';
    }

    if (pageField) pageField.value = window.location.href;

    var payload = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.type === 'submit') return;
      payload[el.name] = el.value;
    });
    payload._page = window.location.href;

    fetch(FORM_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        if (!response.ok) throw new Error('Request failed: ' + response.status);
        return response.json().catch(function () { return { ok: true }; });
      })
      .then(function () {
        showSuccess(true);
      })
      .catch(function () {
        if (button) {
          button.disabled = false;
          button.textContent = original;
        }
        var notice = form.querySelector('.form-note');
        if (notice) {
          notice.textContent = 'Sorry — that did not send. Please call (310) 488-6357 or try again.';
          notice.style.color = '#7d1525';
          notice.style.fontWeight = '600';
        }
      });
  });
})();
