const vocabulary = [
  { word: 'Down Under', meaning: 'Nước Úc (cách gọi thân mật)', icon: '🇦🇺', example: 'I want to travel Down Under.' },
  { word: 'Summer', meaning: 'Mùa hè', icon: '☀️', example: 'Christmas happens during summer in Australia.' },
  { word: 'Barbecue', meaning: 'Tiệc nướng ngoài trời', icon: '🍖', example: 'We are having a barbecue in the backyard.' },
  { word: 'Prawns', meaning: 'Tôm', icon: '🦐', example: 'We are having prawns for dinner.' },
  { word: 'Seafood', meaning: 'Hải sản', icon: '🐟', example: 'Some families enjoy seafood at Christmas.' },
  { word: 'Beach', meaning: 'Bãi biển', icon: '🏖️', example: 'We went to the beach on Christmas Day.' },
  { word: 'Backyard', meaning: 'Sân sau', icon: '🏡', example: 'Our family ate lunch in the backyard.' },
  { word: 'Festive', meaning: 'Mang không khí lễ hội', icon: '🎉', example: 'The garden looks festive with lights.' },
  { word: 'Celebration', meaning: 'Sự ăn mừng', icon: '🎊', example: 'Christmas is a special celebration for them.' },
  { word: 'Tradition', meaning: 'Truyền thống', icon: '🎄', example: 'Sharing lunch is a family tradition.' },
  { word: 'Gathering', meaning: 'Buổi tụ họp', icon: '👨‍👩‍👧‍👦', example: 'We had a family gathering on Sunday.' },
  { word: 'Gift-giving', meaning: 'Việc tặng quà', icon: '🎁', example: 'Gift-giving is part of their celebration.' },
  { word: 'Hum', meaning: 'Tiếng vo ve, âm thanh rì rì', icon: '🔉', example: 'I can hear the hum of insects.' },
  { word: 'Cicadas', meaning: 'Ve sầu', icon: '🪲', example: 'Cicadas sing during summer.' },
  { word: 'Neighbourhood', meaning: 'Khu dân cư', icon: '🏘️', example: 'My neighbourhood looks beautiful.' },
  { word: 'Glowing', meaning: 'Toả sáng, rực sáng', icon: '✨', example: 'The houses are glowing with lights.' },
  { word: 'Festive season', meaning: 'Mùa lễ hội', icon: '🎄', example: 'I love the festive season.' },
  { word: 'Seasonal', meaning: 'Theo mùa', icon: '🥭', example: 'Mangoes are seasonal fruits.' },
  { word: 'Ham', meaning: 'Thịt đùi heo muối/xông khói', icon: '🍖', example: 'We eat ham at Christmas.' },
  { word: 'Pavlova', meaning: 'Bánh tráng miệng làm từ lòng trắng trứng và đường', icon: '🍰', example: 'Pavlova is a popular Australian Christmas dessert.' }
];

const aussieWords = [
  { word: 'Barbie', meaning: 'Tiệc nướng ngoài trời', equivalent: 'Barbecue', icon: '🔥', example: 'We’re having a barbie in the backyard this arvo.' },
  { word: 'Arvo', meaning: 'Buổi chiều', equivalent: 'Afternoon', icon: '🌤️', example: 'Let’s meet this arvo.' },
  { word: 'Esky', meaning: 'Thùng giữ lạnh', equivalent: 'Portable cooler', icon: '🧊', example: 'Put the cold drinks in the esky.' },
  { word: 'Thongs', meaning: 'Dép xỏ ngón', equivalent: 'Flip-flops', icon: '🩴', example: 'I wore my thongs to the beach.' },
  { word: 'Mate', meaning: 'Bạn (thân mật)', equivalent: 'Friend', icon: '🧑‍🤝‍🧑', example: 'Thanks for your help, mate.' }
];

