const post = async (body, signal) => {
  const r = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!r.ok) throw Object.assign(new Error(`chat ${r.status}`), { status: r.status });
  const { message } = await r.json();
  if (typeof message !== 'string' || !message.trim()) throw new Error('chat returned no text');
  return message;
};

export const CallGPTBaseline = ({ input_persona, prompt, pastchatlog, user_name, language, signal }) =>
  post({ variant: 'baseline', persona: input_persona, prompt, pastchatlog, user_name, language }, signal);

export const CallGPTAdvanced = ({ input_persona, prompt, pastchatlog, user_name, input_learning_obejctive, language, signal }) =>
  post({ variant: 'experimental', persona: input_persona, prompt, pastchatlog, user_name, learning_objective: input_learning_obejctive, language }, signal);
