import React, { useEffect, useState } from 'react';
import { OFFLINE_MODE } from '../config/offlineMode';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabaseClient';
import './CommentList.css';

interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  likes: number;
  created_at: string;
  user?: {
    nickname: string;
    avatar_emoji: string;
  };
}

interface CommentListProps {
  postId: string;
}

const COMMENTS_KEY = 'xinyijian_comments';
const LIKED_COMMENTS_KEY = 'xinyijian_liked_comments';

const readStoredArray = <T,>(key: string): T[] => {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
};

const writeStoredArray = <T,>(key: string, value: T[]) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const withTimeout = async <T,>(promise: Promise<T>, timeout = 1800): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => window.setTimeout(() => reject(new Error('request timeout')), timeout)),
  ]);
};

const normalizeComment = (item: any): Comment => ({
  id: item.id,
  post_id: item.post_id,
  user_id: item.user_id,
  content: item.content,
  likes: item.likes ?? 0,
  created_at: item.created_at,
  user: item.user || item.users || { nickname: '匿名用户', avatar_emoji: '👤' },
});

export const CommentList: React.FC<CommentListProps> = ({ postId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [likedCommentIds, setLikedCommentIds] = useState<string[]>(() => readStoredArray<string>(LIKED_COMMENTS_KEY));

  useEffect(() => {
    let active = true;

    const loadComments = async () => {
      setLoading(true);
      const localComments = readStoredArray<Comment>(COMMENTS_KEY)
        .filter((comment) => comment.post_id === postId)
        .map(normalizeComment);
      const allComments: Comment[] = [...localComments];

      if (!OFFLINE_MODE) {
        try {
          const result = await withTimeout(
            Promise.resolve(
              supabase
              .from('comments')
              .select('*, users(nickname, avatar_emoji)')
              .eq('post_id', postId)
              .order('created_at', { ascending: false }),
            ),
          );

          if (!result.error && result.data) {
            allComments.push(...result.data.map(normalizeComment));
          }
        } catch {
          // Keep local comments usable when the network or Supabase is slow.
        }
      }

      const uniqueComments = allComments
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .filter((comment, index, list) => index === list.findIndex((item) => item.id === comment.id));

      if (active) {
        setComments(uniqueComments);
        setLoading(false);
      }
    };

    loadComments();
    return () => {
      active = false;
    };
  }, [postId]);

  const handleLike = async (commentId: string) => {
    if (!user) {
      window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'me' } }));
      return;
    }

    const alreadyLiked = likedCommentIds.includes(commentId);
    const delta = alreadyLiked ? -1 : 1;
    const nextLikedIds = alreadyLiked
      ? likedCommentIds.filter((id) => id !== commentId)
      : [...likedCommentIds, commentId];

    setLikedCommentIds(nextLikedIds);
    writeStoredArray(LIKED_COMMENTS_KEY, nextLikedIds);

    setComments((current) =>
      current.map((comment) =>
        comment.id === commentId ? { ...comment, likes: Math.max(0, comment.likes + delta) } : comment,
      ),
    );

    const storedComments = readStoredArray<Comment>(COMMENTS_KEY);
    const nextStoredComments = storedComments.map((comment) =>
      comment.id === commentId ? { ...comment, likes: Math.max(0, (comment.likes ?? 0) + delta) } : comment,
    );
    writeStoredArray(COMMENTS_KEY, nextStoredComments);

    if (!OFFLINE_MODE && !commentId.startsWith('local_')) {
      const target = comments.find((comment) => comment.id === commentId);
      if (target) {
        try {
          await supabase
            .from('comments')
            .update({ likes: Math.max(0, target.likes + delta) })
            .eq('id', commentId);
        } catch {
          // The optimistic local state is kept so the UI remains responsive.
        }
      }
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const diff = Date.now() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 30) return `${days}天前`;
    return date.toLocaleDateString('zh-CN');
  };

  if (loading) {
    return (
      <div className="comment-list">
        <div className="loading">正在加载评论...</div>
      </div>
    );
  }

  return (
    <div className="comment-list">
      {comments.length === 0 ? (
        <div className="empty-state">
          <span>暂无评论，快来发表第一条评论吧！</span>
        </div>
      ) : (
        comments.map((comment) => {
          const liked = likedCommentIds.includes(comment.id);

          return (
            <div key={comment.id} className="comment-item">
              <div className="comment-avatar">{comment.user?.avatar_emoji || '👤'}</div>
              <div className="comment-content">
                <div className="comment-header">
                  <span className="comment-author">{comment.user?.nickname || '匿名用户'}</span>
                  <span className="comment-time">{formatTime(comment.created_at)}</span>
                </div>
                <p className="comment-text">{comment.content}</p>
                <div className="comment-footer">
                  <button
                    type="button"
                    className={`like-btn ${liked ? 'is-liked' : ''}`}
                    onClick={() => handleLike(comment.id)}
                  >
                    <span className="like-icon">♥</span>
                    <span className="like-count">{comment.likes}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};