const questions = [
  {
    question: 'What season is it in Australia during Christmas?',
    options: ['Summer', 'Winter', 'Autumn'],
    answer: 0,
    explanation: 'Australia is in the Southern Hemisphere, where December is in summer.'
  },
  {
    question: 'What activities might Australian families enjoy at Christmas?',
    options: ['Outdoor gatherings, a barbecue, or time at the beach', 'Building snowmen together', 'Ice skating on frozen lakes'],
    answer: 0,
    explanation: 'Outdoor gatherings, barbecues, and beach visits are common possibilities in warm weather; families celebrate in different ways.'
  },
  {
    question: 'What food might be associated with an Australian Christmas meal?',
    options: ['Seafood such as prawns', 'Only hot soup', 'No shared meals'],
    answer: 0,
    explanation: 'Some Australian Christmas meals include seafood such as prawns, though menus vary between families.'
  },
  {
    question: 'Where might people spend Christmas Day in Australia?',
    options: ['At home, in a backyard, or at the beach', 'Only in a ski lodge', 'Only at a restaurant'],
    answer: 0,
    explanation: 'People may celebrate at home, outdoors, or at the beach. There is no single place where everyone celebrates.'
  },
  {
    question: 'What is one difference between Christmas in Australia and a typical European winter Christmas?',
    options: ['Christmas falls during summer in Australia', 'Christmas is celebrated in July in Australia', 'Australia does not celebrate Christmas'],
    answer: 0,
    explanation: 'The seasons are opposite: December is summer in Australia, while it is winter in much of Europe.'
  }
];

const fillItems = [
  { sentence: 'December is in ', answer: 'Summer', end: ' in Australia.' },
  { sentence: 'Some families cook a ', answer: 'Barbecue', end: ' outdoors.' },
  { sentence: 'Prawns are a type of ', answer: 'Seafood', end: '.' },
  { sentence: 'People may spend Christmas Day at the ', answer: 'Beach', end: '.' },
  { sentence: 'Sharing a meal can be a family ', answer: 'Tradition', end: '.' }
];

const shadowingLines = [
  'Christmas in Australia comes during the summer.',
  'Some families enjoy a barbecue in the backyard.',
  'We might have seafood, including prawns.',
  'Would you like to spend Christmas at the beach?',
  'Thank you for inviting us to celebrate with you.'
];

const vocabContainer = document.getElementById('vocabulary-cards');
function createVocabularyCard(item, isAussieTerm = false) {
  const card = document.createElement('article');
  card.className = `vocabulary-card${isAussieTerm ? ' aussie-vocabulary-card' : ''}`;
  card.innerHTML = `
    <div class="vocabulary-art" aria-hidden="true">${item.icon}</div>
    <h3>${item.word}</h3>
    ${item.equivalent ? `<p class="aussie-equivalent">${item.word} = ${item.equivalent}</p>` : ''}
    <p class="vocabulary-example">${item.example}</p>
    <p class="vocabulary-meaning" hidden>${item.meaning}</p>
    <button class="button button-dark reveal-meaning" type="button" aria-expanded="false">Reveal Vietnamese</button>
    <button class="button exercise-reset pronounce-word" type="button" data-word="${item.word}" aria-label="Hear ${item.word} pronounced">Hear pronunciation</button>
  `;
  return card;
}
vocabulary.forEach((item) => vocabContainer.append(createVocabularyCard(item)));

const aussieContainer = document.getElementById('aussie-cards');
aussieWords.forEach((item) => aussieContainer.append(createVocabularyCard(item, true)));

const speechStatus = document.getElementById('speech-status');
function speak(text, statusElement) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    statusElement.textContent = 'Speech playback is not available in this browser.';
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-AU';
  utterance.onstart = () => { statusElement.textContent = `Playing: “${text}”`; };
  utterance.onend = () => { statusElement.textContent = ''; };
  utterance.onerror = () => { statusElement.textContent = 'Speech playback could not be completed.'; };
  window.speechSynthesis.speak(utterance);
}

