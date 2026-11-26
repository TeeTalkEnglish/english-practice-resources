# english-practice-resources
Practical English practice resources, tools, and activities to help learners improve speaking, conversation, listening, and communication skills anytime.

## Data-driven conversation lessons

The shared lesson renderer is `assets/lesson-renderer.js`. The Common Conversations lesson page is `real-life-situations/lesson.html`; open a lesson with `?topic=<slug>` to load `real-life-situations/data/<slug>.json`. English Conversation lessons use `english-conversation/lesson.html` and load their JSON from `english-conversation/data/<slug>.json`. Register available lessons in the relevant section overview; do not link to lesson pages until their content exists.

Each lesson JSON contains `title`, `category`, `duration`, `summary`, an `introduction` with `heading` and `paragraphs`, and an ordered `sections` array. Every section has an `id`, `label`, `title`, `type`, and optional `description`. Supported section types are:

- `vocabulary`: `items` with `term`, `definition`, and `example`; optional `intensity`, `note`, `meaningVi`, `pronunciation`, and `exampleVi`.
- `expressions`: `items` with `expression`, `meaning`, `context`, and `tone`; optional `caution` and `meaningVi`.
- `tone`: `phrase`, `versions` with `delivery` and `explanation`, `deliveryNotes`, and `practice`.
- `pronunciation`: `items` with `phrase` and `phonetic`; optional `guide` and `meaningVi`.
- `grammar`: `rule`, `structure`, `examples` with `english` and optional `vietnamese`, and optional `note`.
- `dialogue`: `turns` with `speaker` and `line`; optional `questions` with `question` and `answer`.
- `multipleChoice`: `items` with `question`, optional `context`, three or more `options` with `text` and `feedback`, and `correctIndex`.
- `matching`: `options` with `value` and `text`, and `pairs` with `prompt` and the matching option `answer`.
- `ordering`: `instruction`, scrambled `words`, and the ordered `answer`.
- `listening`: `instruction`, `audioText`, and `questions` with `question`, `options`, `correctIndex`, and optional `hint`.
- `fillBlank`: `items` with a `sentence` containing one `___`, accepted `answers`, and `explanation`.
- `speaking`: `items` with `question`, `sampleAnswer`, and optional `followUp`.
- `review`: `items` with `question` and `answer`.

English Conversation lesson data may also include `id`, `objectives`, `homework`, `course` breadcrumb metadata, and `navigation`; these lessons save completion, quiz scores, and the last visited lesson in browser localStorage. Pronunciation and listening playback use the browser's American English speech synthesis when available. Sample answers are hidden until their own button is selected, and each can be hidden again independently.

Sample lesson: `english-conversation/lesson.html?topic=offer-guests-a-drink`.

The Lesson 1 page (`english-conversation/lesson.html?topic=offer-guests-a-drink`) includes an interactive café role-play after the lesson content. It shares a scenario and order between the student and teacher roles in the same browser using localStorage; it does not synchronize across devices.
