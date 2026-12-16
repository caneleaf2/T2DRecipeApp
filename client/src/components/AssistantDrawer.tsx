import { FormEvent, KeyboardEvent as ReactKeyboardEvent, useEffect, useRef, useState } from 'react';
import { askAssistant } from '../api';
import type {
  AssistantActivity,
  AssistantMessage,
  AssistantRecipeSummary,
} from '../types';
import '../styles/AssistantDrawer.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onViewRecipe: (recipeId: string) => Promise<void>;
}

interface DisplayMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  recipes?: AssistantRecipeSummary[];
  activity?: AssistantActivity;
  model?: string;
}

const SUGGESTIONS = [
  'What can I make with chicken?',
  'Suggest a quick low-carb dinner',
  'Compare two easy recipes',
];

const MAX_SENT_MESSAGES = 10;
const MAX_INPUT_LENGTH = 2000;

function toRequestMessages(history: DisplayMessage[]): AssistantMessage[] {
  const recent = history.slice(-MAX_SENT_MESSAGES);
  const firstUserIndex = recent.findIndex(message => message.role === 'user');

  // The Messages API expects the conversation to begin with a user turn.
  // Dropping a leading assistant message after the window slides keeps that invariant.
  const fromUser = firstUserIndex > 0 ? recent.slice(firstUserIndex) : recent;
  return fromUser.map(message => ({ role: message.role, content: message.content }));
}

