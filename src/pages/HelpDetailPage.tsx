import React, { useState } from 'react';
import { BackIcon } from '../components/Icons';
import { createDetailImage } from '../utils/detailImages';
import communityBeltDressImage from '../assets/detail-images/community-belt-dress-v2.png';
import communityGrayBlueBlazerImage from '../assets/detail-images/community-gray-blue-blazer.png';
import communityOatmealInnerImage from '../assets/detail-images/community-oatmeal-inner.png';
import communityWorkwearImage from '../assets/detail-images/community-workwear.png';
import whiteSneakersImage from '../assets/wardrobe-items/white-sneakers.png';
import blueJeansImage from '../assets/wardrobe-items/blue-jeans.png';
import whiteTshirtImage from '../assets/wardrobe-items/white-tshirt.png';
import blackHandbagImage from '../assets/wardrobe-items/black-handbag.png';
import './HelpDetailPage.css';

interface HelpDetailPageProps {
  onBack: () => void;
}

interface HelpCase {
  id: string;
  title: string;
  image: string;
  question: string;
  answer: string;
  tags: string[];
  pieces: Array<{ name: string; image: string; role: string }>;
  steps: string[];
  detail: string;
}

const HELP_CASES: HelpCase[] = [
  {
    id: 'work-blazer',
    title: '通勤外套怎么搭',
    image: communityWorkwearImage,
    question: '灰蓝色西装外套容易显得正式，想让它适合日常通勤又不要太沉闷。',
    answer: '建议用燕麦色针织内搭降低严肃感，下装选择直筒裤保持线条。鞋包用同色系低饱和色，整体会更稳。',
    tags: ['通勤', '灰蓝', '外套'],
    pieces: [
      { name: '灰蓝西装外套', image: communityGrayBlueBlazerImage, role: '主视觉单品' },
      { name: '燕麦色针织', image: communityOatmealInnerImage, role: '柔化正式感' },
      { name: '黑色手提包', image: blackHandbagImage, role: '收住通勤质感' },
    ],
    steps: ['内搭换成柔软针织，减少办公室感。', '裤装保持直线条，不要堆褶。', '鞋包用黑色或灰蓝同色系，让整体更完整。'],
    detail: '这套适合会议、日常通勤和咖啡馆办公。重点不是把西装变休闲，而是用材质和配色让它更亲和。',
  },
  {
    id: 'weekend-sneakers',
    title: '周末白鞋怎么穿',
    image: whiteSneakersImage,
    question: '白色休闲鞋想搭得更有层次，不想每次都是 T 恤牛仔裤。',
    answer: '可以加入薄外套或小面积亮色袜子，让白鞋成为干净收束。上半身保持基础色，下半身用九分裤露出脚踝更轻盈。',
    tags: ['周末', '白鞋', '层次'],
    pieces: [
      { name: '白色休闲鞋', image: whiteSneakersImage, role: '干净收束' },
      { name: '蓝色牛仔裤', image: blueJeansImage, role: '周末基础层' },
      { name: '白色 T 恤', image: whiteTshirtImage, role: '保持清爽' },
    ],
    steps: ['裤脚露出脚踝，避免白鞋显笨重。', '上半身加薄外套或轻针织，制造层次。', '袜子可以选浅灰、淡粉或小面积撞色。'],
    detail: '这套适合逛街、公园散步和周末咖啡。白鞋不是只配牛仔裤，关键是让鞋、袜、裤脚之间有呼吸感。',
  },
  {
    id: 'dress-refresh',
    title: '旧裙如何焕新',
    image: communityBeltDressImage,
    question: '压箱底的 A 字裙不想丢，怎么穿才能不显旧款？',
    answer: '短上衣加细腰带是最快的比例修正。鞋包选择中性色，配饰少而精，让旧裙从主角变成轮廓基础。',
    tags: ['旧衣改造', '裙装', '腰带'],
    pieces: [
      { name: '旧连衣裙', image: communityBeltDressImage, role: '保留裙型轮廓' },
      { name: '白色短上衣', image: whiteTshirtImage, role: '提高视觉腰线' },
      { name: '黑色手提包', image: blackHandbagImage, role: '压住甜度' },
    ],
    steps: ['把腰线提高 2-3cm，先修比例。', '鞋包用基础色，避免整体过甜。', '配饰选择细腰带、小耳饰或简洁项链。'],
    detail: '旧裙焕新的重点是把“过时元素”变成轮廓背景。只要腰线、鞋包和配饰收干净，旧款也能变得很轻。',
  },
];

export const HelpDetailPage: React.FC<HelpDetailPageProps> = ({ onBack }) => {
  const [selectedCase, setSelectedCase] = useState<HelpCase | null>(null);

  if (selectedCase) {
    return (
      <div className="help-detail-page">
        <header className="help-detail-header help-detail-header--sticky">
          <button type="button" className="help-detail-back" onClick={() => setSelectedCase(null)}>
            <BackIcon size={18} /> 返回案例
          </button>
          <p>搭配求助详情</p>
          <h1>{selectedCase.title}</h1>
        </header>

        <section className="help-case-detail-hero">
          <img src={selectedCase.image} alt={selectedCase.title} />
          <div className="help-case-detail-hero__text">
            <span>求助问题</span>
            <p>{selectedCase.question}</p>
          </div>
        </section>

        <section className="help-case-detail-card">
          <h2>搭配师回答</h2>
          <p>{selectedCase.answer}</p>
          <p>{selectedCase.detail}</p>
        </section>

        <section className="help-case-detail-card">
          <h2>推荐单品</h2>
          <div className="help-piece-grid">
            {selectedCase.pieces.map((piece) => (
              <article key={piece.name} className="help-piece-card">
                <img src={piece.image} alt={piece.name} />
                <strong>{piece.name}</strong>
                <span>{piece.role}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="help-case-detail-card">
          <h2>执行步骤</h2>
          <div className="help-step-list">
            {selectedCase.steps.map((step, index) => (
              <div key={step} className="help-step-item">
                <span>{index + 1}</span>
                <p>{step}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="help-case-tags help-case-tags--detail">
          {selectedCase.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="help-detail-page">
      <header className="help-detail-header">
        <button type="button" className="help-detail-back" onClick={onBack}>
          <BackIcon size={18} /> 社区
        </button>
        <p>搭配求助详情</p>
        <h1>真实求助案例</h1>
      </header>

      <section className="help-detail-hero">
        <img
          src={createDetailImage({ title: '搭配求助区', subtitle: '认证搭配师与社区达人共同应答', icon: '?' })}
          alt="搭配求助详情视觉图"
        />
        <div>
          <span>可执行方案卡片</span>
          <strong>从单品照片、场合标签到可落地搭配建议，每个求助都可以点进查看完整详情。</strong>
        </div>
      </section>

      <section className="help-detail-cases">
        {HELP_CASES.map((item) => (
          <button key={item.id} type="button" className="help-case-card" onClick={() => setSelectedCase(item)}>
            <img src={item.image} alt={item.title} />
            <div className="help-case-card__body">
              <h2>{item.title}</h2>
              <p className="help-case-question">{item.question}</p>
              <p className="help-case-answer">{item.answer}</p>
              <div className="help-case-tags">
                {item.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </section>

      <div className="help-detail-actions">
        <button type="button" onClick={onBack}>返回社区</button>
      </div>
    </div>
  );
};
