(() => {
  const lessonRoot = document.getElementById('lesson');
  const topic = new URLSearchParams(window.location.search).get('topic');

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const progressKey = 'teetalk-english-conversation-progress';
  let progressNotice;
  let storageErrorMessage = '';
  let quizState;
  let progress = { completed: [], scores: {}, lastVisited: '' };

  const announceStorageError = (error) => {
    console.error('Unable to save lesson progress:', error);
    storageErrorMessage = 'Progress could not be saved in this browser. You can still complete the lesson.';
    if (progressNotice) {
      progressNotice.textContent = storageErrorMessage;
      progressNotice.hidden = false;
    }
  };

  const readProgress = () => {
    try {
      const saved = window.localStorage.getItem(progressKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.completed) && parsed.scores && typeof parsed.scores === 'object') {
          progress = parsed;
        } else {
          throw new Error('Saved lesson progress has an unexpected format.');
        }
      }
    } catch (error) {
      announceStorageError(error);
    }
  };

  const saveProgress = () => {
    try {
      window.localStorage.setItem(progressKey, JSON.stringify(progress));
    } catch (error) {
      announceStorageError(error);
    }
  };

  const recordQuizAnswer = (card, correct) => {
    if (!quizState || card.dataset.quizRecorded) return;
    card.dataset.quizRecorded = 'true';
    quizState.answered += 1;
    if (correct) quizState.correct += 1;
    progress.scores[quizState.lessonId] = {
      correct: quizState.correct,
      answered: quizState.answered,
      total: quizState.total
    };
    saveProgress();
    const score = document.getElementById('lesson-score');
    if (score) score.textContent = `Quiz score: ${quizState.correct} / ${quizState.total} (${quizState.answered} answered)`;
  };

  const speakText = (text, feedback) => {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      feedback.textContent = 'Audio playback is not supported in this browser. Use the pronunciation guide or transcript.';
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.88;
    utterance.onerror = () => { feedback.textContent = 'Audio playback was unavailable. Please try again.'; };
    window.speechSynthesis.speak(utterance);
    feedback.textContent = 'Playing American English audio…';
    utterance.onend = () => { feedback.textContent = 'Audio finished. Listen again or say the phrase aloud.'; };
  };

  const addParagraphs = (parent, paragraphs, className) => {
    (paragraphs || []).forEach((text) => parent.append(element('p', className, text)));
  };

  const makeCard = (className, title, description) => {
    const card = element('article', className);
    if (title) card.append(element('h3', '', title));
    if (description) card.append(element('p', '', description));
    return card;
  };

  const renderIntro = (data) => {
    const section = element('section', 'intro-section');
    section.id = 'lesson-introduction';
    section.append(element('div', 'section-number', '01'));
    const content = element('div');
    content.append(element('p', 'kicker', 'Lesson introduction'));
    content.append(element('h2', '', data.introduction.heading));
    addParagraphs(content, data.introduction.paragraphs);
    if (data.objectives && data.objectives.length) {
      content.append(element('h3', 'subsection-title', 'Learning objectives'));
      const objectives = element('ul', 'objective-list');
      data.objectives.forEach((objective) => objectives.append(element('li', '', objective)));
      content.append(objectives);
    }
    section.append(content);
    return section;
  };

  const renderVocabulary = (section) => {
    const grid = element('div', 'lesson-card-grid');
    section.items.forEach((item) => {
      const card = makeCard('lesson-content-card vocabulary-card', item.term);
      if (item.intensity) card.append(element('span', 'intensity-label', `Intensity: ${item.intensity}`));
      if (item.meaningVi) card.append(element('p', 'translation-line', item.meaningVi));
      if (item.pronunciation) card.append(element('p', 'pronunciation-line', `American English: ${item.pronunciation}`));
      if (item.definition) card.append(element('p', '', item.definition));
      const example = element('blockquote', 'lesson-example', `“${item.example}”`);
      card.append(example);
      if (item.exampleVi) card.append(element('p', 'translation-line', item.exampleVi));
      if (item.note) card.append(element('p', 'lesson-note', item.note));
      grid.append(card);
    });
    return grid;
  };

  const renderExpressions = (section) => {
    const list = element('div', 'lesson-stack');
    section.items.forEach((item) => {
      const card = makeCard('lesson-content-card expression-card', item.expression);
      const details = element('dl', 'expression-details');
      [['Meaning', item.meaning], ['Vietnamese', item.meaningVi], ['When to use it', item.context], ['Tone', item.tone]].forEach(([label, value]) => {
        if (!value) return;
        details.append(element('dt', '', label), element('dd', '', value));
      });
      card.append(details);
      if (item.caution) card.append(element('p', 'lesson-caution', item.caution));
      list.append(card);
    });
    return list;
  };

  const renderTone = (section) => {
    const grid = element('div', 'lesson-card-grid');
    section.versions.forEach((item) => {
      const card = makeCard('lesson-content-card tone-card', item.delivery);
      card.append(element('blockquote', 'lesson-example', `“${section.phrase}”`));
      card.append(element('p', '', item.explanation));
      grid.append(card);
    });
    const guidance = element('aside', 'lesson-callout');
    guidance.append(element('h3', '', 'Notice the delivery'));
    const list = element('ul');
    section.deliveryNotes.forEach((note) => list.append(element('li', '', note)));
    guidance.append(list);
    const practice = element('p', 'lesson-note', section.practice);
    const wrapper = element('div', 'lesson-stack');
    wrapper.append(grid, guidance, practice);
    return wrapper;
  };

  const renderPronunciation = (section) => {
    const list = element('div', 'lesson-stack');
    section.items.forEach((item) => {
      const card = makeCard('lesson-content-card pronunciation-card', item.phrase);
      card.append(element('p', 'pronunciation-line', item.phonetic));
      if (item.guide) card.append(element('p', '', item.guide));
      if (item.meaningVi) card.append(element('p', 'translation-line', item.meaningVi));
      const feedback = element('p', 'audio-feedback');
      feedback.setAttribute('aria-live', 'polite');
      const play = element('button', 'button button-primary', 'Listen to American English');
      play.type = 'button';
      play.addEventListener('click', () => speakText(item.phrase, feedback));
      card.append(play, feedback);
      list.append(card);
    });
    return list;
  };

  const renderGrammar = (section) => {
    const card = makeCard('lesson-content-card grammar-card');
    if (section.rule) card.append(element('p', '', section.rule));
    if (section.structure) card.append(element('p', 'grammar-structure', section.structure));
    const examples = element('div', 'grammar-examples');
    section.examples.forEach((item) => {
      const example = element('div', 'grammar-example');
      example.append(element('strong', '', item.english));
      if (item.vietnamese) example.append(element('span', 'translation-line', item.vietnamese));
      examples.append(example);
    });
    card.append(examples);
    if (section.note) card.append(element('p', 'lesson-note', section.note));
    return card;
  };

  const renderDialogue = (section) => {
    const transcript = element('div', 'dialogue-transcript');
    section.turns.forEach((turn) => {
      const row = element('div', 'dialogue-turn');
      row.append(element('strong', '', turn.speaker), element('p', '', turn.line));
      transcript.append(row);
    });
    const wrapper = element('div', 'lesson-stack');
    wrapper.append(transcript);
    if (section.questions && section.questions.length) {
      wrapper.append(element('h3', 'subsection-title', 'Comprehension questions'));
      const questionList = element('div', 'lesson-stack');
      section.questions.forEach((item, index) => {
        questionList.append(renderRevealCard(`Question ${index + 1}`, item.question, item.answer, 'Show Answer'));
      });
      wrapper.append(questionList);
    }
    return wrapper;
  };

  const renderRevealCard = (label, prompt, answer, buttonText = 'Show Sample Answer') => {
    const card = element('article', 'lesson-content-card prompt-card');
    card.append(element('p', 'prompt-label', label), element('h3', '', prompt));
    const button = element('button', 'button button-primary answer-toggle', buttonText);
    button.type = 'button';
    button.setAttribute('aria-expanded', 'false');
    const answerPanel = element('div', 'sample-answer');
    answerPanel.hidden = true;
    answerPanel.append(element('p', '', answer));
    button.addEventListener('click', () => {
      const opening = answerPanel.hidden;
      answerPanel.hidden = !opening;
      button.textContent = opening ? 'Hide Sample Answer' : buttonText;
      button.setAttribute('aria-expanded', String(opening));
    });
    card.append(button, answerPanel);
    return card;
  };

  const renderMultipleChoice = (section) => {
    const list = element('div', 'lesson-stack');
    section.items.forEach((item, questionIndex) => {
      const card = makeCard('lesson-content-card quiz-card', `Question ${questionIndex + 1}`, item.question);
      if (item.context) card.append(element('p', 'lesson-note', item.context));
      const options = element('div', 'quiz-options');
      const feedback = element('p', 'quiz-feedback');
      feedback.setAttribute('aria-live', 'polite');
      item.options.forEach((option, optionIndex) => {
        const button = element('button', 'quiz-option', option.text);
        button.type = 'button';
        button.addEventListener('click', () => {
          const correct = optionIndex === item.correctIndex;
          recordQuizAnswer(card, correct);
          options.querySelectorAll('button').forEach((choice, index) => {
            choice.disabled = true;
            if (index === item.correctIndex) choice.classList.add('correct');
            else if (index === optionIndex) choice.classList.add('incorrect');
          });
          feedback.textContent = `${correct ? 'Correct. ' : 'Not quite. '}${option.feedback}`;
          feedback.classList.toggle('success', correct);
          feedback.classList.toggle('error', !correct);
        });
        options.append(button);
      });
      card.append(options, feedback);
      list.append(card);
    });
    return list;
  };

  const normalizeAnswer = (value) => value.toLocaleLowerCase().trim().replace(/[.!?,;:'"“”‘’]/g, '').replace(/\s+/g, ' ');

  const renderFillBlank = (section) => {
    const list = element('div', 'lesson-stack');
    section.items.forEach((item, index) => {
      const card = makeCard('lesson-content-card fill-card', `Exercise ${index + 1}`);
      const sentence = element('p', 'fill-sentence');
      const parts = item.sentence.split('___');
      sentence.append(document.createTextNode(parts[0]));
      const input = element('input', 'fill-input');
      input.type = 'text';
      input.autocomplete = 'off';
      input.setAttribute('aria-label', `Answer for exercise ${index + 1}`);
      sentence.append(input, document.createTextNode(parts.slice(1).join('___')));
      const check = element('button', 'button button-primary');
      check.type = 'button';
      check.textContent = 'Check Answer';
      const feedback = element('p', 'quiz-feedback');
      feedback.setAttribute('aria-live', 'polite');
      const validate = () => {
        const answer = normalizeAnswer(input.value);
        if (!answer) {
          feedback.textContent = 'Enter an answer before checking.';
          feedback.className = 'quiz-feedback error';
          return;
        }
        const correct = item.answers.some((expected) => normalizeAnswer(expected) === answer);
        recordQuizAnswer(card, correct);
        feedback.textContent = correct
          ? `Correct. ${item.explanation}`
          : `Not quite. A suitable answer is “${item.answers[0]}”. ${item.explanation}`;
        feedback.className = `quiz-feedback ${correct ? 'success' : 'error'}`;
      };
      check.addEventListener('click', validate);
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') validate();
      });
      card.append(sentence, check, feedback);
      list.append(card);
    });
    return list;
  };

  const renderMatching = (section) => {
    const list = element('div', 'lesson-stack');
    const card = makeCard('lesson-content-card matching-card', 'Match the expressions');
    const rows = element('div', 'matching-list');
    section.pairs.forEach((pair) => {
      const row = element('label', 'matching-row');
      row.append(element('span', '', pair.prompt));
      const select = element('select', 'fill-input');
      select.setAttribute('aria-label', `Match for ${pair.prompt}`);
      const placeholder = element('option', '', 'Choose a meaning');
      placeholder.value = '';
      select.append(placeholder);
      section.options.forEach((option) => {
        const choice = element('option', '', option.text);
        choice.value = option.value;
        select.append(choice);
      });
      row.append(select);
      row.dataset.answer = pair.answer;
      rows.append(row);
    });
    const check = element('button', 'button button-primary', 'Check Matches');
    check.type = 'button';
    const feedback = element('p', 'quiz-feedback');
    feedback.setAttribute('aria-live', 'polite');
    check.addEventListener('click', () => {
      const answers = [...rows.querySelectorAll('.matching-row')];
      if (answers.some((row) => !row.querySelector('select').value)) {
        feedback.textContent = 'Choose a meaning for every expression before checking.';
        feedback.className = 'quiz-feedback error';
        return;
      }
      const correct = answers.filter((row) => row.querySelector('select').value === row.dataset.answer).length;
      recordQuizAnswer(card, correct === answers.length);
      feedback.textContent = `${correct} of ${answers.length} matches correct. Review the expressions and try saying them aloud.`;
      feedback.className = `quiz-feedback ${correct === answers.length ? 'success' : 'error'}`;
      answers.forEach((row) => row.querySelector('select').disabled = true);
      check.disabled = true;
    });
    card.append(rows, check, feedback);
    list.append(card);
    return list;
  };

  const renderOrdering = (section) => {
    const card = makeCard('lesson-content-card ordering-card', section.instruction);
    const list = element('ol', 'word-order-list');
    const words = section.words.slice();
    const renderWords = () => {
      list.replaceChildren();
      words.forEach((word, index) => {
        const row = element('li', 'word-order-row');
        row.append(element('span', 'word-chip', word));
        const controls = element('span', 'word-order-controls');
        [['Move up', -1], ['Move down', 1]].forEach(([label, direction]) => {
          const button = element('button', 'word-move-button', label);
          button.type = 'button';
          button.setAttribute('aria-label', `Move ${word} ${direction < 0 ? 'up' : 'down'}`);
          button.disabled = index + direction < 0 || index + direction >= words.length;
          button.addEventListener('click', () => {
            const target = index + direction;
            [words[index], words[target]] = [words[target], words[index]];
            renderWords();
          });
          controls.append(button);
        });
        row.append(controls);
        list.append(row);
      });
    };
    renderWords();
    const check = element('button', 'button button-primary', 'Check Sentence');
    check.type = 'button';
    const feedback = element('p', 'quiz-feedback');
    feedback.setAttribute('aria-live', 'polite');
    check.addEventListener('click', () => {
      const correct = words.join(' ') === section.answer.join(' ');
      recordQuizAnswer(card, correct);
      feedback.textContent = correct ? 'That is the correct sentence. Read it aloud once more.' : `Not quite. The sentence is: “${section.answer.join(' ')}”`;
      feedback.className = `quiz-feedback ${correct ? 'success' : 'error'}`;
      check.disabled = true;
    });
    card.append(list, check, feedback);
    return card;
  };

  const renderListening = (section) => {
    const card = makeCard('lesson-content-card listening-card', section.instruction);
    const playback = element('div', 'listening-playback');
    const play = element('button', 'button button-primary', 'Play listening');
    play.type = 'button';
    const audioFeedback = element('p', 'audio-feedback');
    audioFeedback.setAttribute('aria-live', 'polite');
    play.addEventListener('click', () => speakText(section.audioText, audioFeedback));
    const transcriptButton = element('button', 'text-button', 'Show transcript');
    transcriptButton.type = 'button';
    const transcript = element('div', 'sample-answer listening-transcript');
    transcript.hidden = true;
    transcript.append(element('p', '', section.audioText));
    transcriptButton.setAttribute('aria-expanded', 'false');
    transcriptButton.addEventListener('click', () => {
      transcript.hidden = !transcript.hidden;
      transcriptButton.textContent = transcript.hidden ? 'Show transcript' : 'Hide transcript';
      transcriptButton.setAttribute('aria-expanded', String(!transcript.hidden));
    });
    playback.append(play, transcriptButton, audioFeedback, transcript);
    card.append(playback);
    const questions = element('div', 'listening-questions');
    section.questions.forEach((item, index) => {
      const questionCard = makeCard('listening-question', `Question ${index + 1}`, item.question);
      const options = element('div', 'quiz-options');
      const feedback = element('p', 'quiz-feedback');
      feedback.setAttribute('aria-live', 'polite');
      item.options.forEach((option, optionIndex) => {
        const button = element('button', 'quiz-option', option.text);
        button.type = 'button';
        button.addEventListener('click', () => {
          const correct = optionIndex === item.correctIndex;
          recordQuizAnswer(questionCard, correct);
          options.querySelectorAll('button').forEach((choice, choiceIndex) => {
            choice.disabled = true;
            if (choiceIndex === item.correctIndex) choice.classList.add('correct');
            else if (choiceIndex === optionIndex) choice.classList.add('incorrect');
          });
          feedback.textContent = correct ? 'Correct. You heard that detail.' : `Listen again. ${item.hint}`;
          feedback.className = `quiz-feedback ${correct ? 'success' : 'error'}`;
        });
        options.append(button);
      });
      questionCard.append(options, feedback);
      questions.append(questionCard);
    });
    card.append(questions);
    return card;
  };

  const renderSpeaking = (section) => {
    const list = element('div', 'lesson-stack');
    section.items.forEach((item, index) => {
      const card = renderRevealCard(`Speaking question ${index + 1}`, item.question, item.sampleAnswer);
      if (item.followUp) card.append(element('p', 'lesson-note', `Follow-up: ${item.followUp}`));
      list.append(card);
    });
    return list;
  };

  const renderListenRepeat = (section) => {
    const card = element('article', 'lesson-content-card easy-activity-card');
    const phrase = element('h3');
    const meaning = element('p', 'translation-line');
    const count = element('p', 'easy-activity-count');
    const feedback = element('p', 'audio-feedback');
    feedback.setAttribute('aria-live', 'polite');
    const listen = element('button', 'button button-primary', 'Listen');
    const repeat = element('button', 'button easy-secondary-button', 'Repeat aloud');
    const next = element('button', 'button easy-secondary-button', 'Next phrase');
    const renderPhrase = () => {
      const item = section.items[index];
      phrase.textContent = item.phrase;
      meaning.textContent = item.meaningVi;
      count.textContent = `Phrase ${index + 1} of ${section.items.length}`;
      feedback.textContent = '';
      next.textContent = index === section.items.length - 1 ? 'Start again' : 'Next phrase';
    };
    let index = 0;
    listen.type = repeat.type = next.type = 'button';
    listen.addEventListener('click', () => speakText(section.items[index].phrase, feedback));
    repeat.addEventListener('click', () => {
      feedback.textContent = `Your turn — say “${section.items[index].phrase}” aloud.`;
    });
    next.addEventListener('click', () => {
      index = (index + 1) % section.items.length;
      renderPhrase();
    });
    renderPhrase();
    card.append(count, phrase, meaning, listen, repeat, next, feedback);
    return card;
  };

  const renderListenChoose = (section) => {
    const card = element('article', 'lesson-content-card easy-activity-card');
    const count = element('p', 'easy-activity-count');
    const prompt = element('h3');
    const meaning = element('p', 'translation-line');
    const listen = element('button', 'button button-primary', 'Listen to the phrase');
    const audioFeedback = element('p', 'audio-feedback');
    audioFeedback.setAttribute('aria-live', 'polite');
    const options = element('div', 'easy-picture-options');
    const feedback = element('p', 'quiz-feedback');
    feedback.setAttribute('aria-live', 'polite');
    const next = element('button', 'button easy-secondary-button', 'Next phrase');
    let index = 0;
    const renderQuestion = () => {
      const question = section.questions[index];
      count.textContent = `Picture ${index + 1} of ${section.questions.length}`;
      prompt.textContent = question.phrase;
      meaning.textContent = question.meaningVi;
      audioFeedback.textContent = '';
      feedback.textContent = '';
      feedback.className = 'quiz-feedback';
      options.replaceChildren();
      question.options.forEach((option) => {
        const choice = element('button', 'easy-picture-option');
        choice.type = 'button';
        choice.setAttribute('aria-pressed', 'false');
        const picture = element('span', 'easy-picture-icon', option.picture);
        picture.setAttribute('aria-hidden', 'true');
        choice.append(picture, element('span', 'easy-picture-label', option.label));
        choice.addEventListener('click', () => {
          options.querySelectorAll('button').forEach((button) => {
            button.classList.remove('correct', 'incorrect');
            button.setAttribute('aria-pressed', 'false');
          });
          choice.classList.add(option.correct ? 'correct' : 'incorrect');
          choice.setAttribute('aria-pressed', 'true');
          feedback.textContent = option.feedback;
          feedback.classList.add(option.correct ? 'success' : 'error');
        });
        options.append(choice);
      });
      next.textContent = index === section.questions.length - 1 ? 'Start again' : 'Next phrase';
    };
    listen.type = next.type = 'button';
    listen.addEventListener('click', () => speakText(section.questions[index].phrase, audioFeedback));
    next.addEventListener('click', () => {
      index = (index + 1) % section.questions.length;
      renderQuestion();
    });
    renderQuestion();
    card.append(count, prompt, meaning, listen, audioFeedback, options, feedback, next);
    return card;
  };

  const renderGuidedRoleplay = (section) => {
    const card = element('article', 'lesson-content-card easy-activity-card easy-roleplay-card');
    const count = element('p', 'easy-activity-count');
    const ownerLine = element('div', 'easy-owner-line');
    const ownerLabel = element('strong', '', section.teacher);
    const ownerPhrase = element('p');
    const ownerMeaning = element('p', 'translation-line');
    const ownerListen = element('button', 'button easy-secondary-button', 'Listen to shop owner');
    const ownerFeedback = element('p', 'audio-feedback');
    ownerFeedback.setAttribute('aria-live', 'polite');
    ownerLine.append(ownerLabel, ownerPhrase, ownerMeaning, ownerListen, ownerFeedback);
    const guestLabel = element('h3', '', `${section.student}: choose a response`);
    const choices = element('div', 'easy-roleplay-choices');
    const feedback = element('p', 'quiz-feedback');
    feedback.setAttribute('aria-live', 'polite');
    const repeat = element('button', 'button button-primary', 'Repeat aloud');
    const next = element('button', 'button easy-secondary-button', 'Next turn');
    const completion = element('p', 'easy-roleplay-complete');
    completion.setAttribute('role', 'status');
    let index = 0;
    let currentAnswer = null;
    let completed = false;
    const renderTurn = () => {
      const turn = section.turns[index];
      currentAnswer = null;
      count.textContent = `Conversation ${index + 1} of ${section.turns.length}`;
      ownerPhrase.textContent = turn.teacherPhrase;
      ownerMeaning.textContent = turn.teacherMeaningVi;
      ownerFeedback.textContent = '';
      guestLabel.textContent = `${section.student}: choose a response`;
      feedback.textContent = '';
      feedback.className = 'quiz-feedback';
      completion.textContent = '';
      repeat.disabled = true;
      next.disabled = true;
      next.textContent = index === section.turns.length - 1 ? 'Finish conversation' : 'Next turn';
      choices.replaceChildren();
      turn.answers.forEach((answer) => {
        const row = element('div', 'easy-roleplay-choice');
        const choose = element('button', 'easy-roleplay-answer');
        choose.type = 'button';
        choose.append(element('span', '', answer.phrase), element('span', 'translation-line', answer.meaningVi));
        const listen = element('button', 'easy-roleplay-listen', `Listen`);
        listen.type = 'button';
        listen.setAttribute('aria-label', `Listen to ${answer.phrase}`);
        const audioFeedback = element('span', 'easy-visually-hidden');
        audioFeedback.setAttribute('aria-live', 'polite');
        choose.addEventListener('click', () => {
          feedback.className = 'quiz-feedback';
          row.parentElement.querySelectorAll('.easy-roleplay-answer').forEach((button) => {
            button.classList.remove('correct', 'incorrect');
            button.disabled = false;
          });
          choose.classList.add(answer.correct ? 'correct' : 'incorrect');
          feedback.textContent = answer.correct
            ? 'Correct! Now repeat the guest’s response aloud.'
            : 'Try again. Listen to the shop owner and choose a response.';
          feedback.classList.add(answer.correct ? 'success' : 'error');
          if (answer.correct) {
            currentAnswer = answer;
            row.parentElement.querySelectorAll('.easy-roleplay-answer').forEach((button) => {
              button.disabled = true;
            });
            repeat.disabled = false;
          } else {
            currentAnswer = null;
            repeat.disabled = true;
            next.disabled = true;
          }
        });
        listen.addEventListener('click', () => speakText(answer.phrase, audioFeedback));
        row.append(choose, listen, audioFeedback);
        choices.append(row);
      });
    };
    ownerListen.type = repeat.type = next.type = 'button';
    ownerListen.addEventListener('click', () => speakText(section.turns[index].teacherPhrase, ownerFeedback));
    repeat.addEventListener('click', () => {
      if (!currentAnswer) return;
      feedback.textContent = `Your turn — say “${currentAnswer.phrase}” aloud.`;
      feedback.className = 'quiz-feedback';
      next.disabled = false;
    });
    next.addEventListener('click', () => {
      if (completed) {
        index = 0;
        completed = false;
        ownerLine.hidden = false;
        guestLabel.hidden = false;
        repeat.hidden = false;
        renderTurn();
        return;
      }
      if (index === section.turns.length - 1) {
        count.textContent = 'Conversation complete';
        ownerLine.hidden = true;
        guestLabel.hidden = true;
        choices.replaceChildren();
        feedback.textContent = '';
        repeat.hidden = true;
        next.textContent = 'Start again';
        next.disabled = false;
        completed = true;
        completion.textContent = 'Great job! You finished the conversation.';
        return;
      }
      index += 1;
      renderTurn();
    });
    renderTurn();
    card.append(count, ownerLine, guestLabel, choices, feedback, repeat, next, completion);
    return card;
  };

  const renderReview = (section) => {
    const list = element('div', 'lesson-stack');
    section.items.forEach((item, index) => {
      list.append(renderRevealCard(`Review ${index + 1}`, item.question, item.answer, 'Show Answer'));
    });
    return list;
  };

  const sectionRenderers = {
    vocabulary: renderVocabulary,
    expressions: renderExpressions,
    tone: renderTone,
    pronunciation: renderPronunciation,
    grammar: renderGrammar,
    dialogue: renderDialogue,
    multipleChoice: renderMultipleChoice,
    matching: renderMatching,
    ordering: renderOrdering,
    listening: renderListening,
    fillBlank: renderFillBlank,
    speaking: renderSpeaking,
    listenRepeat: renderListenRepeat,
    listenChoose: renderListenChoose,
    guidedRoleplay: renderGuidedRoleplay,
    review: renderReview
  };

  const renderSection = (data, index) => {
    const section = element('section', 'section-block lesson-section');
    section.id = data.id;
    section.setAttribute('aria-labelledby', `${data.id}-title`);
    const heading = element('div', 'section-heading');
    heading.append(element('p', 'kicker', `${String(index + 2).padStart(2, '0')} · ${data.label}`));
    heading.append(element('h2', '', data.title));
    heading.querySelector('h2').id = `${data.id}-title`;
    if (data.description) heading.append(element('p', '', data.description));
    section.append(heading);
    section.append(sectionRenderers[data.type](data));
    return section;
  };

  const renderBreadcrumbs = (course) => {
    const nav = element('nav', 'breadcrumbs');
    nav.setAttribute('aria-label', 'Breadcrumb');
    const crumbs = [
      { label: 'Home', href: '../index.html' },
      { label: 'English Practice Resources', href: '../index.html#lessons' },
      { label: course.title, href: course.href },
      { label: 'Lesson', current: true }
    ];
    crumbs.forEach((crumb, index) => {
      if (index) nav.append(element('span', 'breadcrumb-separator', '›'));
      if (crumb.current) {
        const current = element('span', '', crumb.label);
        current.setAttribute('aria-current', 'page');
        nav.append(current);
      } else {
        const link = element('a', '', crumb.label);
        link.href = crumb.href;
        nav.append(link);
      }
    });
    return nav;
  };

  const renderLessonProgress = (data) => {
    const panel = element('div', 'lesson-progress');
    const score = element('p', '', '');
    score.id = 'lesson-score';
    score.hidden = quizState.total === 0;
    const savedScore = progress.scores[data.id];
    score.textContent = savedScore
      ? `Saved quiz score: ${savedScore.correct} / ${savedScore.total}`
      : `Quiz score: 0 / ${quizState.total} answered`;
    progressNotice = element('p', 'progress-notice');
    progressNotice.setAttribute('role', 'status');
    progressNotice.textContent = storageErrorMessage;
    progressNotice.hidden = !storageErrorMessage;
    const completed = element('p', 'completed-notice');
    completed.textContent = progress.completed.includes(data.id) ? 'Lesson completed.' : '';
    completed.hidden = !progress.completed.includes(data.id);
    const completeButton = element('button', 'button button-primary complete-lesson');
    completeButton.type = 'button';
    completeButton.textContent = progress.completed.includes(data.id) ? 'Lesson completed' : 'Mark lesson complete';
    completeButton.disabled = progress.completed.includes(data.id);
    completeButton.addEventListener('click', () => {
      if (!progress.completed.includes(data.id)) progress.completed.push(data.id);
      saveProgress();
      completeButton.textContent = 'Lesson completed';
      completeButton.disabled = true;
      completed.textContent = 'Lesson completed. Your progress is saved on this device.';
      completed.hidden = false;
    });
    panel.append(score, progressNotice, completed, completeButton);
    return panel;
  };

  const renderLessonNavigation = (navigation) => {
    const section = element('nav', 'lesson-pagination');
    section.setAttribute('aria-label', 'Previous and next lessons');
    const previous = navigation && navigation.previous;
    const next = navigation && navigation.next;
    if (previous) {
      const link = element('a', 'pagination-link previous-link');
      link.href = previous.href;
      link.append(element('span', 'pagination-label', 'Previous Lesson'), element('strong', '', previous.title));
      section.append(link);
    } else {
      section.append(element('span', 'pagination-spacer'));
    }
    if (next && next.href) {
      const link = element('a', 'pagination-link next-link');
      link.href = next.href;
      link.append(element('span', 'pagination-label', next.label || 'Next Lesson'), element('strong', '', next.title));
      section.append(link);
    } else {
      const unavailable = element('div', 'pagination-link next-link next-unavailable');
      unavailable.append(element('span', 'pagination-label', 'Next Lesson'), element('strong', '', next ? next.title : 'Coming soon'));
      section.append(unavailable);
    }
    return section;
  };

  const appendCafeRoleplay = (data) => {
    if (data.id !== 'english-conversation-beginner-01') return;
    const template = document.getElementById('cafe-roleplay-template');
    if (!template) {
      console.error('The café role-play template is missing from the lesson page.');
      lessonRoot.append(element('p', 'cafe-game-error', 'The speaking game could not be loaded. Please reload this lesson.'));
      return;
    }

    lessonRoot.append(template.content.cloneNode(true));
    const gameScript = document.createElement('script');
    gameScript.src = '../assets/cafe-roleplay.js';
    gameScript.onerror = () => {
      console.error('Unable to load the café role-play script.');
      const notice = lessonRoot.querySelector('[data-roleplay-error]');
      if (notice) {
        notice.textContent = 'The speaking game could not be loaded. Please reload this lesson.';
        notice.hidden = false;
      }
    };
    document.body.append(gameScript);
  };

  const renderLesson = (data) => {
    if (!data || !data.title || !data.introduction || !Array.isArray(data.sections)) {
      throw new Error('Lesson data is missing its title, introduction, or sections.');
    }
    if (data.course) readProgress();
    const exerciseCount = data.sections.reduce((total, section) => {
      if (section.type === 'multipleChoice' || section.type === 'fillBlank') return total + section.items.length;
      if (section.type === 'listening') return total + section.questions.length;
      if (section.type === 'matching' || section.type === 'ordering') return total + 1;
      return total;
    }, 0);
    quizState = data.course ? { lessonId: data.id, correct: 0, answered: 0, total: exerciseCount } : null;
    const hero = element('section', 'hero');
    hero.setAttribute('aria-labelledby', 'lesson-title');
    const heroInner = element('div', 'hero-inner');
    heroInner.append(element('div', 'eyebrow', `${data.category} · ${data.duration}`));
    const title = element('h1');
    title.id = 'lesson-title';
    title.textContent = data.title;
    heroInner.append(title, element('p', 'hero-lede', data.summary));
    hero.append(heroInner);

    const layout = element('div', 'lesson-layout');
    const nav = element('nav', 'lesson-nav');
    nav.setAttribute('aria-label', 'Lesson sections');
    nav.append(element('p', 'nav-label', 'In this lesson'));
    const content = element('article', 'lesson-content');
    const sections = [renderIntro(data)];
    data.sections.forEach((section, index) => {
      if (!sectionRenderers[section.type]) throw new Error(`Unsupported lesson section type: ${section.type}`);
      sections.push(renderSection(section, index));
    });
    sections.forEach((section, index) => {
      const link = element('a');
      link.href = `#${section.id}`;
      link.append(document.createTextNode(`${String(index + 1).padStart(2, '0')} `), element('span', '', index === 0 ? 'Introduction' : data.sections[index - 1].label));
      nav.append(link);
      content.append(section);
    });
    if (data.course) {
      if (data.homework) {
        const homework = element('aside', 'lesson-callout homework-card');
        homework.append(element('h3', '', 'Homework'));
        homework.append(element('p', '', data.homework.prompt));
        if (data.homework.steps && data.homework.steps.length) {
          const list = element('ul');
          data.homework.steps.forEach((step) => list.append(element('li', '', step)));
          homework.append(list);
        }
        content.append(homework);
      }
      const progressSection = element('section', 'section-block lesson-section');
      progressSection.id = 'lesson-progress-section';
      progressSection.append(element('p', 'kicker', 'LESSON PROGRESS'), element('h2', '', 'A quick review of your practice'));
      progressSection.append(renderLessonProgress(data));
      progressSection.append(renderLessonNavigation(data.navigation));
      content.append(progressSection);
    }
    layout.append(nav, content);
    if (data.course) {
      const saved = progress.lastVisited;
      const savedTopic = progress.lastVisitedTopic;
      progress.lastVisited = data.id;
      progress.lastVisitedTopic = topic;
      progress.lastVisitedTitle = data.title;
      if (saved !== data.id || savedTopic !== topic) saveProgress();
      const breadcrumbs = renderBreadcrumbs(data.course);
      lessonRoot.replaceChildren(breadcrumbs, hero, layout);
      appendCafeRoleplay(data);
    } else {
      lessonRoot.replaceChildren(hero, layout);
    }
    document.title = `${data.title} | TeeTalkEnglish`;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = data.summary;
  };

  if (!topic || !/^[a-z0-9-]+$/.test(topic)) {
    lessonRoot.replaceChildren(element('p', 'lesson-error', 'Choose a lesson from the Common Conversations page.'));
  } else {
    fetch(`data/${encodeURIComponent(topic)}.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`Lesson file returned ${response.status}.`);
        return response.json();
      })
      .then(renderLesson)
      .catch((error) => {
        console.error('Unable to load lesson:', error);
        lessonRoot.replaceChildren(element('p', 'lesson-error', 'This lesson could not be loaded. Please return to Common Conversations and try again.'));
      });
  }
})();