vocabContainer.addEventListener('click', (event) => {
  const revealButton = event.target.closest('.reveal-meaning');
  if (revealButton) {
    const meaning = revealButton.parentElement.querySelector('.vocabulary-meaning');
    meaning.hidden = !meaning.hidden;
    revealButton.textContent = meaning.hidden ? 'Reveal Vietnamese' : 'Hide Vietnamese';
    revealButton.setAttribute('aria-expanded', String(!meaning.hidden));
    return;
  }
  const pronounceButton = event.target.closest('.pronounce-word');
  if (pronounceButton) speak(pronounceButton.dataset.word, speechStatus);
});
aussieContainer.addEventListener('click', (event) => {
  const revealButton = event.target.closest('.reveal-meaning');
  if (revealButton) {
    const meaning = revealButton.parentElement.querySelector('.vocabulary-meaning');
    meaning.hidden = !meaning.hidden;
    revealButton.textContent = meaning.hidden ? 'Reveal Vietnamese' : 'Hide Vietnamese';
    revealButton.setAttribute('aria-expanded', String(!meaning.hidden));
    return;
  }
  const pronounceButton = event.target.closest('.pronounce-word');
  if (pronounceButton) speak(pronounceButton.dataset.word, speechStatus);
});

const conversationLines = document.getElementById('conversation-lines');
const conversationAudioStatus = document.getElementById('conversation-audio-status');
const glossaryPanel = document.getElementById('conversation-glossary');
let activeDialogueTurn = null;

function stopDialogueAudio() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  if (activeDialogueTurn) activeDialogueTurn.classList.remove('is-speaking');
  activeDialogueTurn = null;
}

document.querySelectorAll('[data-dialogue-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    stopDialogueAudio();
    const speaker = button.dataset.dialogueFilter;
    conversationLines.querySelectorAll('.dialogue-turn').forEach((turn) => {
      turn.hidden = speaker !== 'all' && turn.dataset.speaker !== speaker;
    });
    document.querySelectorAll('[data-dialogue-filter]').forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle('active', selected);
      filterButton.setAttribute('aria-pressed', String(selected));
    });
  });
});

const dialogueVisibility = document.getElementById('dialogue-visibility');
dialogueVisibility.addEventListener('click', () => {
  conversationLines.hidden = !conversationLines.hidden;
  dialogueVisibility.textContent = conversationLines.hidden ? 'Show dialogue' : 'Hide dialogue';
  dialogueVisibility.setAttribute('aria-expanded', String(!conversationLines.hidden));
  if (conversationLines.hidden) stopDialogueAudio();
});

document.getElementById('everyday-conversation').addEventListener('click', (event) => {
  const vocabularyButton = event.target.closest('.dialogue-vocab');
  if (vocabularyButton) {
    document.getElementById('conversation-glossary-term').textContent = vocabularyButton.textContent;
    document.getElementById('conversation-glossary-meaning').textContent = vocabularyButton.dataset.meaning;
    document.getElementById('conversation-glossary-explanation').textContent = vocabularyButton.dataset.explanation;
    glossaryPanel.hidden = false;
    return;
  }

  const audioButton = event.target.closest('.dialogue-audio');
  if (!audioButton) return;
  stopDialogueAudio();
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    conversationAudioStatus.textContent = 'Speech playback is not available in this browser. Read the line aloud with your partner.';
    return;
  }
  const turn = audioButton.closest('.dialogue-turn');
  const speaker = turn.dataset.speaker;
  const utterance = new SpeechSynthesisUtterance(audioButton.dataset.line);
  utterance.lang = 'en-AU';
  utterance.onstart = () => {
    activeDialogueTurn = turn;
    turn.classList.add('is-speaking');
    conversationAudioStatus.textContent = `${speaker} is speaking. Repeat the sentence aloud.`;
  };
  utterance.onend = () => {
    turn.classList.remove('is-speaking');
    if (activeDialogueTurn === turn) activeDialogueTurn = null;
    conversationAudioStatus.textContent = 'Now repeat the sentence aloud.';
  };
  utterance.onerror = () => {
    turn.classList.remove('is-speaking');
    if (activeDialogueTurn === turn) activeDialogueTurn = null;
    conversationAudioStatus.textContent = 'Audio playback could not be completed. Read the line aloud with your partner.';
  };
  window.speechSynthesis.speak(utterance);
});

