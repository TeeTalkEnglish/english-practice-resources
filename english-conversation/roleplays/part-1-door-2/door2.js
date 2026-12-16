(() => {
  const {
    scenarios,
    intermediateScenarios = [],
    menuItems,
    vocabulary,
    intermediateVocabulary = []
  } = window.CoffeeShopGameData;
  const phrasesById = Object.fromEntries([...vocabulary, ...intermediateVocabulary].map((phrase) => [phrase.id, phrase]));
  let gameMode = 'beginner';
  const activeScenarios = () => gameMode === 'intermediate' ? intermediateScenarios : scenarios;
  const defaultRoles = {
    1: { customer: 'A', server: 'B' },
    2: { customer: 'B', server: 'A' },
    3: { customer: 'A', server: 'B' }
  };
  let roles = JSON.parse(JSON.stringify(defaultRoles));
  let selectedScenario = null;
  let rolePreview = 1;
  let order = {};

  const picker = document.getElementById('game-picker');
  const beginnerScreen = document.getElementById('beginner-game');
  const originalScreen = document.getElementById('original-game');
  const originalFrame = document.querySelector('.door2-original-frame');
  const scenarioPicker = document.querySelector('[data-beginner-scenarios]');
  const customerScreen = document.querySelector('[data-customer-screen]');
  const serverScreen = document.querySelector('[data-server-screen]');
  const customerBubbles = document.querySelector('[data-customer-bubbles]');
  const customerExtras = document.querySelector('[data-customer-extras]');
  const serverPhrases = document.querySelector('[data-server-phrases]');
  const privateOrder = document.querySelector('[data-private-order]');
  const menuList = document.querySelector('[data-menu-list]');
  const orderList = document.querySelector('[data-order-list]');
  const emptyOrder = document.querySelector('[data-empty-order]');
  const totalQuantity = document.querySelector('[data-total-quantity]');
  const orderFeedback = document.querySelector('[data-order-feedback]');
  const correctOrder = document.querySelector('[data-correct-order]');
  const correctOrderList = document.querySelector('[data-correct-order-list]');
  const completion = document.querySelector('[data-completion]');
  const completionMessage = document.querySelector('[data-completion-message]');
  const preferences = Object.fromEntries(
    Array.from(document.querySelectorAll('[data-preference]')).map((control) => [control.dataset.preference, control])
  );

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const speak = (text, status) => {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      status.textContent = 'Audio is not available in this browser. Read the English phrase aloud instead.';
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.88;
    const englishVoice = window.speechSynthesis.getVoices().find((voice) => voice.lang.toLowerCase().startsWith('en'));
    if (englishVoice) utterance.voice = englishVoice;
    utterance.onerror = () => {
      status.textContent = 'Audio could not be played. Please try again.';
    };
    utterance.onend = () => {
      status.textContent = 'Audio finished.';
    };
    status.textContent = 'Playing English audio…';
    window.speechSynthesis.speak(utterance);
  };

  const addAudioButton = (host, phrase, className) => {
    const button = make('button', className, '🔊 Listen');
    const status = make('span', 'door2-sr-only');
    button.type = 'button';
    button.setAttribute('aria-label', `Listen to ${phrase.en}`);
    status.setAttribute('aria-live', 'polite');
    button.addEventListener('click', () => speak(phrase.en, status));
    host.append(button, status);
  };

  const renderRoleAssignment = (host, scenarioNumber) => {
    const assignment = roles[scenarioNumber];
    host.replaceChildren(
      make('span', '', `Student ${assignment.customer}: Customer`),
      make('span', '', `Student ${assignment.server}: Server`)
    );
  };

  const updateRolePreview = () => {
    renderRoleAssignment(document.querySelector('[data-role-assignment]'), rolePreview);
    const note = document.querySelector('[data-scenario-role-note]');
    note.textContent = `Scenario ${rolePreview} roles: Student ${roles[rolePreview].customer} is the customer; Student ${roles[rolePreview].server} is the server.`;
  };

  const showScreen = (screen) => {
    scenarioPicker.hidden = screen !== 'scenario';
    customerScreen.hidden = screen !== 'customer';
    serverScreen.hidden = screen !== 'server';
    completion.hidden = screen !== 'complete';
  };

  const renderPhraseBubbles = (host, phraseIds, prefix) => {
    host.replaceChildren();
    phraseIds.forEach((phraseId, index) => {
      const phrase = phrasesById[phraseId];
      if (!phrase) return;
      const bubble = make('article', 'door2-speech-bubble');
      bubble.append(
        make('span', 'door2-bubble-number', `${prefix} ${index + 1}`),
        make('p', 'door2-bubble-english', `“${phrase.en}”`),
        make('p', 'door2-bubble-translation', phrase.vi)
      );
      addAudioButton(bubble, phrase, 'door2-bubble-listen');
      host.append(bubble);
    });
  };

  const renderCustomer = () => {
    customerBubbles.replaceChildren();
    customerExtras.replaceChildren();
    privateOrder.replaceChildren();
    selectedScenario.orderNote.forEach((item) => privateOrder.append(make('li', '', item)));
    renderPhraseBubbles(customerBubbles, selectedScenario.customerPhrases, 'SENTENCE');
    renderPhraseBubbles(customerExtras, selectedScenario.optionalCustomerPhrases, 'OPTION');
    customerExtras.closest('details').hidden = selectedScenario.optionalCustomerPhrases.length === 0;
    document.querySelector('[data-customer-student]').textContent = `Student ${roles[selectedScenario.number].customer}`;
  };

  const renderServerPhrases = () => {
    serverPhrases.replaceChildren();
    selectedScenario.serverPhrases.forEach((phraseId) => {
      const phrase = phrasesById[phraseId];
      if (!phrase) return;
      const card = make('div', 'door2-server-phrase');
      card.append(make('span', 'door2-server-phrase-en', phrase.en), make('span', 'door2-server-phrase-vi', phrase.vi));
      addAudioButton(card, phrase, 'door2-server-phrase-audio');
      serverPhrases.append(card);
    });
    document.querySelector('[data-server-student]').textContent =
      `Student ${roles[selectedScenario.number].server} · Listen to the customer, select each requested item, and record their preferences.`;
  };

  const resetAttempt = () => {
    orderFeedback.hidden = true;
    orderFeedback.textContent = '';
    correctOrder.hidden = true;
    correctOrderList.replaceChildren();
  };

  const renderMenu = () => {
    menuList.replaceChildren();
    selectedScenario.menu.forEach((itemId) => {
      const item = menuItems[itemId];
      const quantity = order[itemId] || 0;
      const card = make('article', 'door2-menu-item');
      const icon = make('span', 'door2-menu-item-icon', item.icon);
      icon.setAttribute('aria-hidden', 'true');
      const details = make('div', 'door2-menu-item-details');
      details.append(make('strong', '', item.en), make('span', '', item.vi));
      const controls = make('div', 'door2-quantity-controls');
      const remove = make('button', 'door2-quantity-button', '−');
      remove.type = 'button';
      remove.disabled = quantity === 0;
      remove.setAttribute('aria-label', `Remove one ${item.en}`);
      remove.addEventListener('click', () => changeQuantity(itemId, -1));
      const count = make('span', 'door2-menu-item-quantity', String(quantity));
      count.setAttribute('aria-label', `${item.en} quantity`);
      const add = make('button', 'door2-quantity-button', '+');
      add.type = 'button';
      add.setAttribute('aria-label', `Add one ${item.en}`);
      add.addEventListener('click', () => changeQuantity(itemId, 1));
      controls.append(remove, count, add);
      card.append(icon, details, controls);
      menuList.append(card);
    });
  };

  const preferenceText = (key, value) => {
    const labels = {
      milk: { yes: 'With milk', no: 'No milk' },
      sugar: { yes: 'With sugar', no: 'No sugar' },
      temperature: { hot: 'Hot coffee', iced: 'Iced coffee' },
      size: { small: 'Small', medium: 'Medium', large: 'Large' },
      payment: { cash: 'Cash', card: 'Card' }
    };
    return labels[key][value];
  };

  const renderOrder = () => {
    orderList.replaceChildren();
    const quantity = Object.values(order).reduce((sum, itemQuantity) => sum + itemQuantity, 0);
    selectedScenario.menu.forEach((itemId) => {
      const itemQuantity = order[itemId] || 0;
      if (!itemQuantity) return;
      const item = menuItems[itemId];
      const row = make('li', 'door2-order-row');
      row.append(make('span', '', `${item.en} × ${itemQuantity}`), make('span', 'door2-order-translation', item.vi));
      orderList.append(row);
    });
    Object.keys(preferences).forEach((key) => {
      const value = preferences[key].value;
      if (value === 'not-set' || value === 'none') return;
      const row = make('li', 'door2-order-row door2-preference-summary');
      row.append(make('span', '', preferenceText(key, value)), make('span', 'door2-order-translation', 'Preference'));
      orderList.append(row);
    });
    emptyOrder.hidden = quantity > 0;
    totalQuantity.textContent = String(quantity);
  };

  const changeQuantity = (itemId, change) => {
    order[itemId] = Math.max(0, (order[itemId] || 0) + change);
    if (!order[itemId]) delete order[itemId];
    resetAttempt();
    renderMenu();
    renderOrder();
  };

  const expectedOrderLines = () => {
    const expected = selectedScenario.expected;
    const lines = Object.entries(expected.items).map(([itemId, quantity]) => `${menuItems[itemId].en} × ${quantity} — ${menuItems[itemId].vi}`);
    Object.keys(expected).filter((key) => key !== 'items').forEach((key) => {
      const value = expected[key];
      if (value === 'not-set' || value === 'none') return;
      lines.push(preferenceText(key, value));
    });
    return lines;
  };

  const showCorrectOrder = () => {
    correctOrderList.replaceChildren();
    expectedOrderLines().forEach((line) => correctOrderList.append(make('li', '', line)));
    correctOrder.hidden = false;
  };

  const isOrderCorrect = () => {
    const expected = selectedScenario.expected;
    const allItemIds = new Set([...selectedScenario.menu, ...Object.keys(order), ...Object.keys(expected.items)]);
    const itemsMatch = Array.from(allItemIds).every((itemId) => (order[itemId] || 0) === (expected.items[itemId] || 0));
    const preferencesMatch = Object.keys(preferences).every((key) => {
      const expectedValue = expected[key] ?? 'not-set';
      return preferences[key].value === expectedValue;
    });
    return itemsMatch && preferencesMatch;
  };

  const resetScenario = () => {
    selectedScenario = null;
    order = {};
    Object.values(preferences).forEach((control) => { control.value = control.options[0].value; });
    resetAttempt();
    updateRolePreview();
    showScreen('scenario');
  };

  const configureGameMode = () => {
    const isIntermediate = gameMode === 'intermediate';
    document.querySelector('.door2-mode-pill').textContent =
      isIntermediate ? 'INTERMEDIATE ROLEPLAY' : 'BEGINNER ROLEPLAY';
    document.getElementById('beginner-title').textContent =
      isIntermediate ? 'Coffee Shop: Intermediate Customer and Server' : 'Coffee Shop: Customer and Server';
    document.getElementById('server-role-title').textContent =
      isIntermediate ? 'Welcome. Menu.' : 'WELCOME TO OUR COFFEE SHOP!';
    document.querySelector('[data-beginner-scenarios] h3').textContent =
      isIntermediate ? 'Choose an intermediate coffee shop conversation' : 'Choose a coffee shop conversation';
    document.querySelector('[data-beginner-scenarios] .door2-setup-note').textContent =
      isIntermediate
        ? 'The customer reads the private prompt first. Use longer combinations of familiar words in the conversation.'
        : "The customer's private instructions are hidden from the server.";

    document.querySelectorAll('[data-intermediate-preference]').forEach((label) => {
      label.hidden = !isIntermediate;
    });

    ['milk', 'sugar'].forEach((key) => {
      const noOption = Array.from(preferences[key].options).find((option) => option.value === 'no');
      if (noOption) noOption.hidden = isIntermediate;
    });

    const modeScenarios = activeScenarios();
    const beginnerDescriptions = ['Water and tea', 'Coffee with milk and sugar', 'Tea without milk or sugar'];
    document.querySelectorAll('[data-scenario]').forEach((button) => {
      const scenario = modeScenarios.find((item) => item.number === Number(button.dataset.scenario));
      if (!scenario) return;
      button.querySelector('.door2-scenario-number').textContent =
        `SCENARIO ${scenario.number} · ${scenario.difficulty.toUpperCase()}`;
      button.querySelector('strong').textContent = scenario.title;
      button.querySelector('span:last-child').textContent =
        isIntermediate
          ? scenario.orderNote.slice(0, 2).join(' · ')
          : beginnerDescriptions[scenario.number - 1];
    });
  };

  document.querySelectorAll('[data-launch-game]').forEach((button) => {
    button.addEventListener('click', () => {
      picker.hidden = true;
      beginnerScreen.hidden = !['beginner', 'intermediate'].includes(button.dataset.launchGame);
      originalScreen.hidden = button.dataset.launchGame !== 'original';
      if (['beginner', 'intermediate'].includes(button.dataset.launchGame)) {
        gameMode = button.dataset.launchGame;
        configureGameMode();
        resetScenario();
      }
      if (button.dataset.launchGame === 'original' && !originalFrame.src) {
        originalFrame.src = '../coffee-shop/index.html';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-return-selection]').forEach((button) => {
    button.addEventListener('click', () => {
      beginnerScreen.hidden = true;
      originalScreen.hidden = true;
      picker.hidden = false;
      window.scrollTo({ top: picker.offsetTop, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-scenario]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedScenario = activeScenarios().find((scenario) => scenario.number === Number(button.dataset.scenario));
      rolePreview = selectedScenario.number;
      order = {};
      Object.values(preferences).forEach((control) => { control.value = control.options[0].value; });
      resetAttempt();
      renderCustomer();
      showScreen('customer');
    });
  });

  document.querySelector('[data-switch-roles]').addEventListener('click', () => {
    const assignment = roles[rolePreview];
    roles[rolePreview] = { customer: assignment.server, server: assignment.customer };
    updateRolePreview();
  });

  document.querySelector('[data-customer-return]').addEventListener('click', () => resetScenario());

  document.querySelector('[data-pass-to-server]').addEventListener('click', () => {
    renderServerPhrases();
    renderMenu();
    renderOrder();
    showScreen('server');
  });

  document.querySelector('[data-back-to-customer]').addEventListener('click', () => showScreen('customer'));

  Object.values(preferences).forEach((control) => {
    control.addEventListener('change', () => {
      resetAttempt();
      renderOrder();
    });
  });

  document.querySelector('[data-submit-order]').addEventListener('click', () => {
    showCorrectOrder();
    if (isOrderCorrect()) {
      completionMessage.textContent = 'Great teamwork! You listened carefully and recorded the order correctly.';
      renderRoleAssignment(document.querySelector('[data-completion-roles]'), selectedScenario.number);
      showScreen('complete');
      return;
    }
    orderFeedback.textContent = 'Not quite! Please check the order again.';
    orderFeedback.hidden = false;
  });

  document.querySelector('[data-completion-switch]').addEventListener('click', () => {
    const modeScenarios = activeScenarios();
    const nextScenario = selectedScenario.number < modeScenarios.length ? selectedScenario.number + 1 : 1;
    const currentRoles = roles[nextScenario];
    roles[nextScenario] = { customer: currentRoles.server, server: currentRoles.customer };
    rolePreview = nextScenario;
    updateRolePreview();
  });

  document.querySelector('[data-next-scenario]').addEventListener('click', () => {
    const modeScenarios = activeScenarios();
    rolePreview = selectedScenario.number < modeScenarios.length ? selectedScenario.number + 1 : 1;
    selectedScenario = null;
    order = {};
    resetAttempt();
    updateRolePreview();
    showScreen('scenario');
  });

  document.querySelector('[data-restart-beginner]').addEventListener('click', () => {
    roles = JSON.parse(JSON.stringify(defaultRoles));
    rolePreview = 1;
    resetScenario();
  });

  Object.values(preferences).forEach((control) => { control.value = control.options[0].value; });
  updateRolePreview();
})();
