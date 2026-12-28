import { useState, useEffect, useRef } from 'react';
import './App.css';
import Userinput from './components/Userinput';
import { CallGPTBaseline, CallGPTAdvanced } from './api/chat';

const PAPER_URL = "https://dl.acm.org/doi/10.1145/3757534";

const AUTHORS = [
  { name: "Yeon Soo Kim", url: "https://orcid.org/0000-0002-8316-8954", equal: true },
  { name: "Hyun Seung Moon", url: "https://hyunseungmoon.net/", equal: true },
  { name: "Sangsu Lee", url: "https://orcid.org/0000-0002-3793-6801" },
  { name: "Tak Yeon Lee", url: "https://orcid.org/0000-0002-9235-9947" },
];

const EXAMPLES = {
  en: ["Napoleon", "Cleopatra", "Leonardo da Vinci", "King Sejong"],
  ko: ["나폴레옹", "클레오파트라", "레오나르도 다 빈치", "세종대왕"],
};

const texts = {
  en: {
    title: "HistoChat: Leveraging AI-Driven Historical Personas for Personalized and Engaging Middle School History Education",
    venue: "CSCW 2025 · Proceedings of the ACM on Human-Computer Interaction",
    equal: "Equal contribution",
    paper: "Paper",
    demo: "Try the demo",
    intro: "Teachers choose a historical figure. Middle school students chat with an AI that takes on the role of that person.",
    sampleName: "Alexander the Great",
    sampleQuestion: "Are you also trying something new? Or are you in a situation where you have to adapt to a new environment?",
    sampleReply: "I am moving to a new place and taking on a challenge",
    sampleFollowup: "A challenge in a new place... I’ve had many similar experiences...",
    figureError: "Enter the name of a historical figure or choose one below.",
    nicknameError: "Choose a nickname that differs from the historical figure’s name.",
    examples: "Examples",
    student: "Student",
    baselineShort: "The figure answers your questions.",
    experimentalShort: "The figure asks you to choose one of three challenges.",
    send: "Send",
    message: "Write a message",
    typing: "Typing",
    language: "Switch to Korean",
    fullImage: "View full image",
    imageAlt: "Two conversations with Alexander the Great about the challenges he faced.",
    figureLabel: "Historical figure",
    nameLabel: "Nickname (optional)",
    startChat: "Start conversation",
    dataNote: "Your messages are sent to OpenAI to generate the replies. Do not enter personal information.",
    abstractHeading: "Abstract",
    abstract: [
      "History classes often struggle to build historical empathy: the curriculum is fixed and there is little room for personal engagement. We examine whether conversations with LLM-based historical personas can help. We built two versions of HistoChat that differ only in how they are prompted. Baseline HistoChat answers questions as they come. Experimental HistoChat takes the lead, offering choices and tying the figure's story to the student's own life.",
      "In a user study with middle school students, talking with these personas in real time led to deeper questions, more curiosity, and stronger emotional engagement. The work argues for treating AI in education as an epistemic partner rather than a task assistant, and offers design lessons for dialogue systems that support personalized, co-constructed learning.",
    ],
    conditionsHeading: "One figure, two conversations",
    baselineTitle: "Baseline",
    baselineDesc: "Waits for the student. Answers each question directly, like a knowledgeable Q&A partner.",
    experimentalTitle: "Experimental",
    experimentalDesc: "Opens with three challenges the figure faced, asks the student to pick one, links it to their own situation, and tells the story step by step.",
    modelNote: "The study used GPT-4o. This demo now runs on GPT-6 Luna.",
    caption: "Example conversations with Alexander the Great. Annotations (0)–(4) mark the prompting strategies that differ between the two versions.",
    back: "Back",
    chattingWith: "Talking with",
    retry: "Try again",
    errors: {
      failed: "The figure did not answer. Try again, or ask something else.",
      limit: "Too many messages in a short time. Wait a minute, then try again.",
      daily: "This demo has reached its limit for today. Please come back tomorrow.",
      offline: "You are offline. Check your connection, then try again.",
    },
  },
  ko: {
    title: "HistoChat: 중학생 역사교육을 위한 AI 역사 인물 페르소나",
    venue: "CSCW 2025 · Proceedings of the ACM on Human-Computer Interaction",
    equal: "공동 1저자",
    paper: "논문",
    demo: "데모 체험",
    intro: "교사가 역사 인물을 고르면 중학생들은 그 인물을 연기하는 AI와 대화합니다.",
    sampleName: "알렉산드로스 대왕",
    sampleQuestion: "너도 새로운 일에 도전하고 있니? 아니면 새로운 환경에 적응해야 하는 상황이니?",
    sampleReply: "저는 이사를 하면서 새로운 일에 도전하고 있어요.",
    sampleFollowup: "새로운 곳에서 도전하는구나. 나도 비슷한 경험이 많았단다.",
    figureError: "역사 인물의 이름을 입력하거나 아래 예시에서 골라 주세요.",
    nicknameError: "역사 인물의 이름과 겹치지 않는 별칭을 입력해 주세요.",
    examples: "예시",
    student: "학생",
    baselineShort: "학생이 질문하면 인물이 답합니다.",
    experimentalShort: "학생은 이 인물이 겪은 세 가지 어려움 중 하나를 고릅니다.",
    send: "보내기",
    message: "메시지 입력",
    typing: "답변 작성 중",
    language: "영어로 보기",
    fullImage: "이미지 크게 보기",
    imageAlt: "알렉산드로스 대왕이 겪은 어려움을 두고 학생과 나눈 두 대화",
    figureLabel: "역사 인물",
    nameLabel: "별칭 (선택)",
    startChat: "대화 시작",
    dataNote: "입력한 글은 답을 만들기 위해 OpenAI로 전송됩니다. 개인정보는 쓰지 마세요.",
    abstractHeading: "초록",
    abstract: [
      "역사 수업은 정해진 교육과정 때문에 학생 개개인의 관심을 살리기 어렵고, 역사적 공감을 기르기도 쉽지 않습니다. 이 연구는 LLM 기반 역사 인물과의 대화가 여기에 도움이 되는지 살펴봅니다. 프롬프트만 다른 두 버전을 만들었습니다. 기본 버전은 학생이 묻는 대로 답하고, 실험 버전은 먼저 선택지를 제시하며 인물의 이야기를 학생의 삶과 연결합니다.",
      "중학생 대상 사용자 연구에서 역사 인물과 실시간으로 대화한 학생들은 더 깊이 질문하고, 더 궁금해하고, 감정적으로 더 몰입했습니다. 이 연구는 교육용 AI를 과업 보조 도구가 아닌 함께 생각하는 파트너로 보자고 제안하고, 개인화된 대화형 학습 시스템 설계에 필요한 점을 정리합니다.",
    ],
    conditionsHeading: "같은 인물, 두 가지 대화",
    baselineTitle: "기본",
    baselineDesc: "학생이 질문하기를 기다렸다가 바로 답합니다.",
    experimentalTitle: "실험",
    experimentalDesc: "인물이 겪은 시련 세 가지를 먼저 제시해 고르게 하고, 학생의 상황과 연결해 이야기를 조금씩 풀어갑니다.",
    modelNote: "연구에서는 GPT-4o를 썼고, 지금은 GPT-6 Luna로 답합니다.",
    caption: "알렉산드로스 대왕과의 대화 예시. (0)–(4)는 두 버전의 프롬프트 전략 차이를 표시합니다.",
    back: "뒤로",
    chattingWith: "대화 상대",
    retry: "다시 시도",
    errors: {
      failed: "답을 받지 못했습니다. 다시 시도하거나 다른 질문을 해 보세요.",
      limit: "짧은 시간에 메시지를 많이 보냈습니다. 1분 뒤에 다시 시도해 주세요.",
      daily: "오늘 쓸 수 있는 횟수를 모두 썼습니다. 내일 다시 찾아 주세요.",
      offline: "인터넷 연결이 끊겼습니다. 연결을 확인하고 다시 시도해 주세요.",
    },
  },
};