const quizForm = document.getElementById('listening-quiz');
const quizContainer = document.getElementById('quiz-questions');
const quizResult = document.getElementById('quiz-result');
questions.forEach((item, questionIndex) => {
  const fieldset = document.createElement('fieldset');
  fieldset.className = 'quiz-question';
  const choices = item.options.map((option, optionIndex) => `
    <label class="quiz-choice" data-choice="${optionIndex}">
      <input type="radio" name="question-${questionIndex}" value="${optionIndex}">
      <span>${option}</span>
    </label>
  `).join('');
  fieldset.innerHTML = `<legend>${questionIndex + 1}. ${item.question}</legend><div class="quiz-choices">${choices}</div><p class="quiz-explanation" hidden></p>`;
  quizContainer.append(fieldset);
});

quizForm.addEventListener('submit', (event) => {
  event.preventDefault();
  let score = 0;
  let unanswered = false;
  [...quizContainer.querySelectorAll('.quiz-question')].forEach((fieldset, index) => {
    const selected = fieldset.querySelector('input:checked');
    const explanation = fieldset.querySelector('.quiz-explanation');
    if (!selected) unanswered = true;
    if (selected && Number(selected.value) === questions[index].answer) score += 1;
    fieldset.querySelectorAll('.quiz-choice').forEach((choice) => {
      const optionIndex = Number(choice.dataset.choice);
      choice.classList.toggle('is-correct', optionIndex === questions[index].answer);
      choice.classList.toggle('is-incorrect', Boolean(selected) && optionIndex === Number(selected.value) && optionIndex !== questions[index].answer);
    });
    explanation.textContent = questions[index].explanation;
    explanation.hidden = false;
  });
  quizResult.textContent = unanswered
    ? `You scored ${score} out of ${questions.length}. Review the explanations, then try the unanswered questions again.`
    : `Your score: ${score} out of ${questions.length}.`;
  quizResult.classList.toggle('error', unanswered);
});

quizForm.addEventListener('reset', () => {
  window.setTimeout(() => {
    quizContainer.querySelectorAll('.quiz-choice').forEach((choice) => choice.classList.remove('is-correct', 'is-incorrect'));
    quizContainer.querySelectorAll('.quiz-explanation').forEach((explanation) => { explanation.hidden = true; });
    quizResult.textContent = '';
    quizResult.classList.remove('error');
  });
});

const fillForm = document.getElementById('fill-blank-exercise');
const fillContainer = document.getElementById('fill-sentences');
const fillResult = document.getElementById('fill-result');
fillItems.forEach((item, index) => {
  const row = document.createElement('div');
  row.className = 'fill-sentence';
  row.innerHTML = `
    <span>${index + 1}.</span>
    <label for="fill-answer-${index}">${item.sentence}<strong>_____</strong>${item.end}</label>
    <input id="fill-answer-${index}" class="fill-input" name="answer-${index}" list="christmas-word-bank" autocomplete="off" aria-label="Answer for sentence ${index + 1}">
    <p class="fill-correction" hidden></p>
  `;
  fillContainer.append(row);
});
const wordList = document.createElement('datalist');
wordList.id = 'christmas-word-bank';
['Barbecue', 'Summer', 'Seafood', 'Beach', 'Tradition'].forEach((word) => {
  const option = document.createElement('option');
  option.value = word;
  wordList.append(option);
});
fillContainer.append(wordList);

fillForm.addEventListener('submit', (event) => {
  event.preventDefault();
  let correctCount = 0;
  fillItems.forEach((item, index) => {
    const input = document.getElementById(`fill-answer-${index}`);
    const correction = input.parentElement.querySelector('.fill-correction');
    const isCorrect = input.value.trim().toLocaleLowerCase() === item.answer.toLocaleLowerCase();
    if (isCorrect) correctCount += 1;
    input.classList.toggle('correct', isCorrect);
    input.classList.toggle('incorrect', !isCorrect);
    correction.hidden = isCorrect;
    correction.textContent = isCorrect ? '' : `Correction: ${item.answer}`;
  });
  fillResult.textContent = `You got ${correctCount} out of ${fillItems.length} correct.`;
  fillResult.classList.remove('error');
});

