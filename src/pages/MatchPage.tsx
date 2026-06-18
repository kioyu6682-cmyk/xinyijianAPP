import React, { useCallback, useMemo, useRef, useState } from 'react';
import { useWardrobeContext } from '../context/WardrobeContext';
import type { ClothingItem, Outfit, OutfitItem, StyleType } from '../types';
import { getWardrobeItemImage } from '../utils/wardrobeImages';
import './MatchPage.css';

const LOOKS = [
  {
    id: 'l1',
    title: '简约通勤',
    sub: '防风外层 + 针织内搭',
    wears: 12,
    grad: 'linear-gradient(145deg, #3d4a5c 0%, #2a3038 100%)',
    detail: '适合微雨与室内外温差，强调利落肩线与垂坠下装。',
  },
  {
    id: 'l2',
    title: '温柔知性',
    sub: '丝质 + 半裙轮廓',
    wears: 6,
    grad: 'linear-gradient(145deg, #8b7355 0%, #5c4d3d 100%)',
    detail: '利用材质对比与收腰线条，适合会议与约会转场。',
  },
  {
    id: 'l3',
    title: '周末冒险',
    sub: '风格盲盒推荐',
    wears: 2,
    grad: 'linear-gradient(145deg, #2d6a4f 0%, #1b4332 100%)',
    detail: '在色相环上试探邻近色，保持一件中性色锚点单品。',
  },
  {
    id: 'l4',
    title: '雨日机能',
    sub: '防风层 + 快干内搭',
    wears: 5,
    grad: 'linear-gradient(145deg, #4a5568 0%, #2d3748 100%)',
    detail: '应对湿滑路面与室内外温差，鞋履优先防滑与易打理材质。',
  },
  {
    id: 'l5',
    title: '约会柔光',
    sub: '针织 + 缎面点缀',
    wears: 4,
    grad: 'linear-gradient(145deg, #b76e79 0%, #6b3d4a 100%)',
    detail: '低饱和粉与灰调金属配饰，保持光线下的柔和反光层次。',
  },
];

const styleLabel: Record<string, string> = {
  minimalist: '简约',
  casual: '休闲',
  business: '商务',
  vintage: '复古',
  sporty: '运动',
  bohemian: '波西米亚',
  luxury: '精致',
  sweet: '甜美',
  edgy: '酷感',
  preppy: '学院',
  classic: '经典',
  elegant: '优雅',
  streetwear: '街头',
  natural: '自然',
  romantic: '浪漫',
};

const getSleepingDays = (item: ClothingItem) => {
  if (!item.lastWorn) return 999;
  return Math.floor((Date.now() - new Date(item.lastWorn).getTime()) / 86400000);
};

const uniqueItems = (items: ClothingItem[]) =>
  items.filter((item, index, all) => all.findIndex((x) => x.id === item.id) === index);

