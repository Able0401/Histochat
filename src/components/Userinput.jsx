import { useState } from 'react';

const Userinput = ({ loading, onSubmit, tag, t }) => {
  const [userInput, setUserInput] = useState("");

  const send = () => {
    if (loading || userInput.trim() === "") return;
    onSubmit(userInput.trim());
    setUserInput("");
  };

  const handleKeyDown = (e) => {
    // Safari ends the composition before this Enter arrives and marks it only with keyCode 229.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="composer">
      <textarea
        maxLength={2000}
        value={userInput}
        onChange={(e) => setUserInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t.message}
        aria-label={`${tag} ${t.message}`}
        enterKeyHint="send"
        rows={1}
        className="composer-input"
      />
      <button type="button" className="composer-send" onClick={send} disabled={loading || userInput.trim() === ""} aria-label={`${tag} ${t.send}`}>
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>
    </div>
  );
};

export default Userinput;
