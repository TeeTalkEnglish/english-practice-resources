(() => {
  const countries = ['Japan', 'Brazil', 'France', 'China', 'Mexico'];
  const roleplayScenarios = [
    { countryA: 'Japan', countryB: 'France' },
    { countryA: 'Brazil', countryB: 'China' },
    { countryA: 'Mexico', countryB: 'Japan' }
  ];
  const countryFlags = {
    Japan: '🇯🇵',
    Brazil: '🇧🇷',
    France: '🇫🇷',
    China: '🇨🇳',
    Mexico: '🇲🇽'
  };
  const countryVietnamese = {
    Japan: 'Nhật Bản',
    Brazil: 'Brazil',
    France: 'Pháp',
    China: 'Trung Quốc',
    Mexico: 'Mexico'
  };
  const translations = {
    en: {
      twoPerson: 'TWO-PERSON PRACTICE',
      roleplay: 'Roleplay',
      intro: 'Choose a scenario and role, then practise the conversation.',
      chooseScenario: 'Choose a Scenario',
      chooseRole: 'Choose Your Role',
      customerA: 'Customer A',
      customerB: 'Customer B',
      customerATitle: 'Customer A – Ask and Answer',
      customerBTitle: 'Customer B – Your Country',
      differentScenario: '← Choose a different scenario',
      listen: '🔊 Listen',
      switchRoles: 'Switch roles',
      roleplayList: '← Roleplay list',
      ask: 'Step 1: Ask Customer B',
      say: 'Say:',
      listenToB: 'Step 2: Listen to Customer B',
      listenChooseB: 'Listen to Customer B, then choose the country.',
      chooseHeard: 'Choose the country you heard:',
      answerB: 'Step 3: Answer Customer B',
      andYou: 'Customer B: And you?',
      answerA: 'Step 1: Answer Customer A',
      askA: 'Customer A: Where are you from?',
      askAndYou: 'Step 2: Ask Customer A',
      listenToA: 'Step 3: Listen to Customer A',
      listenChooseA: 'Listen to Customer A, then choose the country.',
      correct: 'Correct! You chose the right country.',
      tryAgain: 'Try again. Listen again and choose the country.',
      switched: 'Roles switched!',
      audioPlaying: 'Playing English audio…',
      audioFinished: 'Audio finished.',
      audioUnavailable: 'Audio is not available in this browser. Read the English aloud instead.'
    },
    vi: {
      twoPerson: 'LUYỆN THEO CẶP',
      roleplay: 'Nhập vai',
      intro: 'Chọn tình huống và vai, sau đó luyện hội thoại.',
      chooseScenario: 'Chọn tình huống',
      chooseRole: 'Chọn vai của bạn',
      customerA: 'Khách hàng A',
      customerB: 'Khách hàng B',
      customerATitle: 'Khách hàng A – Hỏi và trả lời',
      customerBTitle: 'Khách hàng B – Quốc gia của bạn',
      differentScenario: '← Chọn tình huống khác',
      listen: '🔊 Nghe',
      switchRoles: 'Đổi vai',
      roleplayList: '← Danh sách nhập vai',
      ask: 'Bước 1: Hỏi Khách hàng B',
      say: 'Nói:',
      listenToB: 'Bước 2: Nghe Khách hàng B',
      listenChooseB: 'Nghe Khách hàng B, sau đó chọn quốc gia.',
      chooseHeard: 'Chọn quốc gia bạn đã nghe:',
      answerB: 'Bước 3: Trả lời Khách hàng B',
      andYou: 'Khách hàng B: Còn bạn thì sao?',
      answerA: 'Bước 1: Trả lời Khách hàng A',
      askA: 'Khách hàng A: Bạn đến từ đâu?',
      askAndYou: 'Bước 2: Hỏi Khách hàng A',
      listenToA: 'Bước 3: Nghe Khách hàng A',
      listenChooseA: 'Nghe Khách hàng A, sau đó chọn quốc gia.',
      correct: 'Đúng! Bạn đã chọn đúng quốc gia.',
      tryAgain: 'Thử lại. Nghe lại và chọn quốc gia.',
      switched: 'Đã đổi vai!',
      audioPlaying: 'Đang phát âm thanh tiếng Anh…',
      audioFinished: 'Đã phát xong.',
      audioUnavailable: 'Trình duyệt này không hỗ trợ âm thanh. Hãy đọc câu tiếng Anh.'
    }
  };

  let selectedScenarioIndex = null;
  let selectedRole = null;
  let selectedCountry = null;
  let language = 'en';

  const text = (key) => translations[language][key];

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const setStatus = (message, isError = false) => {
    const status = document.querySelector('[data-roleplay-status]');
    status.textContent = message;
    status.classList.toggle('is-error', isError);
  };

  const speak = (text) => {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      setStatus(translations[language].audioUnavailable, true);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.88;
    const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith('en'));
    if (voice) utterance.voice = voice;
    utterance.onend = () => setStatus(translations[language].audioFinished);
    setStatus(translations[language].audioPlaying);
    window.speechSynthesis.speak(utterance);
  };

  const renderCountryOptions = (host, otherCountry) => {
    const options = make('div', 'country-options');
    options.setAttribute('role', 'group');
    options.setAttribute('aria-label', `Choose ${otherCountry}`);
    countries.forEach((country) => {
      const option = make('button', 'country-option');
      option.type = 'button';
      option.setAttribute('aria-pressed', String(selectedCountry === country));
      if (selectedCountry === country) option.classList.add('is-selected');
      option.append(
        make('span', 'country-option-flag', countryFlags[country]),
        make('span', '', language === 'vi' ? countryVietnamese[country] : country)
      );
      option.addEventListener('click', () => {
        selectedCountry = country;
        setStatus(
          country === otherCountry
            ? text('correct')
            : text('tryAgain'),
          country !== otherCountry
        );
        render();
      });
      options.append(option);
    });
    host.append(options);
  };

  const render = () => {
    const scenarioSelection = document.querySelector('[data-scenario-selection]');
    const roleSelection = document.querySelector('[data-role-selection]');
    const customerAScreen = document.querySelector('[data-customer-a-screen]');
    const customerBScreen = document.querySelector('[data-customer-b-screen]');
    const actions = document.querySelector('[data-speaking-actions]');
    const replayActions = document.querySelector('[data-role-replay-actions]');

    if (selectedScenarioIndex === null) {
      scenarioSelection.hidden = false;
      roleSelection.hidden = true;
      customerAScreen.hidden = true;
      customerBScreen.hidden = true;
      actions.hidden = true;
      replayActions.hidden = true;
      setStatus('');
      return;
    }

    scenarioSelection.hidden = true;

    if (!selectedRole) {
      roleSelection.hidden = false;
      customerAScreen.hidden = true;
      customerBScreen.hidden = true;
      actions.hidden = true;
      replayActions.hidden = true;
      setStatus('');
      return;
    }

    roleSelection.hidden = true;
    const scenario = roleplayScenarios[selectedScenarioIndex];
    const isCustomerA = selectedRole === 'A';
    const assignedCountry = isCustomerA ? scenario.countryA : scenario.countryB;
    const otherCountry = isCustomerA ? scenario.countryB : scenario.countryA;
    const customerAContent = document.querySelector('[data-customer-a-content]');
    const customerBContent = document.querySelector('[data-customer-b-content]');
    customerAContent.replaceChildren();
    customerBContent.replaceChildren();
    customerAScreen.hidden = !isCustomerA;
    customerBScreen.hidden = isCustomerA;
    actions.hidden = false;
    replayActions.hidden = false;

    const countryHost = isCustomerA
      ? document.querySelector('[data-customer-a-country]')
      : document.querySelector('[data-assigned-country]');
    countryHost.replaceChildren(
      make('span', 'assigned-country-flag', countryFlags[assignedCountry]),
      make('strong', '', language === 'vi' ? countryVietnamese[assignedCountry] : assignedCountry)
    );

    let phrase = `I am from ${otherCountry}.`;

    if (isCustomerA) {
      customerAContent.append(make('p', 'speaking-instruction', text('ask')));
      customerAContent.append(make('p', 'speaking-question-label', text('say')));
      customerAContent.append(make('p', 'roleplay-line', language === 'vi'
        ? 'Bạn đến từ đâu?'
        : 'Where are you from?'));
      customerAContent.append(make('p', 'speaking-instruction', text('listenToB')));
      customerAContent.append(make('p', 'speaking-question-label', text('listenChooseB')));
      customerAContent.append(make('p', 'speaking-question-label', text('chooseHeard')));
      renderCountryOptions(customerAContent, otherCountry);
      customerAContent.append(make('p', 'speaking-instruction', text('answerB')));
      customerAContent.append(make('p', 'speaking-question-label', text('andYou')));
      customerAContent.append(make('p', 'speaking-question-label', text('say')));
      customerAContent.append(make('p', 'roleplay-line', language === 'vi'
        ? `Tôi đến từ ${countryVietnamese[assignedCountry]}`
        : `I am from ${assignedCountry}.`));
    } else {
      customerBContent.append(make('p', 'speaking-instruction', text('answerA')));
      customerBContent.append(make('p', 'speaking-question-label', text('askA')));
      customerBContent.append(make('p', 'speaking-question-label', text('say')));
      customerBContent.append(make('p', 'roleplay-line', language === 'vi'
        ? `Tôi đến từ ${countryVietnamese[assignedCountry]}`
        : `I am from ${assignedCountry}.`));
      customerBContent.append(make('p', 'speaking-instruction', text('askAndYou')));
      customerBContent.append(make('p', 'speaking-question-label', text('say')));
      customerBContent.append(make('p', 'roleplay-line', language === 'vi' ? 'Còn bạn thì sao?' : 'And you?'));
      customerBContent.append(make('p', 'speaking-instruction', text('listenToA')));
      customerBContent.append(make('p', 'speaking-question-label', text('listenChooseA')));
      customerBContent.append(make('p', 'speaking-question-label', text('chooseHeard')));
      renderCountryOptions(customerBContent, otherCountry);
    }

    document.querySelector('[data-speaking-listen]').dataset.phrase = phrase;
  };

  document.querySelectorAll('[data-scenario-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedScenarioIndex = Number(button.dataset.scenarioChoice);
      selectedRole = null;
      selectedCountry = null;
      render();
    });
  });

  document.querySelector('[data-role-back-to-scenarios]').addEventListener('click', () => {
    selectedScenarioIndex = null;
    selectedRole = null;
    render();
  });

  document.querySelectorAll('[data-role-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedRole = button.dataset.roleChoice;
      selectedCountry = null;
      render();
    });
  });

  const applyLanguage = () => {
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const value = translations[language][element.dataset.i18n];
      if (value !== undefined) element.textContent = value;
    });
    document.querySelectorAll('[data-scenario-choice] span').forEach((element, index) => {
      element.textContent = language === 'vi'
        ? `TÌNH HUỐNG ${index + 1}`
        : `SCENARIO ${index + 1}`;
    });
  };

  document.querySelectorAll('[data-language]').forEach((button) => {
    button.addEventListener('click', () => {
      language = button.dataset.language;
      document.querySelectorAll('[data-language]').forEach((option) => {
        const selected = option === button;
        option.classList.toggle('is-selected', selected);
        option.setAttribute('aria-pressed', String(selected));
      });
      applyLanguage();
      render();
    });
  });

  document.querySelector('[data-speaking-listen]').addEventListener('click', (event) => {
    speak(event.currentTarget.dataset.phrase);
  });

  document.querySelector('[data-role-replay]').addEventListener('click', () => {
    selectedRole = selectedRole === 'A' ? 'B' : 'A';
    selectedCountry = null;
    render();
    setStatus(`${text('switched')} ${text(selectedRole === 'A' ? 'customerA' : 'customerB')}.`);
  });

  applyLanguage();
  render();
})();