export const MatchPage: React.FC = () => {
  const { items, isLoading } = useWardrobeContext();
  const [toast, setToast] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [collisionSeed, setCollisionSeed] = useState(0);
  const [lookIndex, setLookIndex] = useState(0);
  const lookScrollRef = useRef<HTMLDivElement | null>(null);

  const collision = useMemo(() => {
    const available = items.filter((item) => !item.isArchived);
    const sleepingItems = available
      .filter((item) => getSleepingDays(item) > 30)
      .sort((a, b) => getSleepingDays(b) - getSleepingDays(a));
    const anchor = sleepingItems[collisionSeed % Math.max(sleepingItems.length, 1)] || available[0];

    if (!anchor) return null;

    const oppositeCategory = anchor.category === 'tops'
      ? 'bottoms'
      : anchor.category === 'bottoms'
        ? 'tops'
        : anchor.category === 'dresses'
          ? 'outerwear'
          : 'tops';
    const contrast = available.find((item) => item.id !== anchor.id && item.category === oppositeCategory)
      || available.find((item) => item.id !== anchor.id && item.category !== anchor.category);
    const shoes = available.find((item) => item.category === 'shoes' && item.id !== anchor.id && item.id !== contrast?.id);
    const bag = available.find((item) => item.category === 'bags' && item.id !== anchor.id && item.id !== contrast?.id);
    const selectedItems = uniqueItems([anchor, contrast, shoes, bag].filter(Boolean) as ClothingItem[]).slice(0, 4);
    const mainStyle = (anchor.style[0] || 'minimalist') as StyleType;
    const twistStyle = (contrast?.style.find((style) => !anchor.style.includes(style)) || contrast?.style[0] || 'casual') as StyleType;
    const outfitItems: OutfitItem[] = selectedItems.map((item, index) => ({
      itemId: item.id,
      position: index + 1,
      layer: item.category === 'outerwear' ? 3 : item.category === 'tops' || item.category === 'dresses' ? 2 : 1,
    }));
    const title = `${anchor.name} × ${contrast?.name || '日常基础款'}`;
    const reason = [
      `唤醒沉睡 ${getSleepingDays(anchor)} 天的「${anchor.name}」`,
      `用${styleLabel[twistStyle] || twistStyle}风格打破${styleLabel[mainStyle] || mainStyle}惯性`,
      shoes ? `加入「${shoes.name}」让整套更容易出门` : '保留一件中性色单品稳定整体',
    ];

    const outfit: Outfit = {
      id: `collision-${anchor.id}-${contrast?.id || 'base'}-${collisionSeed}`,
      name: `灵感碰撞 · ${anchor.name}`,
      items: outfitItems,
      occasion: 'commute',
      style: twistStyle,
      season: 'all',
      isAiGenerated: true,
      thumbnail: selectedItems.map((item) => item.thumbnail).join(''),
      wearCount: 0,
      isFavorite: false,
      tags: ['灵感碰撞', styleLabel[twistStyle] || twistStyle],
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: anchor.userId,
      likes: 0,
      isPublic: false,
    };

    return { anchor, contrast, selectedItems, title, reason, outfit };
  }, [items, collisionSeed]);

  const handleSaveOutfit = (outfit: Outfit) => {
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      setToast(`已保存「${outfit.name}」· 实践次数将随穿着记录累加`);
      window.setTimeout(() => setToast(null), 2600);
    }, 400);
  };

  const updateLookIndex = useCallback(() => {
    const scroller = lookScrollRef.current;
    const card = scroller?.querySelector<HTMLElement>('.look-card');
    if (!scroller || !card) return;

    const gap = 12;
    const step = card.offsetWidth + gap;
    setLookIndex(Math.round(scroller.scrollLeft / step));
  }, []);

  const scrollLooks = useCallback((direction: -1 | 1) => {
    const scroller = lookScrollRef.current;
    const card = scroller?.querySelector<HTMLElement>('.look-card');
    if (!scroller || !card) return;

    const gap = 12;
    const step = card.offsetWidth + gap;
    const nextIndex = Math.min(Math.max(lookIndex + direction, 0), LOOKS.length - 1);
    scroller.scrollTo({ left: nextIndex * step, behavior: 'smooth' });
    setLookIndex(nextIndex);
  }, [lookIndex]);

  return (
    <div className="match-page">
      <header className="match-header">
        <div className="match-header__row">
          <div>
            <p className="match-kicker">虚拟画板 · 场景试穿</p>
            <h1 className="match-title">搭配室</h1>
            <p className="match-sub">灵感碰撞会从沉睡单品里抽取一个主角，和风格反差单品组合出新的试穿方案。</p>
          </div>
          <button
            type="button"
            className="match-header__btn"
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'prompts' } }))}
            title="AI提示词"
          >
            💡
          </button>
        </div>
      </header>

      <section className="collision-panel" aria-label="灵感碰撞">
        <div className="collision-panel__header">
          <div>
            <p className="collision-panel__kicker">灵感碰撞</p>
            <h2 className="collision-panel__title">{collision?.title || '等待衣橱单品'}</h2>
          </div>
          <button
            type="button"
            className="collision-panel__shuffle"
            disabled={!collision || isLoading}
            onClick={() => setCollisionSeed((seed) => seed + 1)}
          >
            换一组
          </button>
        </div>

        {collision ? (
          <>
            <div className="collision-images">
              {collision.selectedItems.map((item, index) => (
                <div key={item.id} className={`collision-image collision-image--${index + 1}`}>
                  <img src={getWardrobeItemImage(item)} alt={item.name} loading="lazy" />
                  <span>{item.name}</span>
                </div>
              ))}
            </div>
            <div className="collision-reasons">
              {collision.reason.map((reason) => (
                <span key={reason} className="collision-reason">{reason}</span>
              ))}
            </div>
            <div className="collision-actions">
              <button
                type="button"
                className="collision-action collision-action--primary"
                onClick={() => handleSaveOutfit(collision.outfit)}
                disabled={saving}
              >
                {saving ? '保存中...' : '保存这组灵感'}
              </button>
            </div>
          </>
        ) : (
          <p className="collision-empty">衣橱里还没有可碰撞的单品，先添加几件衣物再回来试试。</p>
        )}
      </section>

      <section className="match-recs">
        <div className="match-recs__head">
          <div>
            <h2 className="match-recs__title">AI 推荐搭配</h2>
            <p className="match-recs__hint">点按卡片查看叙事；向右滑动浏览更多推荐</p>
          </div>
          <div className="match-recs__controls" aria-label="切换 AI 推荐搭配">
            <button
              type="button"
              className="match-recs__nav"
              onClick={() => scrollLooks(-1)}
              disabled={lookIndex === 0}
              aria-label="上一组推荐"
            >
              ‹
            </button>
            <button
              type="button"
              className="match-recs__nav"
              onClick={() => scrollLooks(1)}
              disabled={lookIndex >= LOOKS.length - 1}
              aria-label="下一组推荐"
            >
              ›
            </button>
          </div>
        </div>
        <div className="match-recs__strip">
          <div
            ref={lookScrollRef}
            className="match-recs__scroll"
            aria-label="AI 推荐搭配横向列表"
            onScroll={updateLookIndex}
          >
            {LOOKS.map((look) => (
              <button
                key={look.id}
                type="button"
                className="look-card look-card--btn"
                onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'outfit-detail', detailId: look.id } }))}
              >
                <div className="look-card__visual" style={{ background: look.grad }}>
                  <span className="look-card__badge">实践 {look.wears} 次</span>
                </div>
                <h3 className="look-card__name">{look.title}</h3>
                <p className="look-card__sub">{look.sub}</p>
              </button>
            ))}
          </div>
          <div className="match-recs__fade" aria-hidden />
        </div>
        <div className="match-recs__dots" aria-hidden>
          {LOOKS.map((look, index) => (
            <span key={look.id} className={`match-recs__dot ${lookIndex === index ? 'active' : ''}`} />
          ))}
        </div>
      </section>

      {toast && <div className="toast toast--match">{toast}</div>}
    </div>
  );
};