const objectiveFor = (name, language) =>
  language === 'en'
    ? `Let's understand the adversities ${name} faced, why they made certain choices in those difficult times, what they were thinking, what the results were, and how they overcame them.`
    : `${name}이(가) 직면한 어려움과 그 시기에 왜 그런 선택을 했는지, 무엇을 생각했는지, 결과는 어땠는지, 어떻게 극복했는지 이해해봅시다.`;

function ExampleConversation({ t }) {
  return (
    <figure className="excerpt" aria-label={t.sampleName}>
      {[t.sampleQuestion, t.sampleReply, t.sampleFollowup].map((line, index) => {
        const student = index === 1;
        return (
          <div key={index} className={student ? "sample student" : "sample"}>
            <span className="portrait" aria-hidden="true" />
            <div>
              <span className="speaker">{student ? t.student : t.sampleName}</span>
              <p>{line}</p>
            </div>
          </div>
        );
      })}
    </figure>
  );
}

const TIMEOUT_MS = 45000;

/** The newest turns that fit the server's limits: 60 turns and 40,000 characters (api/chat.js). */
function recentTurns(turns) {
  let size = 0;
  const start = turns.findLastIndex((turn, i) => {
    size += turn.message.length;
    return turns.length - i > 60 || size > 40000;
  });
  return turns.slice(start + 1);
}