fillForm.addEventListener('reset', () => {
  window.setTimeout(() => {
    fillContainer.querySelectorAll('.fill-input').forEach((input) => input.classList.remove('correct', 'incorrect'));
    fillContainer.querySelectorAll('.fill-correction').forEach((correction) => { correction.hidden = true; });
    fillResult.textContent = '';
    fillResult.classList.remove('error');
  });
});

document.querySelectorAll('.starter-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    const panel = button.nextElementSibling;
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
    button.textContent = panel.hidden ? 'Show useful language' : 'Hide useful language';
  });
});

const roleModes = {
  guest: {
    title: 'Role A: You Are the Guest',
    character: [
      'You are Vietnamese and recently moved to Australia with your husband.',
      'You work at a local meat-processing plant.',
      'This is your first Australian Christmas, and you are unfamiliar with local traditions.',
      'You want to make friends with your coworkers and are interested in trying Australian Christmas food.'
    ],
    mission: 'Your coworker invites you and your husband to a Christmas barbecue. Respond naturally and find out more about the celebration.',
    objectives: [
      'Respond politely to the invitation.',
      'Ask where the barbecue will take place.',
      'Ask what time you should arrive.',
      'Ask what food will be served.',
      'Ask whether you should bring something.',
      'Explain that this will be your first Australian Christmas.',
      'Thank your coworker for the invitation.'
    ],
    expressions: [
      { phrase: 'That sounds lovely!', translation: 'Nghe tuyệt quá!' },
      { phrase: "We'd love to come.", translation: 'Vợ chồng tôi rất vui được đến.' },
      { phrase: 'What time should we arrive?', translation: 'Chúng tôi nên đến lúc mấy giờ?' },
      { phrase: 'What kind of food are you preparing?', translation: 'Bạn đang chuẩn bị những món ăn gì?' },
      { phrase: 'Would you like us to bring anything?', translation: 'Bạn có muốn chúng tôi mang theo món gì không?' },
      { phrase: 'This will be our first Christmas in Australia.', translation: 'Đây sẽ là Giáng sinh đầu tiên của chúng tôi ở Úc.' },
      { phrase: "I've never tried pavlova before!", translation: 'Trước đây tôi chưa từng thử bánh pavlova!' },
      { phrase: 'Thanks so much for inviting us.', translation: 'Cảm ơn bạn rất nhiều vì đã mời chúng tôi.' }
    ],
    opening: "Hey! We're having a Christmas barbecue at our place this Sunday. Would you and your husband like to come?",
    responseLabel: 'Your reply',
    responsePrompt: 'Respond naturally. Try to ask the questions you need and share that this is your first Australian Christmas.',
    followupPrompt: 'Your coworker asks a follow-up question. Reply in your own words.'
  },
  coworker: {
    title: 'Role B: You Are the Coworker',
    character: [
      'You are Australian and work at the same meat-processing plant as your coworker.',
      'You enjoy Christmas and hosting family gatherings.',
      'You are organising a Christmas barbecue at your home.',
      'You want your Vietnamese coworker and her husband to feel welcome.',
      'You enjoy Australian summer food, including prawns, ham, salads, and pavlova.'
    ],
    mission: 'Invite your Vietnamese coworker and her husband. Make them feel comfortable and explain what to expect.',
    eventDetails: [
      ['Event', 'Christmas barbecue'],
      ['Day', 'Sunday, December 20'],
      ['Arrival', '12:00 PM'],
      ['Location', 'Your backyard'],
      ['Guests', 'Coworkers, friends, and family'],
      ['Food', 'Grilled prawns, sausages, ham, salads, and pavlova'],
      ['Drinks', 'Soft drinks, juice, and cold water'],
      ['What guests can bring', 'A dessert or drinks, but it is optional'],
      ['Activities', 'Eating, chatting, Christmas music, and backyard games']
    ],
    objectives: [
      'Start a friendly conversation.',
      'Invite your coworker and her husband.',
      'Explain when and where the barbecue will happen.',
      'Describe the food and drinks.',
      'Explain what they can bring.',
      'Talk about Australian Christmas traditions.',
      'Ask whether they have experienced Christmas in Australia before.',
      'End the conversation warmly.'
    ],
    expressions: [
      { phrase: 'Hey! Do you have any plans for Christmas?', translation: 'Này! Bạn có kế hoạch gì cho Giáng sinh chưa?' },
      { phrase: "We're having a Christmas barbecue at our place this Sunday.", translation: 'Chủ nhật này chúng tôi tổ chức tiệc nướng BBQ Giáng sinh ở nhà.' },
      { phrase: "We'd love for you and your husband to join us.", translation: 'Chúng tôi rất vui nếu bạn và chồng cùng tham gia.' },
      { phrase: 'Come around at midday.', translation: 'Hãy đến vào buổi trưa nhé.' },
      { phrase: "We'll have plenty of food.", translation: 'Chúng tôi sẽ chuẩn bị thật nhiều món ăn.' },
      { phrase: "We're making grilled prawns, sausages and fresh salads.", translation: 'Chúng tôi sẽ nướng tôm, xúc xích và làm salad tươi.' },
      { phrase: 'You have to try the pavlova!', translation: 'Bạn nhất định phải thử bánh pavlova!' },
      { phrase: "You don't need to bring anything, but a dessert would be lovely.", translation: 'Bạn không cần mang gì, nhưng nếu mang món tráng miệng thì sẽ rất tuyệt.' },
      { phrase: "Don't worry about it. Just bring yourselves!", translation: 'Đừng lo nhé. Hai bạn chỉ cần đến là được!' },
      { phrase: "We're looking forward to seeing you both!", translation: 'Chúng tôi rất mong được gặp cả hai bạn!' }
    ],
    openingCue: 'Start with a friendly question about Christmas plans, then invite your coworker and her husband.',
    responseLabel: 'Your next line',
    responsePrompt: 'Speak or type your own line. Explain the event naturally, and avoid reading a full script.',
    followupPrompt: 'Ask your guest a follow-up question, then respond naturally to their answer.'
  }
};
const rolePractice = document.getElementById('roleplay-practice');
const followupQuestions = [
  'Have you ever tried Australian prawns?',
  'What do you usually eat at Christmas in Vietnam?',
  'Do you celebrate Christmas with your family?',
  'Would you like to try playing backyard cricket?',
  'Have you ever experienced a summer Christmas?'
];
let activeRole = 'guest';
let followupIndex = 0;

