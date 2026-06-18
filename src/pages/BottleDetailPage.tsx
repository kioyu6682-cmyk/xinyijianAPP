import React, { useRef, useState } from 'react';
import { BackIcon, DressIcon, ScarfIcon, ShoeIcon } from '../components/Icons';
import { BOTTLES, type BottleIcon, type BottleStatus, type CommunityBottle } from '../data/communityBottles';
import { createDetailImage } from '../utils/detailImages';
import './BottleDetailPage.css';

interface BottleDetailPageProps {
  bottleId: string;
  onBack: () => void;
}

type ExchangeMethod = '线下自提' | '环保快递' | '都可以';
type MatchStep = 'form' | 'result';

interface MatchFormState {
  city: string;
  district: string;
  method: ExchangeMethod;
  contact: string;
  note: string;
}

interface MatchResult {
  matchId: string;
  score: number;
  receiver: string;
  eta: string;
  handoff: string;
  nextSteps: string[];
}

const getBottleIcon = (iconType: BottleIcon, size = 24) => {
  switch (iconType) {
    case 'dress':
      return <DressIcon size={size} />;
    case 'shoe':
      return <ShoeIcon size={size} />;
    case 'scarf':
      return <ScarfIcon size={size} />;
    default:
      return <DressIcon size={size} />;
  }
};

const getActionText = (status: BottleStatus) => {
  if (status === '待认领') return '认领漂流瓶';
  if (status === '已匹配') return '查看交接进度';
  return '发起同城匹配';
};

const getImageSymbol = (iconType: BottleIcon) => {
  if (iconType === 'shoe') return '鞋';
  if (iconType === 'scarf') return '巾';
  return '裙';
};

const getDefaultMatchForm = (city: string): MatchFormState => ({
  city,
  district: '',
  method: '都可以',
  contact: '',
  note: '',
});

const createMatchResult = (bottle: CommunityBottle, form: MatchFormState): MatchResult => {
  const sameCity = form.city.trim() === bottle.city;
  const score = sameCity ? 96 : 88;
  const district = form.district.trim() || '同城核心区';
  const method = form.method === '都可以' ? '线下自提优先，必要时环保快递' : form.method;

  return {
    matchId: `${bottle.id.toUpperCase()}-${Date.now().toString().slice(-4)}`,
    score,
    receiver: `${form.city.trim() || bottle.city}${district}候选用户`,
    eta: sameCity ? '预计 24 小时内完成双方确认' : '预计 48 小时内完成跨区确认',
    handoff: method,
    nextSteps: [
      `确认 ${bottle.name} 的尺码、成色和领取时间`,
      `通过 ${method} 完成交接`,
      '交接完成后写入环保收益和漂流记录',
    ],
  };
};

const getExistingResult = (bottle: CommunityBottle): MatchResult => ({
  matchId: `${bottle.id.toUpperCase()}-MATCHED`,
  score: 96,
  receiver: `${bottle.city}同城候选用户`,
  eta: '已进入交接确认，等待双方选择时间',
  handoff: '线下自提 / 环保快递待确认',
  nextSteps: [
    `复核 ${bottle.name} 的尺码和成色`,
    '确认自提地点或环保快递地址',
    '完成交接后更新流转进度',
  ],
});

