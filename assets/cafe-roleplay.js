(() => {
  const sessionKey = 'teetalk-cafe-roleplay-session-v1';
  const scenarios = {
    coffee: {
      title: 'Ordering a Coffee',
      budget: 10,
      mission: [
        { drink: 'iced-coffee', quantity: 1, size: 'Large', sugar: 'No sugar', display: '1 iced coffee — large, no sugar' },
        { drink: 'bottled-water', quantity: 1, display: '1 bottle of water' }
      ]
    },
    'two-people': {
      title: 'Ordering for Two People',
      budget: 15,
      mission: [
        { drink: 'hot-chocolate', quantity: 1, size: 'Medium', milk: 'Extra milk', display: '1 hot chocolate — medium, extra milk' },
        { drink: 'iced-tea', quantity: 1, size: 'Large', ice: 'No ice', display: '1 iced tea — large, no ice' }
      ]
    },
    special: {
      title: 'A Special Drink Request',
      budget: 18,
      mission: [
        { drink: 'strawberry-smoothie', quantity: 1, size: 'Large', sugar: 'No sugar', yogurt: true, display: '1 strawberry smoothie — large, no added sugar, extra yogurt' },
        { drink: 'orange-juice', quantity: 1, size: 'Small', display: '1 small orange juice' }
      ]
    }
  };

  const drinks = [
    { id: 'iced-coffee', name: 'Iced Coffee', category: 'Coffee', vessel: 'glass', color: '#79482f', prices: { Small: 3.25, Medium: 4, Large: 4.75 } },
    { id: 'hot-coffee', name: 'Hot Coffee', category: 'Coffee', vessel: 'mug', color: '#805033', prices: { Small: 2.75, Medium: 3.25, Large: 3.75 } },
    { id: 'iced-latte', name: 'Iced Latte', category: 'Coffee', vessel: 'glass', color: '#c69a70', prices: { Small: 3.75, Medium: 4.5, Large: 5.25 } },
    { id: 'iced-tea', name: 'Iced Tea', category: 'Tea', vessel: 'glass', color: '#d58a32', prices: { Small: 2.75, Medium: 3.25, Large: 3.75 } },
    { id: 'hot-tea', name: 'Hot Tea', category: 'Tea', vessel: 'mug', color: '#b98642', prices: { Small: 2.25, Medium: 2.75, Large: 3.25 } },
    { id: 'hot-chocolate', name: 'Hot Chocolate', category: 'Other Drinks', vessel: 'mug', color: '#704332', prices: { Small: 3.5, Medium: 4.25, Large: 5 } },
    { id: 'strawberry-smoothie', name: 'Strawberry Smoothie', category: 'Other Drinks', vessel: 'glass', color: '#e9899a', prices: { Small: 4.75, Medium: 5.5, Large: 6.25 } },
    { id: 'orange-juice', name: 'Orange Juice', category: 'Other Drinks', vessel: 'glass', color: '#f5a623', prices: { Small: 2.75, Medium: 3.5, Large: 4.25 } },
    { id: 'bottled-water', name: 'Bottled Water', category: 'Other Drinks', vessel: 'bottle', color: '#67c8d1', prices: { Small: 1.25, Medium: 1.5, Large: 1.75 } }
  ];

  const screens = {
    intro: document.getElementById('intro-screen'),
    student: document.getElementById('student-screen'),
    teacher: document.getElementById('teacher-screen')
  };
  const rolePicker = document.getElementById('role-picker');
  const missionCard = document.getElementById('mission-card');
  const menuRoot = document.getElementById('menu-items');
  const ticketRoot = document.getElementById('ticket-items');
  const feedback = document.getElementById('order-feedback');
  const storageError = document.getElementById('storage-error');
  let scenarioId = null;
  let order = [];
  let activeCategory = 'Coffee';

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const drinkById = (id) => drinks.find((drink) => drink.id === id);
  const money = (amount) => `$${amount.toFixed(2)}`;
  const priceFor = (line) => {
    const drink = drinkById(line.drink);
    if (!drink) return 0;
    return (drink.prices[line.size] || drink.prices.Medium) + (line.milk === 'Extra milk' ? 0.5 : 0) + (line.yogurt ? 0.85 : 0);
  };
  const total = () => order.reduce((sum, line) => sum + priceFor(line) * line.quantity, 0);

  const reportStorageError = (error) => {
    console.error('Unable to save the café game session:', error);
    if (storageError) {
      storageError.textContent = 'This browser could not save the game session. Keep this page open while you play.';
      storageError.hidden = false;
    }
  };

  const saveSession = () => {
    try {
      window.localStorage.setItem(sessionKey, JSON.stringify({ scenarioId, order }));
    } catch (error) {
      reportStorageError(error);
    }
  };

  const loadSession = () => {
    try {
      const saved = window.localStorage.getItem(sessionKey);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (!parsed || !Object.prototype.hasOwnProperty.call(scenarios, parsed.scenarioId) || !Array.isArray(parsed.order)) {
        throw new Error('Saved café game session has an unexpected format.');
      }
      scenarioId = parsed.scenarioId;
      order = parsed.order.filter((line) => {
        const drink = drinkById(line.drink);
        return drink && drink.prices[line.size] && Number.isInteger(line.quantity) && line.quantity > 0;
      }).map((line) => ({
        drink: line.drink,
        size: line.size,
        sugar: line.sugar,
        milk: line.milk,
        ice: line.ice,
        yogurt: Boolean(line.yogurt),
        quantity: Math.min(line.quantity, 20)
      }));
    } catch (error) {
      reportStorageError(error);
      try { window.localStorage.removeItem(sessionKey); }
      catch (removeError) { reportStorageError(removeError); }
    }
  };

  const setScreen = (screenName) => {
    Object.keys(screens).forEach((name) => { screens[name].hidden = name !== screenName; });
    if (screenName === 'student') renderMission();
    else clearMission();
    if (screenName === 'teacher') {
      renderMenu();
      renderTicket();
      feedback.hidden = true;
    }
    screens[screenName].scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const clearMission = () => {
    document.getElementById('mission-scenario-title').textContent = '';
    document.getElementById('mission-items').replaceChildren();
    document.getElementById('mission-budget').textContent = '';
  };

  const renderMission = () => {
    const scenario = scenarios[scenarioId];
    if (!scenario) return;
    document.getElementById('mission-scenario-title').textContent = scenario.title;
    document.getElementById('mission-items').replaceChildren(...scenario.mission.map((item) => make('li', '', item.display)));
    document.getElementById('mission-budget').textContent = money(scenario.budget);
  };

  const svgNode = (tag, attributes) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attributes).forEach((key) => node.setAttribute(key, attributes[key]));
    return node;
  };

  const drinkImage = (drink) => {
    const svg = svgNode('svg', { viewBox: '0 0 100 100', role: 'img', 'aria-label': drink.name });
    const background = svgNode('circle', { cx: '50', cy: '50', r: '47', fill: '#eaf7f5' });
    svg.append(background);
    if (drink.vessel === 'mug') {
      svg.append(svgNode('path', { d: 'M69 39h9a10 10 0 0 1 0 20h-9', fill: 'none', stroke: '#fffdf8', 'stroke-width': '6' }));
      svg.append(svgNode('rect', { x: '23', y: '34', width: '50', height: '42', rx: '9', fill: drink.color, stroke: '#fffdf8', 'stroke-width': '4' }));
      svg.append(svgNode('path', { d: 'M35 28c-6-7 6-8 0-15M51 28c-6-7 6-8 0-15', fill: 'none', stroke: '#8faeaa', 'stroke-width': '3', 'stroke-linecap': 'round' }));
    } else if (drink.vessel === 'bottle') {
      svg.append(svgNode('path', { d: 'M42 16h16v10l7 8v48a8 8 0 0 1-8 8H43a8 8 0 0 1-8-8V34l7-8z', fill: '#d7f4f3', stroke: '#fffdf8', 'stroke-width': '4' }));
      svg.append(svgNode('path', { d: 'M38 52h24v28a5 5 0 0 1-5 5H43a5 5 0 0 1-5-5z', fill: drink.color, opacity: '.72' }));
      svg.append(svgNode('rect', { x: '43', y: '10', width: '14', height: '9', rx: '2', fill: '#24B7BD' }));
      svg.append(svgNode('path', { d: 'M45 39h10', stroke: '#fff', 'stroke-width': '3', opacity: '.8' }));
    } else {
      svg.append(svgNode('path', { d: 'M29 24h42l-7 61a7 7 0 0 1-7 6H43a7 7 0 0 1-7-6z', fill: '#fffdf8', stroke: '#fffdf8', 'stroke-width': '3' }));
      svg.append(svgNode('path', { d: 'M33 48h34l-4 36a4 4 0 0 1-4 3H43a4 4 0 0 1-4-3z', fill: drink.color }));
      svg.append(svgNode('path', { d: 'M56 19 67 5', stroke: '#24B7BD', 'stroke-width': '5', 'stroke-linecap': 'round' }));
      svg.append(svgNode('path', { d: 'M38 33 49 43 59 32', fill: 'none', stroke: '#fffdf8', 'stroke-width': '4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    }
    return svg;
  };

  const renderMenu = () => {
    menuRoot.replaceChildren();
    drinks.filter((drink) => drink.category === activeCategory).forEach((drink) => {
      const card = make('article', 'menu-drink-card');
      const image = make('div', `menu-drink-image ${drink.vessel}`);
      image.append(drinkImage(drink));
      const details = make('div', 'menu-drink-details');
      details.append(make('p', 'menu-drink-category', drink.category), make('h3', '', drink.name));
      details.append(make('p', 'menu-price', `${money(drink.prices.Small)}–${money(drink.prices.Large)}`));
      const add = make('button', 'cafe-button cafe-button-add', 'Add drink');
      add.type = 'button';
      add.setAttribute('aria-label', `Add ${drink.name} to the order`);
      add.addEventListener('click', () => {
        order.push({ drink: drink.id, size: 'Medium', sugar: 'Regular sugar', milk: 'Regular milk', ice: 'Regular ice', yogurt: false, quantity: 1 });
        saveSession();
        renderTicket();
        add.textContent = 'Added';
        window.setTimeout(() => { add.textContent = 'Add drink'; }, 900);
      });
      details.append(add);
      card.append(image, details);
      menuRoot.append(card);
    });
  };

  const addSelect = (parent, labelText, values, current, onChange) => {
    const label = make('label', 'ticket-option');
    label.append(make('span', '', labelText));
    const select = make('select', '');
    select.setAttribute('aria-label', labelText);
    values.forEach((value) => {
      const option = make('option', '', value);
      option.value = value;
      select.append(option);
    });
    select.value = current;
    select.addEventListener('change', () => onChange(select.value));
    label.append(select);
    parent.append(label);
  };

  const renderTicket = () => {
    ticketRoot.replaceChildren();
    if (!order.length) ticketRoot.append(make('p', 'empty-ticket', 'Your order will appear here. Tap a drink to add it.'));
    order.forEach((line, index) => {
      const drink = drinkById(line.drink);
      if (!drink) return;
      const row = make('article', 'ticket-line');
      const top = make('div', 'ticket-line-top');
      const title = make('div', 'ticket-line-title');
      title.append(make('strong', '', drink.name), make('span', '', `${money(priceFor(line))} each`));
      const remove = make('button', 'remove-line', 'Remove');
      remove.type = 'button';
      remove.setAttribute('aria-label', `Remove ${drink.name}`);
      remove.addEventListener('click', () => { order.splice(index, 1); saveSession(); renderTicket(); });
      top.append(title, remove);
      const options = make('div', 'ticket-options');
      addSelect(options, 'Size', ['Small', 'Medium', 'Large'], line.size, (value) => updateLine(index, 'size', value));
      addSelect(options, 'Sugar', ['Regular sugar', 'No sugar'], line.sugar, (value) => updateLine(index, 'sugar', value));
      addSelect(options, 'Milk', ['Regular milk', 'Extra milk'], line.milk, (value) => updateLine(index, 'milk', value));
      addSelect(options, 'Ice', ['Regular ice', 'No ice'], line.ice, (value) => updateLine(index, 'ice', value));
      const extras = make('label', 'ticket-option ticket-extra');
      extras.append(make('span', '', 'Extra yogurt'));
      const checkbox = make('input', '');
      checkbox.type = 'checkbox';
      checkbox.checked = line.yogurt;
      checkbox.disabled = drink.id !== 'strawberry-smoothie';
      checkbox.setAttribute('aria-label', `Extra yogurt for ${drink.name}`);
      checkbox.addEventListener('change', () => updateLine(index, 'yogurt', checkbox.checked));
      extras.append(checkbox);
      options.append(extras);
      const quantity = make('div', 'quantity-control');
      quantity.append(make('span', '', 'Qty'));
      const minus = make('button', '', '−');
      const count = make('strong', '', String(line.quantity));
      const plus = make('button', '', '+');
      [minus, plus].forEach((button) => { button.type = 'button'; button.setAttribute('aria-label', `${button === minus ? 'Decrease' : 'Increase'} ${drink.name} quantity`); });
      minus.disabled = line.quantity <= 1;
      minus.addEventListener('click', () => updateLine(index, 'quantity', line.quantity - 1));
      plus.addEventListener('click', () => updateLine(index, 'quantity', line.quantity + 1));
      quantity.append(minus, count, plus);
      row.append(top, options, quantity);
      ticketRoot.append(row);
    });
    const itemCount = order.reduce((sum, line) => sum + line.quantity, 0);
    document.getElementById('ticket-count').textContent = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
    document.getElementById('ticket-total').textContent = money(total());
    document.getElementById('budget-check').textContent = 'Ask the customer about their budget.';
  };

  const updateLine = (index, key, value) => {
    if (!order[index]) return;
    if (key === 'quantity') order[index].quantity = Math.max(1, Math.min(20, value));
    else order[index][key] = value;
    saveSession();
    renderTicket();
  };

  const compareOrder = () => {
    const scenario = scenarios[scenarioId];
    const issues = [];
    scenario.mission.forEach((wanted) => {
      const drink = drinkById(wanted.drink);
      const matchingLines = order.filter((line) => line.drink === wanted.drink);
      const quantity = matchingLines.reduce((sum, line) => sum + line.quantity, 0);
      if (quantity !== wanted.quantity) {
        issues.push(quantity < wanted.quantity ? `Add ${wanted.quantity - quantity} more ${drink.name}.` : `Remove ${quantity - wanted.quantity} extra ${drink.name}.`);
        return;
      }
      Object.keys(wanted).filter((key) => ['size', 'sugar', 'milk', 'ice', 'yogurt'].includes(key)).forEach((key) => {
        const line = matchingLines[0];
        if (line[key] !== wanted[key]) {
          const descriptions = { size: 'size', sugar: 'sugar choice', milk: 'milk choice', ice: 'ice choice', yogurt: 'yogurt extra' };
          const targets = { size: wanted.size, sugar: wanted.sugar, milk: wanted.milk, ice: wanted.ice, yogurt: wanted.yogurt ? 'add extra yogurt' : 'no extra yogurt' };
          issues.push(`${drink.name}: correct the ${descriptions[key]} (${targets[key]}).`);
        }
      });
    });
    order.filter((line) => !scenario.mission.some((wanted) => wanted.drink === line.drink)).forEach((line) => {
      const drink = drinkById(line.drink);
      issues.push(`Remove ${line.quantity} extra ${drink.name}${line.quantity === 1 ? '' : 's'}.`);
    });
    if (total() > scenario.budget) issues.push('The total is over the customer’s budget.');
    return issues;
  };

  const showCheckResult = () => {
    feedback.replaceChildren();
    const issues = compareOrder();
    if (!issues.length) {
      feedback.className = 'order-feedback order-success';
      feedback.append(make('strong', '', 'Order Complete! Great Teamwork!'), make('p', '', `The order is ${money(total())}, within the customer's budget.`));
    } else {
      feedback.className = 'order-feedback order-needs-fix';
      feedback.append(make('strong', '', 'Good teamwork—keep talking and adjust the order.'), make('p', '', 'Check these details together:'));
      const list = make('ul', '');
      issues.forEach((issue) => list.append(make('li', '', issue)));
      feedback.append(list);
    }
    feedback.hidden = false;
  };

  const chooseScenario = (id) => {
    scenarioId = id;
    order = [];
    saveSession();
    document.getElementById('selected-scenario-title').textContent = scenarios[id].title;
    rolePicker.hidden = false;
    rolePicker.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const restartGame = () => {
    if (!scenarioId) return;
    order = [];
    saveSession();
    renderTicket();
    rolePicker.hidden = false;
    document.getElementById('selected-scenario-title').textContent = scenarios[scenarioId].title;
    setScreen('intro');
    feedback.hidden = true;
  };

  const changeScenario = () => {
    scenarioId = null;
    order = [];
    try { window.localStorage.removeItem(sessionKey); }
    catch (error) { reportStorageError(error); }
    rolePicker.hidden = true;
    renderTicket();
    setScreen('intro');
  };

  document.querySelectorAll('[data-start-scenario]').forEach((button) => {
    button.addEventListener('click', () => chooseScenario(button.dataset.startScenario));
  });
  document.querySelectorAll('[data-choose-role]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!scenarioId) return;
      rolePicker.hidden = true;
      setScreen(button.dataset.chooseRole);
    });
  });
  document.querySelectorAll('[data-category]').forEach((button) => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category;
      document.querySelectorAll('[data-category]').forEach((tab) => tab.classList.toggle('active', tab === button));
      renderMenu();
    });
  });
  document.querySelectorAll('[data-restart]').forEach((button) => button.addEventListener('click', restartGame));
  document.querySelectorAll('[data-change-scenario]').forEach((button) => button.addEventListener('click', changeScenario));
  document.querySelector('[data-switch-role="student"]').addEventListener('click', () => setScreen('student'));
  document.getElementById('start-conversation').addEventListener('click', () => setScreen('teacher'));
  document.getElementById('check-order').addEventListener('click', showCheckResult);

  loadSession();
  if (scenarioId) {
    document.getElementById('selected-scenario-title').textContent = scenarios[scenarioId].title;
    rolePicker.hidden = false;
  }
})();