function showRole(mode) {
  activeRole = mode;
  followupIndex = 0;
  const role = roleModes[mode];
  rolePractice.innerHTML = `
    <div class="roleplay-layout">
      <article class="roleplay-role-card">
        <p class="kicker">YOUR ROLE</p>
        <h3>${role.title}</h3>
        <h4>Your character</h4>
        <ul class="roleplay-list">${role.character.map((detail) => `<li>${detail}</li>`).join('')}</ul>
        ${role.eventDetails ? `<h4>Event details</h4><dl class="roleplay-event-details">${role.eventDetails.map(([label, detail]) => `<div><dt>${label}</dt><dd>${detail}</dd></div>`).join('')}</dl>` : ''}
        <h4>Your mission</h4>
        <p>${role.mission}</p>
        <h4>Things you need to do</h4>
        <ol class="roleplay-list">${role.objectives.map((objective) => `<li>${objective}</li>`).join('')}</ol>
        <h4>Useful expressions <span class="roleplay-help-note">Vietnamese help is optional</span></h4>
        <ul class="roleplay-expressions">${role.expressions.map((expression) => `
          <li>
            <q>${expression.phrase}</q>
            <button type="button" class="translation-help" aria-expanded="false">Show Vietnamese help</button>
            <p class="roleplay-translation" hidden>${expression.translation}</p>
          </li>
        `).join('')}</ul>
      </article>
      <div class="roleplay-activity">
        <section class="roleplay-conversation" aria-labelledby="roleplay-chat-title">
          <p class="kicker">PRACTISE YOUR CONVERSATION</p>
          <h4 id="roleplay-chat-title">Start the conversation</h4>
          <p class="roleplay-prompt">${role.responsePrompt}</p>
          <div class="roleplay-chat" aria-live="polite">
            ${role.opening
              ? `<div class="roleplay-chat-message roleplay-message--other"><strong>Coworker</strong><p>${role.opening}</p></div>`
              : `<p class="roleplay-opening-cue">${role.openingCue}</p>`}
          </div>
          <label for="roleplay-response">${role.responseLabel}</label>
          <textarea id="roleplay-response" placeholder="Create your own sentence..."></textarea>
          <div class="roleplay-actions">
            <button class="button button-dark" type="button" data-roleplay-submit>Practise response</button>
            <button class="button exercise-reset" type="button" data-roleplay-spoken>I've practised aloud</button>
          </div>
          <p id="roleplay-status" class="roleplay-status" role="status" aria-live="polite"></p>
        </section>
        <section id="roleplay-followup" class="roleplay-followup" aria-labelledby="followup-title" hidden>
          <p class="kicker">ADDITIONAL CHALLENGE</p>
          <h4 id="followup-title">Keep the conversation going</h4>
          <p>${role.followupPrompt}</p>
          <blockquote id="followup-question" class="followup-question"></blockquote>
          <button class="button exercise-reset" type="button" data-followup-next>Another follow-up question</button>
        </section>
        <button class="role-switch-button" type="button" data-role-switch>Switch roles and repeat</button>
      </div>
    </div>
  `;
  renderFollowupQuestion();
  document.querySelectorAll('[data-role-mode]').forEach((button) => {
    const active = button.dataset.roleMode === mode;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function renderFollowupQuestion() {
  const prompt = rolePractice.querySelector('#followup-question');
  if (!prompt) return;
  const label = activeRole === 'guest' ? 'Your coworker asks' : 'Ask your guest';
  prompt.textContent = `${label}: “${followupQuestions[followupIndex]}”`;
}

rolePractice.addEventListener('click', (event) => {
  const helpButton = event.target.closest('.translation-help');
  if (helpButton) {
    const translation = helpButton.nextElementSibling;
    translation.hidden = !translation.hidden;
    helpButton.textContent = translation.hidden ? 'Show Vietnamese help' : 'Hide Vietnamese help';
    helpButton.setAttribute('aria-expanded', String(!translation.hidden));
    return;
  }

  if (event.target.closest('[data-roleplay-submit]')) {
    const responseField = rolePractice.querySelector('#roleplay-response');
    const response = responseField.value.trim();
    const status = rolePractice.querySelector('#roleplay-status');
    if (!response) {
      status.textContent = 'Type your own line, or practise it aloud, before continuing.';
      responseField.focus();
      return;
    }
    const message = document.createElement('div');
    message.className = 'roleplay-chat-message roleplay-message--student';
    const speaker = document.createElement('strong');
    speaker.textContent = activeRole === 'guest' ? 'You — Guest' : 'You — Coworker';
    const line = document.createElement('p');
    line.textContent = response;
    message.append(speaker, line);
    rolePractice.querySelector('.roleplay-chat').append(message);
    responseField.value = '';
    rolePractice.querySelector('#roleplay-followup').hidden = false;
    status.textContent = 'Response added. Keep the conversation going with a follow-up question.';
    return;
  }

  if (event.target.closest('[data-roleplay-spoken]')) {
    rolePractice.querySelector('#roleplay-followup').hidden = false;
    rolePractice.querySelector('#roleplay-status').textContent = 'Great. Now continue with an unexpected follow-up question.';
    return;
  }

  if (event.target.closest('[data-followup-next]')) {
    followupIndex = (followupIndex + 1) % followupQuestions.length;
    renderFollowupQuestion();
    return;
  }

  if (event.target.closest('[data-role-switch]')) {
    showRole(activeRole === 'guest' ? 'coworker' : 'guest');
  }
});

document.querySelectorAll('[data-role-mode]').forEach((button) => {
  button.addEventListener('click', () => showRole(button.dataset.roleMode));
});
showRole('guest');

document.querySelectorAll('.expression-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    const note = button.nextElementSibling;
    note.hidden = !note.hidden;
    button.setAttribute('aria-expanded', String(!note.hidden));
  });
});

