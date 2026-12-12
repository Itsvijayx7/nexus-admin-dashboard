import { createSlice } from '@reduxjs/toolkit';
import {
  getSeededConversations,
  persistConversations,
} from '../../services/communicationService';
import { INITIAL_CONVERSATIONS } from '../../data/mockMessages';

const initialConversations = getSeededConversations();

const messagesSlice = createSlice({
  name: 'messages',
  initialState: {
    conversations: initialConversations,
    activeConversationId: initialConversations[0]?.id || null,
  },
  reducers: {
    selectConversation(state, action) {
      state.activeConversationId = action.payload;
      const conv = state.conversations.find((c) => c.id === action.payload);
      if (conv && conv.unreadCount > 0) {
        conv.unreadCount = 0;
        persistConversations(state.conversations);
      }
    },
    sendMessage(state, action) {
      const { conversationId, text } = action.payload;
      const conv = state.conversations.find((c) => c.id === conversationId);
      if (!conv || !text.trim()) return;

      const now = new Date().toISOString();
      conv.messages.push({
        id: `m_${Date.now()}`,
        sender: 'me',
        text: text.trim(),
        timestamp: now,
      });
      conv.updatedAt = now;
      conv.unreadCount = 0;

      // Move active conversation near top
      state.conversations = [
        conv,
        ...state.conversations.filter((c) => c.id !== conversationId),
      ];
      persistConversations(state.conversations);
    },
    markConversationRead(state, action) {
      const conv = state.conversations.find((c) => c.id === action.payload);
      if (conv) {
        conv.unreadCount = 0;
        persistConversations(state.conversations);
      }
    },
    resetMessages(state) {
      state.conversations = INITIAL_CONVERSATIONS;
      state.activeConversationId = INITIAL_CONVERSATIONS[0]?.id || null;
      persistConversations(INITIAL_CONVERSATIONS);
    },
  },
});

export const {
  selectConversation,
  sendMessage,
  markConversationRead,
  resetMessages,
} = messagesSlice.actions;

export default messagesSlice.reducer;
