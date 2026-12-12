import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Send, MessageSquare } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SearchInput } from '../../components/common/SearchInput';
import { Avatar } from '../../components/common/Avatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { selectConversation, sendMessage } from '../../store/slices/messagesSlice';
import { cn, formatDateTime } from '../../utils/formatters';

export default function MessagesPage() {
  const dispatch = useDispatch();
  const { conversations, activeConversationId } = useSelector(
    (state) => state.messages
  );

  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');

  const filteredConversations = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.participantName.toLowerCase().includes(q) ||
        c.participantRole.toLowerCase().includes(q) ||
        c.tag.toLowerCase().includes(q) ||
        c.messages.some((m) => m.text.toLowerCase().includes(q))
    );
  }, [conversations, search]);

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ||
    filteredConversations[0] ||
    null;

  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim() || !activeConversation) return;
    dispatch(
      sendMessage({
        conversationId: activeConversation.id,
        text: draft,
      })
    );
    setDraft('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Messages Inbox"
        description="Coordinate enterprise procurement requests, logistics alerts, and internal operations."
      />

      <div className="surface-card grid min-h-[560px] grid-cols-1 overflow-hidden lg:grid-cols-12">
        {/* Thread List */}
        <div className="flex flex-col border-b border-border lg:col-span-4 lg:border-b-0 lg:border-r">
          <div className="border-b border-border p-3.5">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search conversations..."
              aria-label="Search messages"
            />
          </div>
          <div className="max-h-72 divide-y divide-border overflow-y-auto lg:max-h-[520px]">
            {filteredConversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-text-secondary">
                No conversations match "{search}".
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const lastMsg = conv.messages[conv.messages.length - 1];
                const isSelected = activeConversation?.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => dispatch(selectConversation(conv.id))}
                    className={cn(
                      'flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer',
                      isSelected ? 'bg-primary-soft/50' : 'hover:bg-bg-hover/80'
                    )}
                  >
                    <Avatar
                      src={conv.avatar}
                      name={conv.participantName}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-text-primary">
                          {conv.participantName}
                        </p>
                        {conv.unreadCount > 0 ? (
                          <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white tabular-nums">
                            {conv.unreadCount}
                          </span>
                        ) : null}
                      </div>
                      <p className="truncate text-[11px] text-text-muted">
                        {conv.participantRole}
                      </p>
                      <p className="mt-1 truncate text-xs text-text-secondary">
                        {lastMsg?.text}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Conversation View */}
        <div className="flex flex-col lg:col-span-8">
          {activeConversation ? (
            <>
              <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    src={activeConversation.avatar}
                    name={activeConversation.participantName}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="truncate text-sm font-semibold text-text-primary">
                        {activeConversation.participantName}
                      </h2>
                      <Badge variant="primary">{activeConversation.tag}</Badge>
                    </div>
                    <p className="truncate text-xs text-text-secondary">
                      {activeConversation.participantRole} ·{' '}
                      {activeConversation.participantEmail}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto bg-bg-canvas/40 p-5 max-h-[390px]">
                {activeConversation.messages.map((msg) => {
                  const isMe = msg.sender === 'me';
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        'flex flex-col',
                        isMe ? 'items-end' : 'items-start'
                      )}
                    >
                      <div
                        className={cn(
                          'max-w-[82%] rounded-[var(--radius-lg)] px-4 py-2.5 text-xs leading-relaxed shadow-xs sm:text-sm',
                          isMe
                            ? 'bg-primary text-primary-foreground'
                            : 'border border-border bg-bg-surface text-text-primary'
                        )}
                      >
                        {msg.text}
                      </div>
                      <span className="mt-1 text-[10px] text-text-muted">
                        {formatDateTime(msg.timestamp)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2.5 border-t border-border bg-bg-surface p-3.5"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Reply to ${activeConversation.participantName}...`}
                  aria-label="Message reply input"
                  className="h-10 flex-1 rounded-[var(--radius-md)] border border-border bg-bg-subtle/50 px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:bg-bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  rightIcon={Send}
                  disabled={!draft.trim()}
                >
                  Send
                </Button>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <MessageSquare className="h-8 w-8 text-text-muted" />
              <p className="mt-2 text-sm font-medium text-text-primary">
                Select a conversation
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
