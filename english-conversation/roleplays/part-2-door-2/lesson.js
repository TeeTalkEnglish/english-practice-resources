(() => {
  const vocabulary = [
    { en: 'I', vi: 'Tôi' },
    { en: 'am', vi: 'là' },
    { en: 'from', vi: 'đến từ' },
    { en: 'Japan', vi: 'Nhật Bản', flag: '🇯🇵' },
    { en: 'Brazil', vi: 'Brazil', flag: '🇧🇷' },
    { en: 'France', vi: 'Pháp', flag: '🇫🇷' },
    { en: 'China', vi: 'Trung Quốc', flag: '🇨🇳' },
    { en: 'Mexico', vi: 'Mexico', flag: '🇲🇽' },
    { en: 'and', vi: 'và' },
    { en: 'you', vi: 'bạn' },
    { en: 'too', vi: 'cũng' },
    { en: 'I am from Japan.', vi: 'Tôi đến từ Nhật Bản.' },
    { en: 'I am from Brazil.', vi: 'Tôi đến từ Brazil.' },
    { en: 'And you?', vi: 'Còn bạn thì sao?' },
    { en: 'I am from France, too.', vi: 'Tôi cũng đến từ Pháp.' },
    { en: 'China and Mexico', vi: 'Trung Quốc và Mexico', flag: '🌏' }
  ];
  const buildSentences = [
    { prompt: 'I / am / from / Japan.', words: ['I', 'am', 'from', 'Japan.'] },
    { prompt: 'I / am / from / Brazil.', words: ['I', 'am', 'from', 'Brazil.'] },
    { prompt: 'And / you?', words: ['And', 'you?'] },
    { prompt: 'I / am / from / France / too.', words: ['I', 'am', 'from', 'France,', 'too.'] }
  ];
  const questions = [
    {
      prompt: 'What does “I am from Japan” mean?',
      options: ['Tôi đến từ Nhật Bản.', 'Tôi đến từ Brazil.', 'Tôi đến từ Pháp.'],
      answer: 0
    },
    {
      prompt: 'Complete the sentence: I am ___ Brazil.',
      options: ['from', 'too', 'and'],
      answer: 0
    },
    {
      prompt: 'What does “And you?” mean?',
      options: ['Còn bạn thì sao?', 'Tôi cũng vậy.', 'Tôi đến từ Pháp.'],
      answer: 0
    }
  ];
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
  const countryTranslations = {
    Japan: 'Nhật Bản',
    Brazil: 'Brazil',
    France: 'Pháp',
    China: 'Trung Quốc',
    Mexico: 'Mexico'
  };
  const completed = new Set();
  const activitySections = Array.from(document.querySelectorAll('[data-activity]'));
  const activityTabs = Array.from(document.querySelectorAll('[data-activity-tab]'));
  const picker = document.getElementById('game-picker');
  const beginnerLevel = document.getElementById('beginner-level');
  const originalLevel = document.getElementById('original-level');
  let activeActivity = 0;
  let sentenceIndex = 0;
  let sentenceTiles = [];
  let selectedTiles = [];
  let questionIndex = 0;
  let selectedOption = null;
  let correctlyAnswered = new Set();
  let roleplayIndex = 0;
  let selectedScenarioIndex = null;
  let selectedCountry = null;
  let selectedRole = null;
  let roleplayFinished = false;
  let originalIndex = 0;
  let originalRole = 'A';
  let originalRevealed = false;

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const setStatus = (element, message, isError) => {
    element.textContent = message;
    element.classList.toggle('is-error', Boolean(isError));
  };

  const speak = (text, status) => {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      setStatus(status, 'Audio is not available in this browser. Read the English aloud instead.', true);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.88;
    const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith('en'));
    if (voice) utterance.voice = voice;
    utterance.onerror = () => setStatus(status, 'Audio could not be played. Please try again.', true);
    utterance.onend = () => setStatus(status, 'Audio finished.', false);
    setStatus(status, 'Playing English audio…', false);
    window.speechSynthesis.speak(utterance);
  };

  const updateProgress = () => {
    const label = document.querySelector('[data-progress-label]');
    const bar = document.querySelector('[data-progress-bar]');
    label.textContent = `${completed.size} of 5 activities complete`;
    bar.value = completed.size;
    bar.textContent = `${completed.size} of 5 activities complete`;
    activityTabs.forEach((tab, index) => {
      tab.classList.toggle('is-complete', completed.has(index));
    });
  };

  const completeActivity = (index) => {
    completed.add(index);
    updateProgress();
  };

  const setActivity = (index) => {
    activeActivity = index;
    activitySections.forEach((section, sectionIndex) => {
      section.hidden = sectionIndex !== index;
    });
    activityTabs.forEach((tab, tabIndex) => {
      const current = tabIndex === index;
      tab.classList.toggle('is-current', current);
      if (current) tab.setAttribute('aria-current', 'step');
      else tab.removeAttribute('aria-current');
    });
  };

  const showPicker = () => {
    beginnerLevel.hidden = true;
    originalLevel.hidden = true;
    picker.hidden = false;
    window.scrollTo({ top: picker.offsetTop, behavior: 'smooth' });
  };

  const renderVocabulary = () => {
    const host = document.querySelector('[data-vocabulary-list]');
    host.replaceChildren();
    vocabulary.forEach((entry) => {
      const card = make('article', 'vocabulary-card');
      const flag = make('span', 'vocabulary-flag', entry.flag || '💬');
      flag.setAttribute('aria-hidden', 'true');
      const copy = make('span', 'vocabulary-copy');
      copy.append(make('strong', '', entry.en), make('span', '', entry.vi));
      const button = make('button', 'vocabulary-listen', '🔊 Listen');
      button.type = 'button';
      button.setAttribute('aria-label', `Listen to ${entry.en}`);
      button.addEventListener('click', () => speak(entry.en, document.querySelector('[data-vocabulary-status]')));
      card.append(flag, copy, button);
      host.append(card);
    });
  };

  const shuffle = (items) => {
    const result = items.slice();
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  };

  const renderBuilder = () => {
    const sentence = buildSentences[sentenceIndex];
    document.querySelector('[data-builder-prompt]').textContent = `Build: ${sentence.prompt}`;
    const answer = document.querySelector('[data-builder-answer]');
    const tiles = document.querySelector('[data-builder-tiles]');
    answer.replaceChildren();
    tiles.replaceChildren();
    selectedTiles.forEach((tile) => {
      const button = make('button', 'word-tile', tile.word);
      button.type = 'button';
      button.setAttribute('aria-label', `Remove ${tile.word} from your sentence`);
      button.addEventListener('click', () => {
        selectedTiles = selectedTiles.filter((item) => item.id !== tile.id);
        sentenceTiles.push(tile);
        renderBuilder();
      });
      answer.append(button);
    });
    sentenceTiles.forEach((tile) => {
      const button = make('button', 'word-tile', tile.word);
      button.type = 'button';
      button.addEventListener('click', () => {
        sentenceTiles = sentenceTiles.filter((item) => item.id !== tile.id);
        selectedTiles.push(tile);
        renderBuilder();
      });
      tiles.append(button);
    });
    document.querySelector('[data-builder-next]').hidden = true;
    document.querySelector('[data-builder-check]').hidden = false;
    setStatus(document.querySelector('[data-builder-status]'), '', false);
  };

  const resetBuilder = () => {
    selectedTiles = [];
    sentenceTiles = shuffle(buildSentences[sentenceIndex].words.map((word, index) => ({ id: index, word })));
    renderBuilder();
  };

  const renderQuestion = () => {
    const question = questions[questionIndex];
    const host = document.querySelector('[data-quiz-content]');
    host.replaceChildren();
    host.append(make('p', 'door2-speaker-label', `QUESTION ${questionIndex + 1} OF ${questions.length}`));
    host.append(make('p', 'quiz-question', question.prompt));
    const options = make('div', 'quiz-options');
    options.setAttribute('role', 'group');
    options.setAttribute('aria-label', 'Answer choices');
    question.options.forEach((option, index) => {
      const button = make('button', 'quiz-option', option);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(index === selectedOption));
      button.addEventListener('click', () => {
        selectedOption = index;
        Array.from(options.children).forEach((choice, choiceIndex) => {
          choice.setAttribute('aria-pressed', String(choiceIndex === selectedOption));
        });
        setStatus(document.querySelector('[data-quiz-status]'), '', false);
      });
      options.append(button);
    });
    host.append(options);
    document.querySelector('[data-quiz-check]').hidden = false;
    document.querySelector('[data-quiz-next]').hidden = true;
    setStatus(document.querySelector('[data-quiz-status]'), '', false);
  };

  const roleplayLine = (line) => {
    const content = make('div');
    content.append(make('span', 'roleplay-speaker', `${line.speaker.toUpperCase()}:`));
    content.append(make('span', 'roleplay-line', line.en));
    if (line.vi) content.append(make('span', 'roleplay-translation', line.vi));
    return content;
  };

  const getOriginalLines = () => {
    const country = document.querySelector('[data-original-country]').value;
    const nextCountry = countries[(countries.indexOf(country) + 1) % countries.length];
    const countryA = originalRole === 'A' ? country : nextCountry;
    const countryB = originalRole === 'B' ? country : nextCountry;
    return [
      { speaker: 'Customer A', role: 'A', en: 'Hello!', vi: 'Xin chào!' },
      { speaker: 'Customer B', role: 'B', en: 'Hello!', vi: 'Xin chào!' },
      { speaker: 'Customer A', role: 'A', en: `I am from ${countryA}. And you?`, vi: `Tôi đến từ ${countryTranslations[countryA]}. Còn bạn thì sao?` },
      { speaker: 'Customer B', role: 'B', en: `I am from ${countryB}.`, vi: `Tôi đến từ ${countryTranslations[countryB]}.` },
      { speaker: 'Customer A', role: 'A', en: 'Nice!', vi: 'Hay!' },
      { speaker: 'Customer B', role: 'B', en: 'Where are you from?', vi: 'Bạn đến từ đâu?' },
      { speaker: 'Customer A', role: 'A', en: 'I am from France, too.', vi: 'Tôi cũng đến từ Pháp.' },
      { speaker: 'Customer B', role: 'B', en: 'I am from China.', vi: 'Tôi đến từ Trung Quốc.' },
      { speaker: 'Customer A', role: 'A', en: 'I am from Mexico.', vi: 'Tôi đến từ Mexico.' }
    ];
  };

  const renderSpeaking = () => {
    const scenarioSelection = document.querySelector('[data-scenario-selection]');
    const roleSelection = document.querySelector('[data-role-selection]');
    const scenarioNavigation = document.querySelector('[data-scenario-nav]');
    const customerAScreen = document.querySelector('[data-customer-a-screen]');
    const customerBScreen = document.querySelector('[data-customer-b-screen]');
    const customerAContent = document.querySelector('[data-customer-a-content]');
    const customerACountry = document.querySelector('[data-customer-a-country]');
    const customerBContent = document.querySelector('[data-customer-b-content]');
    const customerBCountry = document.querySelector('[data-assigned-country]');
    const nextButton = document.querySelector('[data-speaking-next]');
    const previousButton = document.querySelector('[data-speaking-previous]');
    const listenButton = document.querySelector('[data-speaking-listen]');
    const replayActions = document.querySelector('[data-role-replay-actions]');
    const speakingActions = document.querySelector('[data-speaking-actions]');
    if (selectedScenarioIndex === null) {
      scenarioSelection.hidden = false;
      roleSelection.hidden = true;
      scenarioNavigation.hidden = true;
      customerAScreen.hidden = true;
      customerBScreen.hidden = true;
      speakingActions.hidden = true;
      replayActions.hidden = true;
      document.querySelector('[data-speaking-progress]').textContent = '';
      return;
    }

    scenarioSelection.hidden = true;
    scenarioNavigation.hidden = !selectedRole;
    document.querySelector('[data-scenario-progress]').textContent = `Scenario ${selectedScenarioIndex + 1} of ${roleplayScenarios.length}`;
    document.querySelector('[data-previous-scenario]').disabled = selectedScenarioIndex === 0;
    document.querySelector('[data-next-scenario]').disabled = selectedScenarioIndex === roleplayScenarios.length - 1;

    if (!selectedRole) {
      roleSelection.hidden = false;
      customerAScreen.hidden = true;
      customerBScreen.hidden = true;
      speakingActions.hidden = true;
      replayActions.hidden = true;
      document.querySelector('[data-speaking-progress]').textContent = '';
      return;
    }

    const scenario = roleplayScenarios[selectedScenarioIndex];
    const isCustomerA = selectedRole === 'A';
    const assignedCountry = isCustomerA ? scenario.countryA : scenario.countryB;
    const otherCountry = isCustomerA ? scenario.countryB : scenario.countryA;
    const stageCount = 3;
    const isCountryQuestion = (isCustomerA && roleplayIndex === 1) || (!isCustomerA && roleplayIndex === 2);
    let phrase = '';

    roleSelection.hidden = true;
    customerAScreen.hidden = !isCustomerA;
    customerBScreen.hidden = isCustomerA;
    customerAContent.replaceChildren();
    customerBContent.replaceChildren();
    customerACountry.replaceChildren();
    customerBCountry.replaceChildren();
    speakingActions.hidden = false;
    nextButton.hidden = roleplayFinished;
    listenButton.hidden = roleplayFinished;
    previousButton.hidden = false;
    previousButton.disabled = roleplayIndex === 0;
    replayActions.hidden = !roleplayFinished;
    (isCustomerA ? customerACountry : customerBCountry).append(
      make('span', 'assigned-country-flag', countryFlags[assignedCountry]),
      make('strong', '', assignedCountry)
    );

    const renderCountryOptions = (host) => {
      const options = make('div', 'country-options');
      options.setAttribute('role', 'group');
      options.setAttribute('aria-label', `Choose ${otherCountry}`);
      countries.forEach((country) => {
        const option = make('button', 'country-option');
        option.type = 'button';
        option.setAttribute('aria-pressed', String(selectedCountry === country));
        option.append(
          make('span', 'country-option-flag', countryFlags[country]),
          make('span', '', country)
        );
        if (selectedCountry === country) option.classList.add('is-selected');
        option.addEventListener('click', () => {
          selectedCountry = country;
          if (country === otherCountry) {
            setStatus(document.querySelector('[data-roleplay-status]'), 'Correct! You chose the right country.', false);
          } else {
            setStatus(document.querySelector('[data-roleplay-status]'), 'Try again. Choose the assigned country.', true);
          }
          renderSpeaking();
        });
        options.append(option);
      });
      host.append(options);
      if (selectedCountry === otherCountry) {
        host.append(make('p', 'speaking-follow-up', `Correct! ${countryFlags[otherCountry]} ${otherCountry}`));
      }
    };

    if (isCustomerA && roleplayIndex === 0) {
      customerAContent.append(make('p', 'speaking-instruction', 'Step 1: Ask Customer B'));
      customerAContent.append(make('p', 'speaking-question-label', 'Say:'));
      customerAContent.append(make('p', 'roleplay-line', 'Where are you from?'));
      phrase = 'Where are you from?';
    } else if (isCustomerA && roleplayIndex === 1) {
      customerAContent.append(make('p', 'speaking-instruction', 'Step 2: Listen to Customer B'));
      customerAContent.append(make('p', 'speaking-question-label', 'Customer B:'));
      customerAContent.append(make('p', 'speaking-question-label', 'Listen to the sentence.'));
      renderCountryOptions(customerAContent);
      phrase = `I am from ${otherCountry}.`;
    } else if (isCustomerA) {
      customerAContent.append(make('p', 'speaking-instruction', 'Step 3: Answer Customer B'));
      customerAContent.append(make('p', 'speaking-question-label', 'Customer B: And you?'));
      customerAContent.append(make('p', 'speaking-question-label', 'Say:'));
      customerAContent.append(make('p', 'roleplay-line', `I am from ${assignedCountry}.`));
      phrase = `I am from ${assignedCountry}.`;
    } else if (roleplayIndex === 0) {
      customerBContent.append(make('p', 'speaking-instruction', 'Step 1: Answer Customer A'));
      customerBContent.append(make('p', 'speaking-question-label', 'Customer A: Where are you from?'));
      customerBContent.append(make('p', 'speaking-question-label', 'Say:'));
      customerBContent.append(make('p', 'roleplay-line', `I am from ${assignedCountry}.`));
      phrase = `I am from ${assignedCountry}.`;
    } else if (roleplayIndex === 1) {
      customerBContent.append(make('p', 'speaking-instruction', 'Step 2: Ask Customer A'));
      customerBContent.append(make('p', 'speaking-question-label', 'Say:'));
      customerBContent.append(make('p', 'roleplay-line', 'And you?'));
      phrase = 'And you?';
    } else {
      customerBContent.append(make('p', 'speaking-instruction', 'Step 3: Listen to Customer A'));
      customerBContent.append(make('p', 'speaking-question-label', 'Customer A:'));
      customerBContent.append(make('p', 'speaking-question-label', 'Listen to the sentence.'));
      renderCountryOptions(customerBContent);
      phrase = `I am from ${otherCountry}.`;
    }

    if (roleplayFinished) {
      (isCustomerA ? customerAContent : customerBContent).append(make('p', 'speaking-follow-up', 'Great work!'));
    }

    listenButton.dataset.phrase = phrase;
    nextButton.disabled = isCountryQuestion && selectedCountry !== otherCountry;
    nextButton.textContent = 'Next →';
    document.querySelector('[data-speaking-progress]').textContent = `Step ${roleplayIndex + 1} of ${stageCount}`;
    if (!isCountryQuestion || !selectedCountry) {
      setStatus(document.querySelector('[data-roleplay-status]'), '', false);
    }
  };

  const renderOriginal = () => {
    const lines = getOriginalLines();
    const host = document.querySelector('[data-original-card]');
    const currentLine = lines[originalIndex];
    const isLearnerTurn = currentLine.role === originalRole;
    const practice = document.querySelector('[data-original-practice]').checked;
    const revealButton = document.querySelector('[data-original-reveal]');
    const listenButton = document.querySelector('[data-original-listen]');
    const saidButton = document.querySelector('[data-original-said]');
    const nextButton = document.querySelector('[data-original-next]');
    const progress = document.querySelector('[data-original-progress]');
    host.replaceChildren();
    saidButton.dataset.said = '';
    if (isLearnerTurn && practice && !originalRevealed) {
      host.append(make('span', 'roleplay-speaker', 'YOUR TURN'));
      host.append(make('span', 'roleplay-prompt', 'Introduce yourself or say your line. Your example is hidden.'));
      revealButton.hidden = false;
      listenButton.hidden = true;
      saidButton.hidden = true;
      nextButton.disabled = true;
    } else {
      host.append(roleplayLine(currentLine));
      revealButton.hidden = true;
      listenButton.hidden = !isLearnerTurn;
      saidButton.hidden = !isLearnerTurn;
      nextButton.disabled = isLearnerTurn && !saidButton.dataset.said;
    }
    nextButton.textContent = originalIndex === lines.length - 1 ? 'Finish conversation' : 'Next line →';
    progress.value = originalIndex;
    progress.textContent = `Line ${originalIndex + 1} of ${lines.length}`;
    document.querySelector('[data-original-progress-label]').textContent = `Line ${originalIndex + 1} of ${lines.length}`;
    setStatus(document.querySelector('[data-original-status]'), '', false);
  };

  renderVocabulary();
  updateProgress();
  setActivity(0);

  document.querySelectorAll('[data-launch-level]').forEach((button) => {
    button.addEventListener('click', () => {
      picker.hidden = true;
      beginnerLevel.hidden = button.dataset.launchLevel !== 'beginner';
      originalLevel.hidden = button.dataset.launchLevel !== 'original';
      if (button.dataset.launchLevel === 'beginner') {
        setActivity(activeActivity);
        renderSpeaking();
      } else {
        originalIndex = 0;
        originalRevealed = false;
        renderOriginal();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  document.querySelectorAll('[data-return-selection]').forEach((button) => {
    button.addEventListener('click', showPicker);
  });

  activityTabs.forEach((button) => {
    button.addEventListener('click', () => setActivity(Number(button.dataset.activityTab)));
  });

  document.querySelector('[data-complete-vocabulary]').addEventListener('click', () => {
    completeActivity(0);
    setStatus(document.querySelector('[data-vocabulary-status]'), 'Vocabulary complete. Try building the sentences next.', false);
  });

  document.querySelector('[data-builder-reset]').addEventListener('click', resetBuilder);
  document.querySelector('[data-builder-check]').addEventListener('click', () => {
    const target = buildSentences[sentenceIndex].words.join(' ');
    const answer = selectedTiles.map((tile) => tile.word).join(' ');
    if (answer !== target) {
      setStatus(document.querySelector('[data-builder-status]'), 'Not quite. Move the tiles to make the sentence.', true);
      return;
    }
    setStatus(document.querySelector('[data-builder-status]'), 'Correct! Great sentence.', false);
    document.querySelector('[data-builder-check]').hidden = true;
    document.querySelector('[data-builder-next]').hidden = false;
  });
  document.querySelector('[data-builder-next]').addEventListener('click', () => {
    if (sentenceIndex < buildSentences.length - 1) {
      sentenceIndex += 1;
      resetBuilder();
      return;
    }
    completeActivity(1);
    setStatus(document.querySelector('[data-builder-status]'), 'All four sentences are complete!', false);
    setActivity(2);
    renderQuestion();
  });
  resetBuilder();

  document.querySelector('[data-quiz-check]').addEventListener('click', () => {
    if (selectedOption === null) {
      setStatus(document.querySelector('[data-quiz-status]'), 'Choose an answer first.', true);
      return;
    }
    if (selectedOption !== questions[questionIndex].answer) {
      setStatus(document.querySelector('[data-quiz-status]'), 'Try again. Choose another answer.', true);
      return;
    }
    correctlyAnswered.add(questionIndex);
    setStatus(document.querySelector('[data-quiz-status]'), 'Correct! Well done.', false);
    document.querySelector('[data-quiz-check]').hidden = true;
    document.querySelector('[data-quiz-next]').hidden = false;
  });
  document.querySelector('[data-quiz-next]').addEventListener('click', () => {
    if (questionIndex < questions.length - 1) {
      questionIndex += 1;
      selectedOption = null;
      renderQuestion();
      return;
    }
    completeActivity(2);
    setActivity(3);
  });
  renderQuestion();

  document.querySelector('[data-conversation-check]').addEventListener('click', () => {
    const fields = Array.from(document.querySelectorAll('[data-conversation-answer]'));
    const complete = fields.every((field) => field.value === field.dataset.conversationAnswer);
    if (!complete) {
      setStatus(document.querySelector('[data-conversation-status]'), 'Check each blank and try again.', true);
      return;
    }
    completeActivity(3);
    setStatus(document.querySelector('[data-conversation-status]'), 'Excellent! You completed the conversation.', false);
    document.querySelector('[data-activity-tab="4"]').focus();
  });

  document.querySelectorAll('[data-scenario-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedScenarioIndex = Number(button.dataset.scenarioChoice);
      selectedRole = null;
      roleplayIndex = 0;
      selectedCountry = null;
      roleplayFinished = false;
      renderSpeaking();
    });
  });
  document.querySelector('[data-role-back-to-scenarios]').addEventListener('click', () => {
    selectedScenarioIndex = null;
    selectedRole = null;
    renderSpeaking();
  });
  document.querySelectorAll('[data-role-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      selectedRole = button.dataset.roleChoice;
      roleplayIndex = 0;
      selectedCountry = null;
      roleplayFinished = false;
      renderSpeaking();
    });
  });
  document.querySelector('[data-speaking-listen]').addEventListener('click', (event) => {
    speak(event.currentTarget.dataset.phrase, document.querySelector('[data-roleplay-status]'));
  });
  const changeScenario = (change) => {
    selectedScenarioIndex = Math.max(
    0,
    Math.min(roleplayScenarios.length - 1, selectedScenarioIndex + change)
    );
    roleplayIndex = 0;
    selectedCountry = null;
    roleplayFinished = false;
    renderSpeaking();
  };
  document.querySelector('[data-previous-scenario]').addEventListener('click', () => changeScenario(-1));
  document.querySelector('[data-next-scenario]').addEventListener('click', () => changeScenario(1));
  document.querySelector('[data-speaking-previous]').addEventListener('click', () => {
    if (roleplayIndex === 0) return;
    roleplayFinished = false;
    roleplayIndex -= 1;
    selectedCountry = null;
    renderSpeaking();
  });
  document.querySelector('[data-speaking-next]').addEventListener('click', () => {
    if (!selectedRole || roleplayFinished) return;
    const scenario = roleplayScenarios[selectedScenarioIndex];
    const isCountryQuestion = (selectedRole === 'A' && roleplayIndex === 1) ||
      (selectedRole === 'B' && roleplayIndex === 2);
    const answerCountry = selectedRole === 'A' ? scenario.countryB : scenario.countryA;
    if (isCountryQuestion && selectedCountry !== answerCountry) return;
    if (roleplayIndex === 2) {
      roleplayFinished = true;
      completeActivity(4);
      renderSpeaking();
      setStatus(document.querySelector('[data-roleplay-status]'), 'Great work! You completed the conversation.', false);
      return;
    }
    selectedCountry = null;
    roleplayIndex += 1;
    renderSpeaking();
  });
  document.querySelector('[data-role-replay]').addEventListener('click', () => {
    selectedRole = selectedRole === 'A' ? 'B' : 'A';
    roleplayIndex = 0;
    selectedCountry = null;
    roleplayFinished = false;
    renderSpeaking();
    setStatus(document.querySelector('[data-roleplay-status]'), `Roles switched! You are Customer ${selectedRole}.`, false);
  });

  document.querySelectorAll('[data-original-role]').forEach((button) => {
    button.addEventListener('click', () => {
      originalRole = button.dataset.originalRole;
      originalRevealed = false;
      document.querySelectorAll('[data-original-role]').forEach((roleButton) => {
        const selected = roleButton === button;
        roleButton.classList.toggle('is-selected', selected);
        roleButton.setAttribute('aria-pressed', String(selected));
      });
      renderOriginal();
    });
  });
  document.querySelector('[data-original-country]').addEventListener('change', () => {
    originalRevealed = false;
    renderOriginal();
  });
  document.querySelector('[data-original-practice]').addEventListener('change', () => {
    originalRevealed = false;
    renderOriginal();
  });
  document.querySelector('[data-original-reveal]').addEventListener('click', () => {
    originalRevealed = true;
    renderOriginal();
  });
  document.querySelector('[data-original-listen]').addEventListener('click', () => {
    speak(getOriginalLines()[originalIndex].en, document.querySelector('[data-original-status]'));
  });
  document.querySelector('[data-original-said]').addEventListener('click', (event) => {
    event.currentTarget.dataset.said = 'true';
    document.querySelector('[data-original-next]').disabled = false;
    setStatus(document.querySelector('[data-original-status]'), 'Good practice! Continue the conversation.', false);
  });
  document.querySelector('[data-original-next]').addEventListener('click', () => {
    if (originalIndex < getOriginalLines().length - 1) {
      originalIndex += 1;
      originalRevealed = false;
      renderOriginal();
      return;
    }
    document.querySelector('[data-original-card]').replaceChildren(make('strong', 'dialogue-finished', 'Great conversation!'));
    document.querySelector('[data-original-reveal]').hidden = true;
    document.querySelector('[data-original-listen]').hidden = true;
    document.querySelector('[data-original-said]').hidden = true;
    document.querySelector('[data-original-next]').hidden = true;
    document.querySelector('[data-original-progress]').value = 9;
    document.querySelector('[data-original-progress]').textContent = 'Conversation complete';
    document.querySelector('[data-original-progress-label]').textContent = 'Conversation complete';
    setStatus(document.querySelector('[data-original-status]'), 'Now try the conversation again with the other role.', false);
  });
  document.querySelector('[data-original-restart]').addEventListener('click', () => {
    originalIndex = 0;
    originalRevealed = false;
    document.querySelector('[data-original-next]').hidden = false;
    renderOriginal();
  });
})();