export default function AssistantDrawer({ isOpen, onClose, onViewRecipe }: Props) {
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [openingRecipeId, setOpeningRecipeId] = useState<string | null>(null);

  const messageIdRef = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const wasLoadingRef = useRef(false);

  const nextMessageId = (role: DisplayMessage['role']) => {
    messageIdRef.current += 1;
    return `${role}-${messageIdRef.current}`;
  };

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    inputRef.current?.focus();

    const getFocusableElements = (): HTMLElement[] => {
      const drawer = drawerRef.current;
      if (!drawer) return [];
      return Array.from(
        drawer.querySelectorAll<HTMLElement>(
          'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getFocusableElements();
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const focusOutsideDrawer = !drawerRef.current?.contains(active);

      if (event.shiftKey && (active === first || focusOutsideDrawer)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || focusOutsideDrawer)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const wasLoading = wasLoadingRef.current;
    wasLoadingRef.current = isLoading;

    if (isOpen && wasLoading && !isLoading) {
      inputRef.current?.focus();
    }
  }, [isLoading, isOpen]);

  useEffect(() => {
    const list = listRef.current;
    if (list) {
      list.scrollTop = list.scrollHeight;
    }
  }, [messages, isLoading]);

  const requestReply = async (history: DisplayMessage[]) => {
    setIsLoading(true);
    setError(null);

    const payload = toRequestMessages(history);

    try {
      const reply = await askAssistant(payload);
      setMessages(current => [
        ...current,
        {
          id: nextMessageId('assistant'),
          role: 'assistant',
          content: reply.reply,
          recipes: reply.recipes,
          activity: reply.activity,
          model: reply.model,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get a response from the AI service');
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = (rawText: string) => {
    const content = rawText.trim();
    if (!content || isLoading) return;

    const userMessage: DisplayMessage = {
      id: nextMessageId('user'),
      role: 'user',
      content,
    };
    const nextMessages = [...messages, userMessage];

    setMessages(nextMessages);
    setInput('');
    setError(null);
    setActionError(null);
    void requestReply(nextMessages);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleInputKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    // Do not submit while an IME is composing (for example, selecting a
    // Chinese or Japanese candidate with Enter).
    if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) {
      return;
    }

    if (event.key === 'Enter' && !event.shiftKey && !isLoading) {
      event.preventDefault();
      sendMessage(input);
    }
  };

  const handleRetry = () => {
    if (isLoading || messages.length === 0) return;
    if (messages[messages.length - 1].role !== 'user') return;
    void requestReply(messages);
  };

  const handleClear = () => {
    if (isLoading) return;
    setMessages([]);
    setInput('');
    setError(null);
    setActionError(null);
  };

  const handleOpenRecipe = async (recipeId: string) => {
    if (openingRecipeId) return;
    setActionError(null);
    setOpeningRecipeId(recipeId);
    try {
      await onViewRecipe(recipeId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to open that recipe.');
    } finally {
      setOpeningRecipeId(null);
    }
  };

  if (!isOpen) return null;

  const canRetry =
    !isLoading &&
    messages.length > 0 &&
    messages[messages.length - 1].role === 'user';

  return (
    <div className="assistant-overlay">
      <div className="assistant-backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        ref={drawerRef}
        className="assistant-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="assistant-title"
      >
        <header className="assistant-header">
          <div>
            <h2 id="assistant-title" className="assistant-title">Ask AI</h2>
            <p className="assistant-subtitle">Explore recipes from your saved collection</p>
          </div>
          <div className="assistant-header-actions">
            {messages.length > 0 && (
              <button
                type="button"
                className="assistant-header-btn"
                onClick={handleClear}
                disabled={isLoading}
              >
                Clear
              </button>
            )}
            <button
              type="button"
              className="assistant-close-btn"
              onClick={onClose}
              aria-label="Close assistant"
            >
              ×
            </button>
          </div>
        </header>

        <div className="assistant-messages" ref={listRef} role="log" aria-live="polite">
          {messages.length === 0 && (
            <div className="assistant-empty">
              <h3>What would you like to cook?</h3>
              <p>
                I can search your recipes, compare dishes, and help you find something
                diabetes-friendly from your collection.
              </p>
              <div className="assistant-suggestions">
                {SUGGESTIONS.map(suggestion => (
                  <button
                    key={suggestion}
                    type="button"
                    className="assistant-suggestion"
                    onClick={() => sendMessage(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map(message => (
            <article
              key={message.id}
              className={`assistant-message assistant-message-${message.role}`}
            >
              <span className="assistant-role">
                {message.role === 'user' ? 'You' : 'AI'}
              </span>
              <p className="assistant-message-text">{message.content}</p>

              {message.role === 'assistant' && message.recipes && message.recipes.length > 0 && (
                <div className="assistant-recipe-cards">
                  {message.recipes.map(recipe => (
                    <button
                      key={recipe.id}
                      type="button"
                      className="assistant-recipe-card"
                      onClick={() => handleOpenRecipe(recipe.id)}
                      disabled={openingRecipeId === recipe.id}
                    >
                      <span className="assistant-recipe-card-name">{recipe.name}</span>
                      <span className="assistant-recipe-card-meta">
                        {recipe.nutritionInfo.calories} kcal · {recipe.nutritionInfo.carbs}g carbs per serving
                      </span>
                      {recipe.tags.length > 0 && (
                        <span className="assistant-recipe-card-tags">
                          {recipe.tags.slice(0, 3).join(' · ')}
                        </span>
                      )}
                      <span className="assistant-recipe-card-action">
                        {openingRecipeId === recipe.id ? 'Opening...' : 'View recipe →'}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {message.role === 'assistant' && message.activity && (
                <details className="assistant-activity">
                  <summary>How the AI answered</summary>
                  <div className="assistant-activity-body">
                    <div className="assistant-activity-row">
                      <span className="assistant-activity-label">Tools</span>
                      <span>
                        {message.activity.tools.length > 0
                          ? message.activity.tools
                              .map(tool => `${tool.name} × ${tool.calls}`)
                              .join(', ')
                          : 'No tools needed'}
                      </span>
                    </div>
                    <div className="assistant-activity-row">
                      <span className="assistant-activity-label">Model</span>
                      <span>{message.model}</span>
                    </div>
                    <div className="assistant-activity-row">
                      <span className="assistant-activity-label">Tokens</span>
                      <span>
                        {message.activity.inputTokens.toLocaleString()} input ·{' '}
                        {message.activity.outputTokens.toLocaleString()} output
                      </span>
                    </div>
                  </div>
                </details>
              )}
            </article>
          ))}

          {isLoading && (
            <div className="assistant-loading" role="status">
              <span className="assistant-loading-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              Checking your recipes...
            </div>
          )}
        </div>

        {actionError && (
          <div className="assistant-error" role="alert">
            <span>{actionError}</span>
            <button
              type="button"
              className="assistant-error-btn"
              onClick={() => setActionError(null)}
            >
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <div className="assistant-error" role="alert">
            <span>{error}</span>
            {canRetry && (
              <button
                type="button"
                className="assistant-error-btn"
                onClick={handleRetry}
              >
                Retry
              </button>
            )}
          </div>
        )}

        <form className="assistant-composer" onSubmit={handleSubmit}>
          <label htmlFor="assistant-input" className="assistant-visually-hidden">
            Ask about recipes
          </label>
          <textarea
            id="assistant-input"
            ref={inputRef}
            className="assistant-input"
            value={input}
            onChange={event => setInput(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Ask about recipes..."
            rows={2}
            maxLength={MAX_INPUT_LENGTH}
            disabled={isLoading}
          />
          <button
            type="submit"
            className="btn btn-primary assistant-send-btn"
            disabled={isLoading || !input.trim()}
          >
            Send
          </button>
        </form>

        <p className="assistant-disclaimer">
          General information only — not medical advice. Nutrition values come from your saved
          recipes.
        </p>
      </aside>
    </div>
  );
}
