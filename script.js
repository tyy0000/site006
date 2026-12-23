// Измени текст в кавычках для всех ссылок на Telegram.
const telegramMessage = "Привет! Сайт — бомба. Бери меня замуж! Хотя ладно, давай сначала кофе ☕️";

document.querySelectorAll('a[href="https://t.me/eufrest"]').forEach(link => {
    link.search = "?text=" + encodeURIComponent(telegramMessage);
});

document.addEventListener("DOMContentLoaded", () => {

    const questions = [
        {
            question: "Мы договорились встретиться, но пошёл дождь. Твой план?",
            category: "dates",
            answers: [
                { text: "Найдём уютное место и переждём", points: 4 },
                { text: "Гулять! Дождь добавит атмосферу", points: 3 },
                { text: "Перенесём, комфорт важнее", points: 2 },
                { text: "Спонтанно придумаем что-нибудь ещё", points: 4 }
            ]
        },
        {
            question: "В разговоре внезапно повисла пауза. Что дальше?",
            category: "communication",
            answers: [
                { text: "Улыбнусь — тишина тоже нормальна", points: 4 },
                { text: "Спрошу что-нибудь неожиданное", points: 4 },
                { text: "Спасу ситуацию смешной историей", points: 3 },
                { text: "Начну обсуждать меню", points: 2 }
            ]
        },
        {
            question: "Какой маленький знак внимания приятнее?",
            category: "values",
            answers: [
                { text: "Запомнил(а), что я люблю", points: 4 },
                { text: "Написал(а), чтобы узнать, как день", points: 3 },
                { text: "Принёс(ла) любимый кофе", points: 4 },
                { text: "Предложил(а) помощь без просьбы", points: 4 }
            ]
        },
        {
            question: "Освободился целый вечер. Чем займёмся?",
            category: "interests",
            answers: [
                { text: "Исследуем новое место в городе", points: 4 },
                { text: "Фильм, еда и уют", points: 3 },
                { text: "Сделаем что-нибудь спонтанное", points: 4 },
                { text: "Каждый своим делом, но рядом", points: 3 }
            ]
        },
        {
            question: "Тебе прислали очень плохую шутку. Твоя реакция?",
            category: "communication",
            answers: [
                { text: "Отвечу ещё хуже", points: 4 },
                { text: "Поставлю честную оценку от 1 до 10", points: 3 },
                { text: "Засмеюсь просто за старание", points: 4 },
                { text: "Сохраню её для мести", points: 3 }
            ]
        },
        {
            question: "Вы выбираете место для следующей встречи. Как лучше?",
            category: "dates",
            answers: [
                { text: "Выберем вместе", points: 4 },
                { text: "Удиви меня своим вариантом", points: 3 },
                { text: "Я предложу пару мест на выбор", points: 4 },
                { text: "Монетка решит нашу судьбу", points: 2 }
            ]
        },
        {
            question: "Что для тебя важнее всего, когда узнаёшь человека?",
            category: "values",
            answers: [
                { text: "Можно быть собой, без масок", points: 4 },
                { text: "Есть о чём говорить и смеяться", points: 3 },
                { text: "Уважаем границы друг друга", points: 4 },
                { text: "Поступки совпадают со словами", points: 4 }
            ]
        },
        {
            question: "Допустим, первое свидание прошло хорошо. Что дальше?",
            category: "interests",
            answers: [
                { text: "Сразу обсудим, куда пойдём во второй раз", points: 4 },
                { text: "Напишу, когда доберусь домой", points: 4 },
                { text: "Не буду торопить события", points: 3 },
                { text: "Отправлю мем, который напомнил о встрече", points: 4 }
            ]
        }
    ];


    // ЭЛЕМЕНТЫ HTML

    const matchTest = document.querySelector(".match-test");

    if (!matchTest) return;

    const progressText = matchTest.querySelector(".match-progress-text");
    const progressFill = matchTest.querySelector(".match-progress-fill");
    const questionTitle = matchTest.querySelector(".match-question");
    const optionsContainer = matchTest.querySelector(".match-options");

    const nextButton = matchTest.querySelector(".match-next");
    const restartButton = matchTest.querySelector(".match-restart");

    const resultBlock = matchTest.querySelector(".match-result");
    const scoreElement = matchTest.querySelector(".match-score");
    const resultDescription = matchTest.querySelector(".match-result-description");
    const resultNote = matchTest.querySelector(".match-result-note");

    const metrics = matchTest.querySelectorAll(".match-metric");

    const requiredElements = [
        progressText,
        progressFill,
        questionTitle,
        optionsContainer,
        nextButton,
        restartButton,
        resultBlock,
        scoreElement,
        resultDescription
    ];

    if (requiredElements.some(element => !element)) {
        console.error("Не найдены необходимые элементы теста совместимости.");
        return;
    }


    // СОСТОЯНИЕ ТЕСТА

    let currentQuestion = 0;
    let selectedAnswer = null;
    let userAnswers = [];

    let scoreAnimationFrame = null;
    let displayedScore = 0;

    const categories = [
        "values",
        "interests",
        "communication",
        "dates"
    ];


    // ОБНОВЛЕНИЕ ПРОЦЕНТОВ В РЕАЛЬНОМ ВРЕМЕНИ

    function updateLiveResult() {

        const categoryScores = {};

        categories.forEach(category => {

            let points = 0;
            let count = 0;

            questions.forEach((question, questionIndex) => {

                if (
                    question.category !== category ||
                    userAnswers[questionIndex] == null
                ) {
                    return;
                }

                const answerIndex = userAnswers[questionIndex];

                points += question.answers[answerIndex].points;
                count++;

            });

            categoryScores[category] = count
                ? Math.round((points / (count * 4)) * 100)
                : null;

        });


        // ОБЩИЙ ПРОЦЕНТ

        const answered = userAnswers.filter(
            answer => answer != null
        ).length;

        const totalPoints = questions.reduce((sum, question, index) => {

            const answerIndex = userAnswers[index];

            if (answerIndex == null) return sum;

            return sum + question.answers[answerIndex].points;

        }, 0);

        const targetScore = answered
            ? Math.round((totalPoints / (answered * 4)) * 100)
            : 0;


        // АНИМАЦИЯ ПРОЦЕНТОВ

        if (scoreAnimationFrame !== null) {
            cancelAnimationFrame(scoreAnimationFrame);
        }

        const startScore = displayedScore;
        const startTime = performance.now();

        function animateScore(now) {

            const progress = Math.min(
                (now - startTime) / 450,
                1
            );

            const eased = 1 - Math.pow(1 - progress, 3);

            displayedScore = Math.round(
                startScore + (targetScore - startScore) * eased
            );

            scoreElement.textContent = `${displayedScore}%`;

            scoreElement.style.setProperty('--score', `${displayedScore}%`);

            if (progress < 1) {
                scoreAnimationFrame = requestAnimationFrame(animateScore);
            } else {
                scoreAnimationFrame = null;
            }

        }

        scoreAnimationFrame = requestAnimationFrame(animateScore);


        // ПОКАЗАТЕЛИ ПО КАТЕГОРИЯМ

        metrics.forEach((metric, index) => {

            const valueElement = metric.querySelector("span:last-child");

            if (!valueElement) return;

            const category = categories[index];

            if (!category) return;

            const score = categoryScores[category];

            valueElement.textContent = score === null
                ? "—"
                : `${score}%`;

        });


        // ТЕКСТ РЕЗУЛЬТАТА

        if (answered === 0) {

            resultDescription.textContent =
                "Выбери ответ — и узнаем, насколько мы совпадаем.";

        } else if (answered < questions.length) {

            resultDescription.textContent =
                `Ответов: ${answered} из ${questions.length}. Совместимость обновляется.`;

        } else if (targetScore >= 88) {

            resultDescription.textContent =
                "Кажется, мы легко найдём общий язык. Проверим за чашкой кофе?";

        } else if (targetScore >= 76) {

            resultDescription.textContent =
                "У нас много точек соприкосновения. Звучит как начало хорошей истории.";

        } else if (targetScore >= 63) {

            resultDescription.textContent =
                "Есть интересные различия — будет о чём поговорить при встрече.";

        } else {

            resultDescription.textContent =
                "Не всё обязано совпадать. Иногда самое интересное — узнавать новое друг о друге 😉";

        }

        if (resultNote) {

            resultNote.textContent = answered === questions.length
                ? "Это не научный прогноз, а маленький повод узнать друг друга. Настоящая химия проверяется только вживую ☕"
                : "Ответь на все вопросы — и посмотрим, сколько у нас совпадений.";

        }

    }


    // ПОКАЗ ВОПРОСА

    function showQuestion() {

        const question = questions[currentQuestion];

        selectedAnswer = userAnswers[currentQuestion] ?? null;

        progressText.textContent =
            `Вопрос ${currentQuestion + 1} из ${questions.length}`;

        progressFill.style.width =
            `${((currentQuestion + 1) / questions.length) * 100}%`;

        questionTitle.textContent = question.question;

        optionsContainer.innerHTML = "";

        question.answers.forEach((answer, index) => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "match-option";
            button.textContent = answer.text;

            if (selectedAnswer === index) {
                button.classList.add("selected");
            }

            button.setAttribute(
                "aria-pressed",
                String(selectedAnswer === index)
            );

            button.addEventListener("click", () => {

                selectedAnswer = index;

                // СОХРАНЯЕМ ОТВЕТ СРАЗУ

                userAnswers[currentQuestion] = index;

                // Процент обновляется после нажатия «Дальше»

                // ПОДСВЕТКА ВЫБРАННОГО ОТВЕТА

                const allButtons =
                    optionsContainer.querySelectorAll(".match-option");

                allButtons.forEach((item, buttonIndex) => {

                    const isSelected = buttonIndex === index;

                    item.classList.toggle("selected", isSelected);

                    item.setAttribute(
                        "aria-pressed",
                        String(isSelected)
                    );

                });

                nextButton.disabled = false;

            });

            optionsContainer.appendChild(button);

        });

        nextButton.disabled = selectedAnswer === null;

        nextButton.textContent =
            currentQuestion === questions.length - 1
                ? "Завершить тест →"
                : "Дальше →";

    }


    // ЗАВЕРШЕНИЕ ТЕСТА

    function showResult() {

        updateLiveResult();
        resultBlock.hidden = false;
        matchTest.querySelector(".match-quiz").hidden = true;
        resultBlock.scrollIntoView({ behavior: "smooth", block: "center" });

        nextButton.disabled = true;
        nextButton.textContent = "Тест завершён ✓";

    }


    // КНОПКА «ДАЛЬШЕ»

    nextButton.addEventListener("click", () => {

        if (selectedAnswer === null) return;

        userAnswers[currentQuestion] = selectedAnswer;

        if (currentQuestion < questions.length - 1) {

            currentQuestion++;

            showQuestion();

        } else {

            showResult();

        }

    });


    // КНОПКА «ПРОЙТИ ЗАНОВО»

    restartButton.addEventListener("click", () => {

        currentQuestion = 0;
        selectedAnswer = null;
        userAnswers = [];

        resultBlock.hidden = true;
        matchTest.querySelector(".match-quiz").hidden = false;
        updateLiveResult();

        showQuestion();

        matchTest.querySelector(".match-quiz").scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

    });


    // ЗАПУСК ТЕСТА

    resultBlock.hidden = true;

    updateLiveResult();

    showQuestion();

});
// Плавное появление блоков при прокрутке
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.about-card, .match-quiz, .match-result, .final-cta-inner').forEach(el => revealObserver.observe(el));
} else {
  document.querySelectorAll('.about-card, .match-quiz, .match-result, .final-cta-inner').forEach(el => el.classList.add('is-visible'));
}

