/* Formulário de contato: valida os campos e envia pelo Web3Forms.
   A chave fica no campo access_key de index.html. */
(function () {
  var form = document.querySelector('[data-contato]');
  if (!form) return;

  var TIMEOUT_MS = 20000;
  var EMAIL = 'contato@consusoft.com.br';
  var status = form.querySelector('[data-status]');
  var button = form.querySelector('button[type="submit"]');
  var idleLabel = button.textContent;
  var touched = new Set();

  form.noValidate = true;

  var messages = {
    nome: function (input) {
      return input.value.trim() ? '' : 'Falta o nome. Escreva como prefere ser chamado.';
    },
    email: function (input) {
      if (!input.value.trim()) return 'Falta o e-mail. É para ele que a resposta vai.';
      return input.validity.valid ? '' : 'Este e-mail está incompleto. Use o formato nome@empresa.com.br.';
    },
    mensagem: function (input) {
      return input.value.trim() ? '' : 'Falta a mensagem. Uma ou duas frases já bastam.';
    }
  };

  function check(input) {
    var text = messages[input.name](input);
    document.getElementById(input.id + '-erro').textContent = text;
    if (text) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return !text;
  }

  var fields = Object.keys(messages).map(function (name) { return form.elements[name]; });

  fields.forEach(function (input) {
    input.addEventListener('blur', function () {
      if (!input.value && !touched.has(input)) return;
      touched.add(input);
      check(input);
    });
    input.addEventListener('input', function () {
      if (touched.has(input)) check(input);
    });
  });

  function report(state, text) {
    status.dataset.state = state;
    status.textContent = text;
  }

  function send() {
    if (!form.elements.access_key.value) return Promise.reject(new Error('Falta a chave do Web3Forms'));
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, TIMEOUT_MS);
    return fetch(form.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form),
      signal: controller.signal
    }).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok || !data.success) throw new Error('Web3Forms respondeu ' + response.status);
      });
    }).finally(function () { clearTimeout(timer); });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (button.disabled) return;
    status.textContent = '';
    delete status.dataset.state;
    fields.forEach(function (input) { touched.add(input); });
    var invalid = fields.filter(function (input) { return !check(input); });
    if (invalid.length) { invalid[0].focus(); return; }

    button.disabled = true;
    button.textContent = 'Enviando…';
    send().then(function () {
      form.reset();
      touched.clear();
      report('success', 'Mensagem enviada. A resposta vai para o e-mail que você informou.');
      document.dispatchEvent(new CustomEvent('contato:enviado'));
    }).catch(function (error) {
      console.error(error);
      report('error', 'A mensagem não foi enviada, mas o texto continua aqui. Tente de novo ou escreva para ' + EMAIL + '.');
    }).finally(function () {
      button.disabled = false;
      button.textContent = idleLabel;
    });
  });
})();
