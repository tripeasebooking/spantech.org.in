// Wires up the contact form (the original site's form script was not part of the saved pages).
(function () {
  var form = document.querySelector('form[name="Contact form"]');
  if (!form) return;

  var fields = form.querySelectorAll('input, textarea');
  var keys = ['name', 'email', 'phone', 'message'];
  var button = form.querySelector('button[type="submit"]');
  var original = button ? button.textContent : '';

  var note = document.createElement('p');
  note.setAttribute('role', 'status');
  note.style.cssText = 'margin:12px 0 0;font-size:14px';
  form.appendChild(note);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var payload = {};
    keys.forEach(function (k, i) { payload[k] = fields[i] ? fields[i].value : ''; });
    note.style.color = '#56585e';
    note.textContent = 'Sending...';
    if (button) { button.disabled = true; button.textContent = 'Sending...'; }

    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); })
      .then(function (res) {
        if (res.body.ok) {
          note.style.color = '#1a7f37';
          note.textContent = res.body.message;
          form.reset();
        } else {
          note.style.color = '#b42318';
          var errs = res.body.errors ? Object.values(res.body.errors).join(' ') : res.body.error;
          note.textContent = errs || 'Something went wrong.';
        }
      })
      .catch(function () {
        note.style.color = '#b42318';
        note.textContent = 'Network error. Please try again.';
      })
      .finally(function () {
        if (button) { button.disabled = false; button.textContent = original; }
      });
  });
})();