// Mobile drawer: toggle, backdrop, Escape and focus return.
(() => {
 const toggle=document.querySelector('.menu-toggle');
 const menu=document.querySelector('#mobile-menu');
 const backdrop=document.querySelector('.menu-backdrop');
 if(!toggle||!menu||!backdrop)return;
 function setOpen(open){
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  menu.classList.toggle('is-open',open);
  document.body.classList.toggle('menu-open',open);
  backdrop.hidden=!open;
 }
 toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));
 backdrop.addEventListener('click',()=>setOpen(false));
 menu.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>setOpen(false)));
 document.addEventListener('keydown',e=>{
  if(toggle.getAttribute('aria-expanded')!=='true')return;
  if(e.key==='Escape'){setOpen(false);toggle.focus();}
  if(e.key==='Tab'){
   const links=[toggle,...menu.querySelectorAll('a')];
   if(e.shiftKey&&document.activeElement===links[0]){e.preventDefault();links.at(-1).focus();}
   else if(!e.shiftKey&&document.activeElement===links.at(-1)){e.preventDefault();toggle.focus();}
  }
 });
 matchMedia('(min-width:701px)').addEventListener('change',e=>{if(e.matches)setOpen(false)});
})();

// The greeting notifies without opening the conversation.
(() => {
 const launch=document.querySelector('.support-launch');
 const panel=document.querySelector('.support-panel');
 const close=document.querySelector('.support-close');
 const badge=document.querySelector('.support-badge');
 if(!launch||!panel||!close||!badge)return;
 let opened=false;
 const clock=new Intl.DateTimeFormat('ru-RU',{hour:'2-digit',minute:'2-digit'}).format(new Date());
 document.querySelectorAll('.support-time').forEach(time=>{time.textContent=clock;time.dateTime=new Date().toISOString()});
 function setOpen(open){
  panel.hidden=!open;
  launch.setAttribute('aria-expanded',String(open));
  if(open){opened=true;badge.hidden=true;launch.classList.remove('has-unread');launch.setAttribute('aria-label','Открыть чат с Андреем');}
 }
 launch.addEventListener('click',()=>setOpen(panel.hidden));
 close.addEventListener('click',()=>{setOpen(false);launch.focus()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){setOpen(false);launch.focus()}});
 setTimeout(()=>{
  if(!opened){badge.hidden=false;badge.textContent='2';launch.classList.add('has-unread');launch.setAttribute('aria-label','Открыть чат: 2 новых сообщения от Андрея');}
 },5000);
})();