/** One panel's conversation. Only its newest request may change it, so an answer that arrives after Back is dropped. */
function useConversation(request, persona, userName) {
  const [log, setLog] = useState([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(null);
  const newest = useRef(null);

  const ask = async (text, opening = false) => {
    const controller = new AbortController();
    newest.current = controller;
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    // A failed question stays on screen for "Try again" but is not part of the history the model gets.
    const past = failed && !failed.opening ? log.slice(0, -1) : log;
    setLog(opening ? past : [...past, { user: userName, message: text }]);
    setFailed(null);
    setLoading(true);
    try {
      const message = await request({
        input_persona: persona,
        prompt: text,
        pastchatlog: recentTurns(past),
        user_name: userName,
        signal: controller.signal,
      });
      if (newest.current === controller) setLog((current) => [...current, { user: persona, message }]);
    } catch (error) {
      if (newest.current !== controller) return;
      console.error(error);
      const reason = !navigator.onLine ? 'offline' : ({ 429: 'limit', 503: 'daily' })[error.status] ?? 'failed';
      setFailed({ text, opening, reason });
    } finally {
      clearTimeout(timer);
      if (newest.current === controller) setLoading(false);
    }
  };

  const reset = () => {
    newest.current?.abort();
    newest.current = null;
    setLog([]);
    setLoading(false);
    setFailed(null);
  };

  return { log, loading, failed, ask, retry: () => ask(failed.text, failed.opening), reset };
}

function ChatPanel({ tag, title, desc, persona, userName, conversation, variant, t }) {
  const { log, loading, failed, ask, retry } = conversation;
  const listRef = useRef(null);
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = Math.min(el.scrollHeight - el.clientHeight, el.lastElementChild?.offsetTop ?? 0);
  }, [log, loading, failed]);

  return (
    <section className={`chat-panel ${variant}`} aria-labelledby={`title-${tag}`}>
      <header className="chat-panel-header">
        <span className="chat-tag">{tag}</span>
        <div>
          <h2 className="chat-panel-title" id={`title-${tag}`}>{title}</h2>
          <p className="chat-panel-desc">{desc}</p>
        </div>
      </header>

      <div className="chat-messages" ref={listRef} role="log" aria-labelledby={`title-${tag}`} tabIndex={0}>
        {log.map((chat, index) => {
          const isUser = chat.user === userName;
          return (
            <div key={index} className={`message ${isUser ? "user" : "ai"}`}>
              {!isUser && <div className="avatar" aria-hidden="true">{Array.from(persona.trim())[0]?.toUpperCase()}</div>}
              <div className="message-body">
                <div className="message-sender">{chat.user}</div>
                <div className="message-bubble">{chat.message}</div>
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="message ai">
            <div className="avatar" aria-hidden="true">{Array.from(persona.trim())[0]?.toUpperCase()}</div>
            <div className="message-body">
              <div className="message-bubble typing" role="status" aria-label={t.typing}><span /><span /><span /></div>
            </div>
          </div>
        )}
        {failed && (
          <div className="chat-error" role="alert">
            <p>{t.errors[failed.reason]}</p>
            <button type="button" className="text-button" onClick={retry}>{t.retry}</button>
          </div>
        )}
      </div>

      <div className="chat-input-area">
        <Userinput loading={loading} onSubmit={ask} tag={tag} t={t} />
      </div>
    </section>
  );
}

function App() {
  const [language, setLanguage] = useState('en');
  const t = texts[language];

  const [nickname, setNickname] = useState("");
  const user_name = nickname.trim() || t.student;
  const [showErrors, setShowErrors] = useState(false);
  const figureRef = useRef(null);
  const nicknameRef = useRef(null);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const [user_name_flag, setUserNameFlag] = useState(false);
  const [persona, setPersona] = useState(EXAMPLES.en[0]);
  const missingFigure = !persona.trim();
  const sameName = persona.trim() === user_name;

  const [advancedLearningObjective, setAdvancedLearningObjective] = useState(objectiveFor("Napoleon", 'en'));

  const toggleLanguage = () => {
    const next = language === 'en' ? 'ko' : 'en';
    const index = EXAMPLES[language].indexOf(persona);
    const figure = EXAMPLES[next][index] ?? persona;
    setLanguage(next);
    setPersona(figure);
    setAdvancedLearningObjective(objectiveFor(figure, next));
  };

  const baseline = useConversation((turn) => CallGPTBaseline({ ...turn, language }), persona, user_name);
  const experimental = useConversation(
    (turn) => CallGPTAdvanced({ ...turn, input_learning_obejctive: advancedLearningObjective, language }), persona, user_name,
  );

  const handlePersonaInput = (value) => {
    setPersona(value);
    setAdvancedLearningObjective(objectiveFor(value, language));
  };

  const handleStart = (e) => {
    e.preventDefault();
    if (missingFigure || sameName) {
      setShowErrors(true);
      const invalidField = missingFigure ? figureRef : nicknameRef;
      invalidField.current?.focus();
      return;
    }
    setShowErrors(false);
    setUserNameFlag(true);
    // The chat gets its own history entry, so the browser's back button returns to this form.
    window.history.pushState(null, "");
    baseline.ask("Hello", true);
    experimental.ask("Hello", true);
  };

  const leaveChat = useRef(null);
  leaveChat.current = () => {
    setUserNameFlag(false);
    baseline.reset();
    experimental.reset();
  };
  useEffect(() => {
    if (!user_name_flag) return undefined;
    window.scrollTo({ top: 0, behavior: "instant" });
    document.querySelector(".chat-messages")?.focus({ preventScroll: true });
    const onPopState = () => leaveChat.current();
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
      requestAnimationFrame(() => {
        document.getElementById("demo")?.scrollIntoView({ behavior: "instant" });
        document.querySelector(".start-button")?.focus({ preventScroll: true });
      });
    };
  }, [user_name_flag]);

  const topbar = (
    <nav className="topbar">
      <div className="topbar-inner">
        {user_name_flag ? (
          <button onClick={() => window.history.back()} className="text-button">← {t.back}</button>
        ) : (
          <span className="wordmark">CSCW 2025</span>
        )}
        {user_name_flag && (
          <span className="topbar-center">{t.chattingWith} <strong>{persona}</strong></span>
        )}
        <div className="topbar-right">
          <a href={PAPER_URL} target="_blank" rel="noopener noreferrer" className="text-button">{t.paper}</a>
          {!user_name_flag && (
            <button type="button" onClick={toggleLanguage} className="lang-toggle" title={t.language}>
              {language === 'en' ? <span lang="ko">한국어</span> : <span lang="en">English</span>}
            </button>
          )}
        </div>
      </div>
    </nav>
  );

  if (user_name_flag) {
    return (
      <div className="app chat-mode">
        {topbar}
        <main className="chat-layout">
          <ChatPanel
            tag="A" variant="baseline"
            title={t.baselineTitle} desc={t.baselineShort} t={t}
            persona={persona} userName={user_name}
            conversation={baseline}
          />
          <ChatPanel
            tag="B" variant="experimental"
            title={t.experimentalTitle} desc={t.experimentalShort} t={t}
            persona={persona} userName={user_name}
            conversation={experimental}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      {topbar}
      <main className="page">
        <header className="hero">
          <div className="hero-copy">
            <h1 className="title">HistoChat</h1>
            <p className="intro">{t.intro}</p>
            <div className="links">
              <a href="#demo" className="link-button primary">{t.demo} <span aria-hidden="true">↓</span></a>
              <a href={PAPER_URL} target="_blank" rel="noopener noreferrer" className="paper-link">{t.paper} ↗</a>
            </div>
            <p className="authors">
              {AUTHORS.map((a, i) => (
                <span key={a.name}>
                  <a href={a.url} target="_blank" rel="noopener noreferrer">{a.name}</a>
                  {a.equal && <sup>*</sup>}
                  {i < AUTHORS.length - 1 && ", "}
                </span>
              ))}
            </p>
            <p className="equal-note"><sup>*</sup> {t.equal}</p>
          </div>
          <ExampleConversation t={t} />
        </header>

        <section className="section demo" id="demo" aria-labelledby="demo-heading">
          <div>
            <h2 className="section-heading" id="demo-heading">{t.conditionsHeading}</h2>
            <div className="conditions">
              <div className="condition baseline">
                <h3><span className="chat-tag">A</span>{t.baselineTitle}</h3>
                <p>{t.baselineDesc}</p>
              </div>
              <div className="condition experimental">
                <h3><span className="chat-tag">B</span>{t.experimentalTitle}</h3>
                <p>{t.experimentalDesc}</p>
              </div>
            </div>
            <p className="data-note model-note">{t.modelNote}</p>
          </div>
          <form className="demo-form" onSubmit={handleStart} noValidate>
            <div>
              <label className="field" htmlFor="figure">{t.figureLabel}</label>
              <input
                id="figure" maxLength={80} ref={figureRef} type="text" value={persona} required
                onChange={(e) => handlePersonaInput(e.target.value)}
                aria-invalid={showErrors && missingFigure}
                aria-describedby={showErrors && missingFigure ? "figure-error" : undefined}
                className="text-input"
              />
              {showErrors && missingFigure && <p role="alert" id="figure-error">{t.figureError}</p>}
              <div className="examples" role="group" aria-label={t.examples}>
                {EXAMPLES[language].map((name) => (
                  <button type="button" key={name} className="example"
                    aria-pressed={persona === name} onClick={() => handlePersonaInput(name)}>
                    {name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="field" htmlFor="nickname">{t.nameLabel}</label>
              <input
                id="nickname" maxLength={80} ref={nicknameRef} type="text" value={nickname} autoComplete="off"
                onChange={(e) => setNickname(e.target.value)}
                aria-invalid={showErrors && sameName}
                aria-describedby={showErrors && sameName ? "nickname-error" : undefined}
                placeholder={t.student} className="text-input"
              />
              {showErrors && sameName && <p role="alert" id="nickname-error">{t.nicknameError}</p>}
            </div>
            <button type="submit" className="start-button">{t.startChat} <span aria-hidden="true">→</span></button>
            <p className="data-note">{t.dataNote}</p>
          </form>
        </section>

        <figure className="teaser section">
          <a href="/teaser.jpg" target="_blank" rel="noopener noreferrer">
            <img src="/teaser.jpg" width="2400" height="1333" alt={t.imageAlt} loading="lazy" />
          </a>
          <figcaption>
            <span>{t.caption}</span>
            <a href="/teaser.jpg" target="_blank" rel="noopener noreferrer">{t.fullImage} ↗</a>
          </figcaption>
        </figure>

        <section className="section research">
          <p className="venue">{t.venue}</p>
          <h2 className="section-heading">
            <a href={PAPER_URL} target="_blank" rel="noopener noreferrer">{t.title} ↗</a>
          </h2>
          <h3>{t.abstractHeading}</h3>
          {t.abstract.map((p, i) => <p key={i} className="prose">{p}</p>)}
        </section>
      </main>

      <footer className="footer">
        <span>© 2025 the authors</span>
        <a href={PAPER_URL} target="_blank" rel="noopener noreferrer">doi.org/10.1145/3757534</a>
      </footer>
    </div>
  );
}

export default App;