export const BottleDetailPage: React.FC<BottleDetailPageProps> = ({ bottleId, onBack }) => {
  const [toast, setToast] = useState<string | null>(null);
  const [isMatchOpen, setIsMatchOpen] = useState(false);
  const [matchStep, setMatchStep] = useState<MatchStep>('form');
  const [matchForm, setMatchForm] = useState<MatchFormState>(() => getDefaultMatchForm(''));
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const bottle = BOTTLES.find((item) => item.id === bottleId) ?? BOTTLES[0];

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2400);
  };

  const fallbackImage = (caption: string) =>
    createDetailImage({
      title: bottle.name,
      subtitle: caption,
      icon: getImageSymbol(bottle.icon),
      from: '#fff8f5',
      to: '#f5e3e6',
    });

  const scrollGallery = (direction: 'prev' | 'next') => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    const firstItem = gallery.querySelector<HTMLElement>('.bottle-detail-gallery__item');
    const distance = firstItem ? firstItem.offsetWidth + 12 : gallery.clientWidth * 0.86;
    gallery.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  const openMatchFlow = () => {
    setMatchForm(getDefaultMatchForm(bottle.city));
    setMatchResult(bottle.status === '已匹配' ? getExistingResult(bottle) : null);
    setMatchStep(bottle.status === '已匹配' ? 'result' : 'form');
    setIsMatchOpen(true);
  };

  const updateMatchForm = (key: keyof MatchFormState, value: string) => {
    setMatchForm((current) => ({ ...current, [key]: value }));
  };

  const submitMatch = () => {
    if (!matchForm.city.trim()) {
      showToast('请填写所在城市');
      return;
    }

    if (!matchForm.contact.trim()) {
      showToast('请填写联系方式');
      return;
    }

    setMatchResult(createMatchResult(bottle, matchForm));
    setMatchStep('result');
    showToast('同城匹配方案已生成');
  };

  return (
    <div className="bottle-detail-page">
      <header className="bottle-detail-header">
        <button type="button" className="bottle-detail-back" onClick={onBack} aria-label="返回社区">
          <BackIcon size={20} />
        </button>
        <div>
          <p>衣物漂流</p>
          <h1>{bottle.name}</h1>
        </div>
      </header>

      <section className="bottle-detail-hero">
        <img
          src={bottle.image}
          alt={`${bottle.name}详情图`}
          className="bottle-detail-hero__image"
          onError={(event) => {
            event.currentTarget.src = fallbackImage(`${bottle.status} · ${bottle.condition}`);
          }}
        />
        <div className="bottle-detail-hero__badge">
          <span>{getBottleIcon(bottle.icon, 18)}</span>
          <span className={`bottle-detail-status bottle-detail-status--${bottle.status === '已匹配' ? 'ok' : 'float'}`}>
            {bottle.status}
          </span>
        </div>
      </section>

      <section className="bottle-detail-card bottle-detail-summary">
        <div>
          <span>发布人</span>
          <strong>{bottle.owner}</strong>
        </div>
        <div>
          <span>城市</span>
          <strong>{bottle.city}</strong>
        </div>
        <div>
          <span>尺码</span>
          <strong>{bottle.size}</strong>
        </div>
        <div>
          <span>成色</span>
          <strong>{bottle.condition}</strong>
        </div>
      </section>

      <section className="bottle-detail-card">
        <h2>环保收益</h2>
        <div className="bottle-detail-metrics">
          <div>
            <span>减碳</span>
            <strong>{bottle.carbon} kg</strong>
          </div>
          <div>
            <span>节水</span>
            <strong>{bottle.water} L</strong>
          </div>
          <div>
            <span>减废</span>
            <strong>{bottle.waste} kg</strong>
          </div>
        </div>
      </section>

      <section className="bottle-detail-card">
        <h2>漂流故事</h2>
        <p>{bottle.story}</p>
        <div className="bottle-detail-material">
          <span>材质</span>
          <strong>{bottle.material}</strong>
        </div>
      </section>

      <section className="bottle-detail-card">
        <h2>适配建议</h2>
        <p>{bottle.matchTip}</p>
      </section>

      <section className="bottle-detail-card">
        <h2>详情图集</h2>
        <div className="bottle-detail-gallery-actions" aria-label="切换详情图集">
          <button type="button" onClick={() => scrollGallery('prev')} aria-label="上一张详情图">
            ‹
          </button>
          <button type="button" onClick={() => scrollGallery('next')} aria-label="下一张详情图">
            ›
          </button>
        </div>
        <div ref={galleryRef} className="bottle-detail-gallery">
          {bottle.gallery.map((item) => (
            <figure key={item.caption} className="bottle-detail-gallery__item">
              <img
                src={item.image}
                alt={item.caption}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.src = fallbackImage(item.caption);
                }}
              />
              <figcaption>{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bottle-detail-card">
        <h2>流转进度</h2>
        <div className="bottle-detail-timeline">
          {bottle.timeline.map((step) => (
            <div key={step.title} className={`bottle-detail-step ${step.done ? 'is-done' : ''}`}>
              <span className="bottle-detail-step__dot" />
              <div>
                <strong>{step.title}</strong>
                <p>{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="bottle-detail-actions">
        <button type="button" className="bottle-detail-primary" onClick={openMatchFlow}>
          {getActionText(bottle.status)}
        </button>
        <button type="button" className="bottle-detail-secondary" onClick={onBack}>
          返回社区
        </button>
      </div>

      {isMatchOpen && (
        <div className="city-match-overlay" role="presentation" onClick={() => setIsMatchOpen(false)}>
          <section
            className="city-match-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="city-match-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="city-match-grabber" />
            <header className="city-match-head">
              <div>
                <p>同城匹配</p>
                <h2 id="city-match-title">{matchStep === 'result' ? '匹配结果' : '发起同城匹配'}</h2>
              </div>
              <button type="button" onClick={() => setIsMatchOpen(false)} aria-label="关闭同城匹配">
                关闭
              </button>
            </header>

            <div className="city-match-item">
              <img
                src={bottle.image}
                alt={bottle.name}
                onError={(event) => {
                  event.currentTarget.src = fallbackImage(bottle.name);
                }}
              />
              <div>
                <strong>{bottle.name}</strong>
                <span>
                  {bottle.city} · {bottle.size} · {bottle.condition}
                </span>
              </div>
            </div>

            {matchStep === 'form' ? (
              <>
                <div className="city-match-form">
                  <label className="city-match-field">
                    <span>所在城市</span>
                    <input
                      value={matchForm.city}
                      onChange={(event) => updateMatchForm('city', event.target.value)}
                      placeholder="例如：苏州"
                    />
                  </label>
                  <label className="city-match-field">
                    <span>区县/商圈</span>
                    <input
                      value={matchForm.district}
                      onChange={(event) => updateMatchForm('district', event.target.value)}
                      placeholder="例如：姑苏区"
                    />
                  </label>
                  <label className="city-match-field">
                    <span>交接方式</span>
                    <select
                      value={matchForm.method}
                      onChange={(event) => updateMatchForm('method', event.target.value as ExchangeMethod)}
                    >
                      <option value="都可以">都可以</option>
                      <option value="线下自提">线下自提</option>
                      <option value="环保快递">环保快递</option>
                    </select>
                  </label>
                  <label className="city-match-field">
                    <span>联系方式</span>
                    <input
                      value={matchForm.contact}
                      onChange={(event) => updateMatchForm('contact', event.target.value)}
                      placeholder="手机号 / 微信号"
                    />
                  </label>
                  <label className="city-match-field city-match-field--full">
                    <span>领取备注</span>
                    <textarea
                      value={matchForm.note}
                      onChange={(event) => updateMatchForm('note', event.target.value)}
                      placeholder="例如：周末可自提，希望先确认肩宽/鞋码/包身尺寸"
                    />
                  </label>
                </div>

                <div className="city-match-options">
                  <div className="city-match-option">
                    <strong>同城优先</strong>
                    <span>优先匹配 {bottle.city} 附近用户，减少运输成本。</span>
                  </div>
                  <div className="city-match-option">
                    <strong>风格适配</strong>
                    <span>{bottle.matchTip}</span>
                  </div>
                  <div className="city-match-option">
                    <strong>低碳交接</strong>
                    <span>支持线下自提和环保快递，完成后自动累计环保收益。</span>
                  </div>
                </div>

                <div className="city-match-actions">
                  <button type="button" className="city-match-secondary" onClick={() => setIsMatchOpen(false)}>
                    稍后再说
                  </button>
                  <button type="button" className="city-match-primary" onClick={submitMatch}>
                    生成匹配方案
                  </button>
                </div>
              </>
            ) : (
              matchResult && (
                <div className="city-match-result">
                  <div className="city-match-score">
                    <span>{matchResult.score}%</span>
                    <strong>匹配度</strong>
                    <p>{matchResult.receiver}</p>
                  </div>
                  <div className="city-match-result-grid">
                    <div>
                      <span>匹配编号</span>
                      <strong>{matchResult.matchId}</strong>
                    </div>
                    <div>
                      <span>交接方式</span>
                      <strong>{matchResult.handoff}</strong>
                    </div>
                    <div>
                      <span>预计进度</span>
                      <strong>{matchResult.eta}</strong>
                    </div>
                  </div>
                  <div className="city-match-steps">
                    <h3>下一步</h3>
                    {matchResult.nextSteps.map((step, index) => (
                      <div key={step} className="city-match-step">
                        <span>{index + 1}</span>
                        <p>{step}</p>
                      </div>
                    ))}
                  </div>
                  <div className="city-match-actions">
                    <button type="button" className="city-match-secondary" onClick={() => setMatchStep('form')}>
                      修改信息
                    </button>
                    <button type="button" className="city-match-primary" onClick={() => setIsMatchOpen(false)}>
                      完成
                    </button>
                  </div>
                </div>
              )
            )}
          </section>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};