// Add more .ad-slide links to enable automatic rotation.
(() => {
 const slides=[...document.querySelectorAll('.ad-slide')];
 if(slides.length<2)return;
 let current=0;
 setInterval(()=>{
  if(document.hidden||(matchMedia('(hover: hover)').matches&&document.querySelector('.ad-carousel:hover')))return;
  slides[current].classList.remove('is-active');
  current=(current+1)%slides.length;
  slides[current].classList.add('is-active');
 },7000);
})();

// Scroll-based interest meter and one-time end-of-page advertising reveal.
(() => {
  const meter = document.querySelector("#interest-meter");
  const fill = document.querySelector("#interest-meter-fill");
  const value = document.querySelector("#interest-meter-value");
  const progress = document.querySelector("#interest-meter-progress");
  const modal = document.querySelector("#ad-pause");
  if (!meter || !fill || !value || !progress || !modal) return;

  const closeButtons = modal.querySelectorAll(".ad-pause-close, .ad-pause-secondary, .ad-pause-backdrop");
  let hasShown = false;
  let previousFocus = null;
  let ticking = false;

  function closePause() {
    if (modal.hidden) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("ad-pause-open");
    window.setTimeout(() => { modal.hidden = true; }, 340);
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  }

  function openPause() {
    if (hasShown) return;
    hasShown = true;
    previousFocus = document.activeElement;
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    meter.classList.add("is-hidden");
    document.body.classList.add("ad-pause-open");
    requestAnimationFrame(() => {
      modal.classList.add("is-open");
      const firstAction = modal.querySelector(".ad-pause-primary");
      if (firstAction) firstAction.focus({ preventScroll: true });
    });
  }

  function updateMeter() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const current = Math.max(0, window.scrollY || window.pageYOffset || 0);
    const percent = Math.min(100, Math.round((current / maxScroll) * 100));
    fill.style.width = percent + "%";
    value.textContent = percent + "%";
    progress.setAttribute("aria-valuenow", String(percent));

    const atBottom = current + window.innerHeight >= document.documentElement.scrollHeight - 28;
    if (atBottom && !hasShown) openPause();
    ticking = false;
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateMeter);
  }

  closeButtons.forEach(button => button.addEventListener("click", closePause));
  document.addEventListener("keydown", event => {
    if (modal.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closePause();
    }
    if (event.key === "Tab") {
      const focusable = [...modal.querySelectorAll('a[href], button:not([disabled])')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  window.addEventListener("load", requestUpdate, { once: true });
  requestUpdate();
})();
