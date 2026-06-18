import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { OFFLINE_MODE } from '../config/offlineMode';
import { supabase } from '../lib/supabaseClient';
import './CommentEditor.css';

interface CommentEditorProps {
  postId: string;
  onCommentAdded?: () => void;
}

interface LocalComment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  likes: number;
  created_at: string;
  user: {
    nickname: string;
    avatar_emoji: string;
  };
}

const COMMENTS_KEY = 'xinyijian_comments';
const COMMENT_SUGGESTIONS = ['这个搭配很实用', '图片和说明都很清楚', '想看更多类似穿搭'];

const readLocalComments = (): LocalComment[] => {
  try {
    return JSON.parse(localStorage.getItem(COMMENTS_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveLocalComment = (comment: LocalComment) => {
  const comments = readLocalComments();
  localStorage.setItem(COMMENTS_KEY, JSON.stringify([comment, ...comments]));
};

export const CommentEditor: React.FC<CommentEditorProps> = ({ postId, onCommentAdded }) => {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const text = content.trim();
    if (!text) {
      setMessage('请输入评论内容');
      return;
    }

    if (!user) {
      setMessage('请先登录后再评论');
      return;
    }

    setIsSubmitting(true);
    setMessage('');

    const newComment: LocalComment = {
      id: `local_${Date.now()}`,
      post_id: postId,
      user_id: user.id,
      content: text,
      likes: 0,
      created_at: new Date().toISOString(),
      user: {
        nickname: user.nickname || '我',
        avatar_emoji: user.avatarEmoji || '👤',
      },
    };

    saveLocalComment(newComment);
    setContent('');
    setMessage('评论已发布');
    onCommentAdded?.();
    setIsSubmitting(false);

    if (!OFFLINE_MODE) {
      try {
        await supabase.from('comments').insert({
          post_id: postId,
          user_id: user.id,
          content: text,
          likes: 0,
          created_at: newComment.created_at,
        });
      } catch {
        setMessage('评论已保存在本地，网络恢复后可同步');
      }
    }

    window.setTimeout(() => setMessage(''), 2200);
  };

  const fillSuggestion = (text: string) => {
    setContent(text);
    setMessage('');
  };

  return (
    <div className="comment-editor">
      {user ? (
        <form onSubmit={handleSubmit} className="comment-form">
          <div className="comment-input-wrapper">
            <textarea
              className="comment-input"
              placeholder="写下你的评论..."
              value={content}
              onChange={(event) => setContent(event.target.value)}
              maxLength={500}
              rows={3}
              disabled={isSubmitting}
            />
            <span className="char-count">{content.length}/500</span>
          </div>
          <div className="comment-suggestions" aria-label="快捷评论">
            {COMMENT_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="comment-suggestion"
                onClick={() => fillSuggestion(suggestion)}
                disabled={isSubmitting}
              >
                {suggestion}
              </button>
            ))}
          </div>
          <div className="comment-actions">
            <button type="submit" className="submit-btn" disabled={isSubmitting || !content.trim()}>
              {isSubmitting ? '发送中...' : '发送评论'}
            </button>
          </div>
        </form>
      ) : (
        <div className="login-prompt">
          <span>请先登录才能发表评论</span>
          <button
            type="button"
            className="login-btn"
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'me' } }))}
          >
            去登录
          </button>
        </div>
      )}

      {message && <div className="message success">{message}</div>}
    </div>
  );
};
