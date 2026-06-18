import React, { useState, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import outfitCommuteImage from '../assets/detail-images/outfit-commute.png';
import clothingWhiteBlouseImage from '../assets/detail-images/clothing-white-blouse.png';
import communityBeltDressImage from '../assets/detail-images/community-belt-dress.png';
import ecoFootprintImage from '../assets/detail-images/eco-footprint.png';
import aiPromptsImage from '../assets/detail-images/ai-prompts.png';
import './HomePage.css';

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [inspirationIndex, setInspirationIndex] = useState(0);
  const [inspireListOpen, setInspireListOpen] = useState(false);
  const [promptDetailOpen, setPromptDetailOpen] = useState(false);
  const inspirationScrollRef = useRef<HTMLDivElement | null>(null);

  const formatDate = (date: Date) =>
    date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });

  const navigate = (page: 'home' | 'wardrobe' | 'match' | 'community' | 'me' | 'prompts' | 'outfit-detail' | 'post-detail' | 'style-detail', detailId?: string) => {
    window.dispatchEvent(new CustomEvent('navigate', { detail: { page, detailId } }));
  };

  const updateInspirationIndex = useCallback(() => {
    const scroller = inspirationScrollRef.current;
    const card = scroller?.querySelector<HTMLElement>('.inspiration-card');
    if (!scroller || !card) return;

    const gap = 16;
    const step = card.offsetWidth + gap;
    setInspirationIndex(Math.round(scroller.scrollLeft / step));
  }, []);

  const scrollInspiration = useCallback((direction: -1 | 1) => {
    const scroller = inspirationScrollRef.current;
    const card = scroller?.querySelector<HTMLElement>('.inspiration-card');
    if (!scroller || !card) return;

    const cardCount = scroller.querySelectorAll('.inspiration-card').length;
    const gap = 16;
    const step = card.offsetWidth + gap;
    const nextIndex = Math.min(Math.max(inspirationIndex + direction, 0), cardCount - 1);

    scroller.scrollTo({ left: nextIndex * step, behavior: 'smooth' });
    setInspirationIndex(nextIndex);
  }, [inspirationIndex]);

  const displayName = user?.nickname ?? '访客';
  const profileEmoji = user?.avatarEmoji ?? '\u25C9';

  return (
    <div className="home-page">
      <header className="home-header">
        <div className="home-header__row">
          <div>
            <p className="home-kicker">我的穿搭仪表盘</p>
            <h1 className="greeting">
              {new Date().getHours() < 12 ? '早上好' : new Date().getHours() < 18 ? '下午好' : '晚上好'}，{displayName}
            </h1>
            <p className="date">{formatDate(new Date())}</p>
            {!user && (
              <button type="button" className="home-login-hint" onClick={() => navigate('me')}>
                登录账号以同步数据 →
              </button>
            )}
          </div>
          <div className="home-header__actions">
            <button
              className="home-header__btn"
              onClick={() => navigate('prompts')}
              title="AI提示词"
            >
              💡
            </button>
            <button type="button" className="home-profile-chip" onClick={() => navigate('me')} aria-label="我的">
              <span aria-hidden>{profileEmoji}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="quick-actions">
        <button type="button" className="quick-btn" onClick={() => window.dispatchEvent(new CustomEvent('openModal', { detail: { type: 'upload' } }))}>
          <div className="quick-icon">＋</div>
          <span className="quick-label">本地入橱</span>
        </button>
        <button type="button" className="quick-btn" onClick={() => navigate('match')}>
          <div className="quick-icon quick-icon--accent">✦</div>
          <span className="quick-label">AI 搭配</span>
        </button>
        <button type="button" className="quick-btn" onClick={() => navigate('wardrobe')}>
          <div className="quick-icon">⌘</div>
          <span className="quick-label">智能衣橱</span>
        </button>
        <button type="button" className="quick-btn" onClick={() => navigate('style-detail')}>
          <div className="quick-icon">📈</div>
          <span className="quick-label">穿搭报告</span>
        </button>
      </div>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">灵感速递</h2>
          <button type="button" className="see-all" onClick={() => setInspireListOpen(true)}>
            查看全部 →
          </button>
        </div>
        <div
          ref={inspirationScrollRef}
          className="inspiration-scroll"
          aria-label="灵感速递滑动列表"
          onScroll={updateInspirationIndex}
        >
          <article
            className="inspiration-card inspiration-card--mag inspiration-card--click"
            role="button"
            tabIndex={0}
            onClick={() => navigate('outfit-detail', 'l1')}
            onKeyDown={(e) => e.key === 'Enter' && navigate('outfit-detail', 'l1')}
          >
            <div className="inspiration-type">新衣搭配</div>
            <h3>新牛仔裤的三条故事线</h3>
            <p>检测到高腰直筒牛仔裤入橱，基于现有单品生成通勤 / 约会 / 周末三套叙事。</p>
            <div className="inspiration-visual" aria-hidden>
              <img src={outfitCommuteImage} alt="" loading="lazy" />
            </div>
            <button
              type="button"
              className="inspiration-cta"
              onClick={(e) => {
                e.stopPropagation();
                navigate('outfit-detail', 'l1');
              }}
            >
              打开搭配室
            </button>
          </article>
          <article
            className="inspiration-card inspiration-card--amber inspiration-card--click"
            role="button"
            tabIndex={0}
            onClick={() => navigate('outfit-detail', 'l2')}
            onKeyDown={(e) => e.key === 'Enter' && navigate('outfit-detail', 'l2')}
          >
            <div className="inspiration-type">衣橱动态</div>
            <h3>沉睡单品唤醒</h3>
            <p>丝质衬衫已许久未出场，不妨与半裙、细腰带组成「美术馆午后」look。</p>
            <div className="inspiration-visual inspiration-visual--soft" aria-hidden>
              <img src={clothingWhiteBlouseImage} alt="" loading="lazy" />
            </div>
            <button
              type="button"
              className="inspiration-cta"
              onClick={(e) => {
                e.stopPropagation();
                navigate('outfit-detail', 'l2');
              }}
            >
              去衣橱看看
            </button>
          </article>
          <article
            className="inspiration-card inspiration-card--green inspiration-card--click"
            role="button"
            tabIndex={0}
            onClick={() => navigate('post-detail', 'u11')}
            onKeyDown={(e) => e.key === 'Enter' && navigate('post-detail', 'u11')}
          >
            <div className="inspiration-type">社区挑战</div>
            <h3>本周：腰带魔法</h3>
            <p>用一条腰带重构旧装的轮廓。完成挑战可解锁风格盲盒与环保勋章。</p>
            <div className="inspiration-visual inspiration-visual--green" aria-hidden>
              <img src={communityBeltDressImage} alt="" loading="lazy" />
            </div>
            <button
              type="button"
              className="inspiration-cta"
              onClick={(e) => {
                e.stopPropagation();
                navigate('post-detail', 'u11');
              }}
            >
              参与挑战
            </button>
          </article>
        </div>
        <div className="inspiration-slider" aria-label="灵感速递切换">
          <button
            type="button"
            className="inspiration-slider__btn"
            onClick={() => scrollInspiration(-1)}
            disabled={inspirationIndex === 0}
            aria-label="上一条灵感"
          >
            ‹
          </button>
          <div className="inspiration-slider__dots" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`inspiration-slider__dot ${inspirationIndex === i ? 'active' : ''}`}
              />
            ))}
          </div>
          <button
            type="button"
            className="inspiration-slider__btn"
            onClick={() => scrollInspiration(1)}
            disabled={inspirationIndex === 2}
            aria-label="下一条灵感"
          >
            ›
          </button>
        </div>
      </section>

      <section className="section">
        <h2 className="section-title">理性衣橱 · 环保足迹</h2>
        <button type="button" className="eco-card eco-card--btn" onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'eco-detail' } }))}>
          <img src={ecoFootprintImage} alt="" className="eco-card-image" loading="lazy" />
          <div className="eco-content">
            <div>
              <div className="eco-label">本月少购替代碳排</div>
              <div className="eco-value">12.5 kg</div>
            </div>
            <div className="eco-icon" aria-hidden>
              🌱
            </div>
          </div>
          <p className="eco-desc">通过复用现有单品完成穿搭决策，你本月已减少约 3 件冲动型购入。点按查看明细</p>
        </button>
      </section>

      {inspireListOpen && (
        <div
          className="sheet-overlay sheet-overlay--light"
          role="presentation"
          onClick={() => setInspireListOpen(false)}
        >
          <div
            className="sheet sheet--list"
            role="dialog"
            aria-labelledby="inspire-list-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet__grab" />
            <h2 id="inspire-list-title" className="sheet-list-title">
              灵感速递 · 全部
            </h2>
            <ul className="sheet-inspire-list">
              <li>
                <button type="button" onClick={() => { setInspireListOpen(false); navigate('outfit-detail', 'l1'); }}>
                  新牛仔裤的三条故事线
                </button>
              </li>
              <li>
                <button type="button" onClick={() => { setInspireListOpen(false); navigate('outfit-detail', 'l2'); }}>
                  沉睡单品唤醒 · 丝质衬衫
                </button>
              </li>
              <li>
                <button type="button" onClick={() => { setInspireListOpen(false); navigate('post-detail', 'u11'); }}>
                  社区挑战 · 腰带魔法
                </button>
              </li>
            </ul>
            <button type="button" className="sheet-btn sheet-btn--primary" onClick={() => setInspireListOpen(false)}>
              关闭
            </button>
          </div>
        </div>
      )}

      {promptDetailOpen && (
        <div className="sheet-overlay sheet-overlay--light" role="presentation" onClick={() => setPromptDetailOpen(false)}>
          <div className="sheet sheet--prompt" role="dialog" aria-labelledby="prompt-title" onClick={(e) => e.stopPropagation()}>
            <div className="sheet__grab" />
            <h2 id="prompt-title" className="sheet-list-title">
              AI提示词详情
            </h2>
            <p className="sheet-desc">查看首页模块使用的AI提示词，了解系统如何为你生成穿搭推荐</p>
            <div className="prompt-list">
              <div className="prompt-item">
                <img className="prompt-item__image" src={aiPromptsImage} alt="" loading="lazy" />
                <h3 className="prompt-item__title">智能穿搭推荐</h3>
                <p className="prompt-item__desc">根据天气、场合和用户风格偏好，生成个性化穿搭方案</p>
              </div>
              <div className="prompt-item">
                <img className="prompt-item__image" src={outfitCommuteImage} alt="" loading="lazy" />
                <h3 className="prompt-item__title">天气适配建议</h3>
                <p className="prompt-item__desc">根据天气变化提供穿搭调整建议</p>
              </div>
            </div>
            <button type="button" className="sheet-btn sheet-btn--primary" onClick={() => setPromptDetailOpen(false)}>
              关闭
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