const shadowingContainer = document.getElementById('shadowing-sentences');
shadowingLines.forEach((line, index) => {
  const row = document.createElement('div');
  row.className = 'shadowing-item';
  row.innerHTML = `
    <span class="shadowing-number">${String(index + 1).padStart(2, '0')}</span>
    <p>${line}</p>
    <button class="button button-dark shadowing-play" type="button" data-line="${line}" aria-label="Listen to sentence ${index + 1}">Listen</button>
  `;
  shadowingContainer.append(row);
});
const recordingStatus = document.getElementById('recording-status');
const shadowingStatus = document.getElementById('shadowing-status');
shadowingContainer.addEventListener('click', (event) => {
  const button = event.target.closest('.shadowing-play');
  if (button) speak(button.dataset.line, shadowingStatus);
});

let mediaRecorder;
let recordingStream;
let recordedChunks = [];
let currentRecordingUrl;
let recordingFailed = false;
const recordButton = document.getElementById('record-button');
const stopButton = document.getElementById('stop-recording');
const playback = document.getElementById('recording-playback');
const canRecord = Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
if (!canRecord) {
  recordButton.disabled = true;
  recordingStatus.textContent = 'Voice recording is not supported in this browser or page context. You can still practise aloud.';
}

recordButton.addEventListener('click', async () => {
  if (!canRecord) return;
  try {
    recordingStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recordedChunks = [];
    recordingFailed = false;
    mediaRecorder = new MediaRecorder(recordingStream);
    mediaRecorder.addEventListener('dataavailable', (event) => {
      if (event.data.size > 0) recordedChunks.push(event.data);
    });
    mediaRecorder.addEventListener('stop', () => {
      if (recordingFailed) {
        recordingStream.getTracks().forEach((track) => track.stop());
        recordButton.disabled = false;
        stopButton.disabled = true;
        return;
      }
      if (currentRecordingUrl) URL.revokeObjectURL(currentRecordingUrl);
      const recordingType = (recordedChunks[0] && recordedChunks[0].type) || mediaRecorder.mimeType || 'audio/webm';
      currentRecordingUrl = URL.createObjectURL(new Blob(recordedChunks, { type: recordingType }));
      playback.src = currentRecordingUrl;
      playback.hidden = false;
      recordingStatus.textContent = 'Recording ready. Use the audio controls to listen to yourself.';
      recordingStream.getTracks().forEach((track) => track.stop());
      recordButton.disabled = false;
      stopButton.disabled = true;
    });
    mediaRecorder.addEventListener('error', () => {
      recordingFailed = true;
      recordingStatus.textContent = 'The browser could not finish recording. Please try again or practise aloud.';
      recordingStream.getTracks().forEach((track) => track.stop());
      recordButton.disabled = false;
      stopButton.disabled = true;
    });
    mediaRecorder.start();
    recordButton.disabled = true;
    stopButton.disabled = false;
    recordingStatus.textContent = 'Recording… Speak one or more practice sentences.';
  } catch (error) {
    recordingStatus.textContent = error.name === 'NotAllowedError'
      ? 'Microphone access was not allowed. You can grant permission in your browser settings or practise aloud without recording.'
      : 'The microphone could not be started. Check that it is connected and available, then try again.';
  }
});

stopButton.addEventListener('click', () => {
  if (mediaRecorder && mediaRecorder.state === 'recording') mediaRecorder.stop();
});

window.addEventListener('beforeunload', () => {
  if (recordingStream) recordingStream.getTracks().forEach((track) => track.stop());
  if (currentRecordingUrl) URL.revokeObjectURL(currentRecordingUrl);
});
