import React, { useState } from 'react';
import { HeartIcon, LinkIcon, ClockIcon, ThermometerSunIcon, TagIcon } from '../components/Icons';
import { createDetailImage, createItemImage } from '../utils/detailImages';
import outfitCommuteImage from '../assets/detail-images/outfit-commute.png';
import clothingWhiteBlouseImage from '../assets/detail-images/clothing-white-blouse.png';
import communityWorkwearImage from '../assets/detail-images/community-workwear.png';
import communityGrayBlueBlazerImage from '../assets/detail-images/community-gray-blue-blazer.png';
import communityOatmealInnerImage from '../assets/detail-images/community-oatmeal-inner.png';
import communityColorSocksImage from '../assets/detail-images/community-color-socks.png';
import whiteTshirtImage from '../assets/wardrobe-items/white-tshirt.png';
import blueJeansImage from '../assets/wardrobe-items/blue-jeans.png';
import whiteSneakersImage from '../assets/wardrobe-items/white-sneakers.png';
import grayHoodieImage from '../assets/wardrobe-items/gray-hoodie.png';
import blackHandbagImage from '../assets/wardrobe-items/black-handbag.png';
import beigeTrenchImage from '../assets/wardrobe-items/beige-trench.png';
import blackPufferImage from '../assets/wardrobe-items/black-puffer.png';
import stripedDressImage from '../assets/wardrobe-items/striped-dress.png';
import './OutfitDetailPage.css';

interface OutfitDetail {
  id: string;
  title: string;
  description: string;
  image: string;
  items: {
    name: string;
    image: string;
    category: string;
  }[];
  style: string;
  occasion: string;
  season: string;
  temperature: string;
  colorPalette: string[];
  tags: string[];
  savedAt: string;
  likes: number;
  isLiked: boolean;
  weekendPlan?: {
    comfortScore: number;
    route: string[];
    swapTips: { title: string; image: string; note: string }[];
    checklist: string[];
  };
}

const OUTFIT_DATA: Record<string, OutfitDetail> = {
  '1': {
    id: '1',
    title: '简约通勤风',
    description: '经典的白衬衫搭配深色西裤，简约而不失专业感，适合日常通勤穿着。搭配棕色皮鞋增添成熟稳重气质。',
    image: outfitCommuteImage,
    items: [
      { name: '白色棉质衬衫', image: clothingWhiteBlouseImage, category: '上衣' },
      { name: '深色西装裤', image: 'https://neeko-copilot.bytedance.net/api/text2image?prompt=black%20business%20trousers%20formal%20pants%20product%20photo%20minimalist%20background&size=400x500', category: '下装' },
      { name: '棕色皮鞋', image: 'https://neeko-copilot.bytedance.net/api/text2image?prompt=brown%20leather%20oxford%20shoes%20formal%20footwear%20product%20photo%20minimalist%20background&size=400x500', category: '鞋履' },
    ],
    style: '简约',
    occasion: '通勤',
    season: '四季',
    temperature: '15-25°C',
    colorPalette: ['#FFFFFF', '#2C2C2C', '#8B4513'],
    tags: ['通勤', '简约', '商务'],
    savedAt: '2026-04-20',
    likes: 128,
    isLiked: false,
  },
  '2': {
    id: '2',
    title: '周末休闲',
    description: '白色T恤、深蓝牛仔裤和白色运动鞋组成轻松自在的周末基础盘。适合咖啡馆、逛街和公园散步，外搭卫衣即可应对傍晚降温。',
    image: whiteTshirtImage,
    items: [
      { name: '白色棉质T恤', image: whiteTshirtImage, category: '上衣' },
      { name: '深蓝色牛仔裤', image: blueJeansImage, category: '下装' },
      { name: '白色运动鞋', image: whiteSneakersImage, category: '鞋履' },
    ],
    style: '休闲',
    occasion: '周末',
    season: '春夏秋',
    temperature: '18-28°C',
    colorPalette: ['#FFFFFF', '#1E3A5F', '#F1F1F1', '#111111'],
    tags: ['周末', '休闲', '咖啡馆', '逛街', '舒适'],
    savedAt: '2026-04-18',
    likes: 256,
    isLiked: true,
    weekendPlan: {
      comfortScore: 96,
      route: ['10:30 咖啡馆阅读', '14:00 城市漫步', '17:30 傍晚加卫衣'],
      swapTips: [
        { title: '傍晚降温', image: grayHoodieImage, note: '加灰色运动卫衣，保持休闲感并提升保暖度。' },
        { title: '需要收纳', image: blackHandbagImage, note: '换黑色手提包，能装水杯、充电宝和折叠伞。' },
      ],
      checklist: ['鞋底适合步行 8,000 步', 'T恤可塞半边提高腰线', '包袋和鞋保持干净白黑对比'],
    },
  },
  '3': {
    id: '3',
    title: '约会甜美风',
    description: '粉色连衣裙搭配高跟鞋，甜美优雅的约会穿搭。配上精致手包，增添女性魅力。',
    image: 'https://neeko-copilot.bytedance.net/api/text2image?prompt=feminine%20date%20outfit%20pink%20midi%20dress%20high%20heels%20elegant%20fashion%20photography%20soft%20lighting&size=800x1000',
    items: [
      { name: '粉色连衣裙', image: 'https://neeko-copilot.bytedance.net/api/text2image?prompt=pink%20midi%20dress%20feminine%20elegant%20product%20photo%20soft%20background&size=400x500', category: '连衣裙' },
      { name: '裸色高跟鞋', image: 'https://neeko-copilot.bytedance.net/api/text2image?prompt=nude%20high%20heels%20elegant%20pumps%20product%20photo%20minimalist%20background&size=400x500', category: '鞋履' },
      { name: '链条手包', image: 'https://neeko-copilot.bytedance.net/api/text2image?prompt=gold%20chain%20handbag%20elegant%20clutch%20product%20photo%20minimalist%20background&size=400x500', category: '配饰' },
    ],
    style: '甜美',
    occasion: '约会',
    season: '春夏',
    temperature: '22-32°C',
    colorPalette: ['#FFB6C1', '#D2691E', '#FFD700'],
    tags: ['约会', '甜美', '优雅'],
    savedAt: '2026-04-15',
    likes: 312,
    isLiked: false,
  },
  l1: {
    id: 'l1',
    title: '简约通勤',
    description: '防风外层搭配针织内搭，用深色外套压住轮廓，适合微雨通勤和办公室温差。整体重点是干净、利落、耐走。',
    image: outfitCommuteImage,
    items: [
      { name: '防风外层', image: blackPufferImage, category: '外套' },
      { name: '针织内搭', image: clothingWhiteBlouseImage, category: '上衣' },
      { name: '直筒西裤', image: blueJeansImage, category: '下装' },
    ],
    style: '简约',
    occasion: '通勤',
    season: '春秋',
    temperature: '16-24°C',
    colorPalette: ['#3D4A5C', '#F4EFEA', '#2A3038'],
    tags: ['通勤', '微雨', '利落'],
    savedAt: '2026-06-10',
    likes: 142,
    isLiked: false,
  },
  l2: {
    id: 'l2',
    title: '温柔知性',
    description: '丝质上衣和半裙轮廓组合，色彩更柔和，适合会议、下午茶和约会转场。材质对比让整套不沉闷。',
    image: communityOatmealInnerImage,
    items: [
      { name: '燕麦色内搭', image: communityOatmealInnerImage, category: '上衣' },
      { name: '灰蓝西装外套', image: communityGrayBlueBlazerImage, category: '外套' },
      { name: '米色风衣', image: beigeTrenchImage, category: '外套' },
    ],
    style: '知性',
    occasion: '轻正式',
    season: '春秋',
    temperature: '18-26°C',
    colorPalette: ['#8B7355', '#C8AA88', '#F8EFE4'],
    tags: ['知性', '丝质', '半裙'],
    savedAt: '2026-06-11',
    likes: 96,
    isLiked: false,
  },
  l3: {
    id: 'l3',
    title: '周末冒险',
    description: '用绿色系外层或配饰打开周末感，保留一件中性色单品作为锚点。适合逛展、城市漫步和短途出游。',
    image: communityColorSocksImage,
    items: [
      { name: '撞色袜点缀', image: communityColorSocksImage, category: '配饰' },
      { name: '基础内搭', image: whiteTshirtImage, category: '上衣' },
      { name: '休闲鞋', image: whiteSneakersImage, category: '鞋履' },
    ],
    style: '休闲',
    occasion: '周末',
    season: '四季',
    temperature: '15-28°C',
    colorPalette: ['#2D6A4F', '#F5F5F5', '#1B4332'],
    tags: ['周末', '冒险', '城市漫步'],
    savedAt: '2026-06-12',
    likes: 78,
    isLiked: false,
    weekendPlan: {
      comfortScore: 92,
      route: ['11:00 早午餐', '14:00 逛展', '17:00 城市漫步'],
      swapTips: [
        { title: '需要更轻便', image: whiteSneakersImage, note: '保留白色休闲鞋，提升步行舒适度。' },
        { title: '傍晚转凉', image: grayHoodieImage, note: '加灰色卫衣，让绿色外层更有层次。' },
      ],
      checklist: ['保留一件中性色', '鞋履适合长时间步行', '配饰不要超过两个重点'],
    },
  },
  l4: {
    id: 'l4',
    title: '雨日机能',
    description: '防风层和快干内搭应对湿滑路面与温差，鞋履优先防滑和易打理。整体色彩更稳，适合雨天通勤。',
    image: blackPufferImage,
    items: [
      { name: '黑色防风外套', image: blackPufferImage, category: '外套' },
      { name: '灰色卫衣内搭', image: grayHoodieImage, category: '上衣' },
      { name: '白色休闲鞋', image: whiteSneakersImage, category: '鞋履' },
    ],
    style: '机能',
    occasion: '通勤',
    season: '春秋',
    temperature: '12-22°C',
    colorPalette: ['#4A5568', '#2D3748', '#E8EDF2'],
    tags: ['雨天', '机能', '防滑'],
    savedAt: '2026-06-13',
    likes: 88,
    isLiked: false,
  },
  l5: {
    id: 'l5',
    title: '约会柔光',
    description: '低饱和粉与针织、缎面材质组合，光线下更柔和。适合晚餐、展览和轻约会场景。',
    image: stripedDressImage,
    items: [
      { name: '条纹连衣裙', image: stripedDressImage, category: '连衣裙' },
      { name: '温柔通勤外套', image: communityWorkwearImage, category: '外套' },
      { name: '小号手包', image: blackHandbagImage, category: '包袋' },
    ],
    style: '甜美',
    occasion: '约会',
    season: '春夏',
    temperature: '20-28°C',
    colorPalette: ['#B76E79', '#F3C7CF', '#6B3D4A'],
    tags: ['约会', '柔光', '针织'],
    savedAt: '2026-06-14',
    likes: 121,
    isLiked: false,
  },
};

interface OutfitDetailPageProps {
  outfitId?: string;
}

export const OutfitDetailPage: React.FC<OutfitDetailPageProps> = ({ outfitId = '1' }) => {
  const outfit = OUTFIT_DATA[outfitId] || OUTFIT_DATA['1'];
  const [liked, setLiked] = useState(outfit.isLiked);
  const [likeCount, setLikeCount] = useState(outfit.likes);
  const [toast, setToast] = useState<string | null>(null);
  const fallbackImage = createDetailImage({
    title: outfit.title,
    subtitle: `${outfit.style} · ${outfit.occasion}`,
    icon: '✨',
  });

  const handleLike = () => {
    if (liked) {
      setLikeCount(prev => prev - 1);
    } else {
      setLikeCount(prev => prev + 1);
    }
    setLiked(!liked);
  };

  const handleShare = () => {
    setToast('已复制这套周末休闲方案（演示）');
    window.setTimeout(() => setToast(null), 2200);
  };

  return (
    <div className="outfit-detail-page">
      <header className="detail-header">
        <button 
          type="button" 
          className="detail-back"
          onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'match' } }))}
        >
          ←
        </button>
        <h1 className="detail-title">穿搭详情</h1>
        <div className="detail-actions">
          <button type="button" className="action-btn" onClick={handleShare}>
            <LinkIcon size={20} />
          </button>
        </div>
      </header>

      <div className="detail-content">
        <div className="main-image-wrapper">
          <img
            src={outfit.image}
            alt={outfit.title}
            className="main-image"
            onError={(event) => {
              event.currentTarget.src = fallbackImage;
            }}
          />
          <button type="button" className={`like-btn ${liked ? 'liked' : ''}`} onClick={handleLike}>
            <HeartIcon size={24} />
            <span>{likeCount}</span>
          </button>
        </div>

        <div className="outfit-info">
          <h2 className="outfit-title">{outfit.title}</h2>
          <p className="outfit-description">{outfit.description}</p>

          <div className="info-tags">
            <div className="info-tag">
              <TagIcon size={14} />
              <span>{outfit.style}</span>
            </div>
            <div className="info-tag">
              <ClockIcon size={14} />
              <span>{outfit.occasion}</span>
            </div>
            <div className="info-tag">
              <ThermometerSunIcon size={14} />
              <span>{outfit.temperature}</span>
            </div>
          </div>

          <div className="color-palette">
            <h4>配色方案</h4>
            <div className="colors">
              {outfit.colorPalette.map((color, index) => (
                <div 
                  key={index} 
                  className="color-chip" 
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>

          <div className="style-tags">
            {outfit.tags.map((tag) => (
              <span key={tag} className="style-tag">#{tag}</span>
            ))}
          </div>
        </div>

        <div className="items-section">
          <h3 className="section-title">穿搭单品</h3>
          <div className="items-grid">
            {outfit.items.map((item, index) => (
              <div key={index} className="item-card">
                <img
                  src={item.image}
                  alt={item.name}
                  className="item-image"
                  onError={(event) => {
                    event.currentTarget.src = createItemImage(item.name, item.category);
                  }}
                />
                <div className="item-info">
                  <span className="item-category">{item.category}</span>
                  <h4 className="item-name">{item.name}</h4>
                </div>
              </div>
            ))}
          </div>
        </div>

        {outfit.weekendPlan && (
          <section className="weekend-detail-panel">
            <div className="weekend-detail-panel__head">
              <div>
                <p>周末休闲功能</p>
                <h3>一键安排周末穿搭</h3>
              </div>
              <strong>{outfit.weekendPlan.comfortScore}% 舒适</strong>
            </div>

            <div className="weekend-route">
              {outfit.weekendPlan.route.map((step) => (
                <span key={step}>{step}</span>
              ))}
            </div>

            <h4 className="weekend-subtitle">场景替换</h4>
            <div className="weekend-swaps">
              {outfit.weekendPlan.swapTips.map((tip) => (
                <article key={tip.title} className="weekend-swap-card">
                  <img src={tip.image} alt={tip.title} loading="lazy" />
                  <div>
                    <strong>{tip.title}</strong>
                    <p>{tip.note}</p>
                  </div>
                </article>
              ))}
            </div>

            <h4 className="weekend-subtitle">出门前检查</h4>
            <div className="weekend-checklist">
              {outfit.weekendPlan.checklist.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>

            <div className="weekend-actions">
              <button
                type="button"
                onClick={() => {
                  setToast('已加入本周六穿搭日历（演示）');
                  window.setTimeout(() => setToast(null), 2200);
                }}
              >
                加入周末日历
              </button>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'match' } }))}
              >
                去试穿调整
              </button>
            </div>
          </section>
        )}

        <button 
          type="button" 
          className="try-on-btn"
          onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'match' } }))}
        >
          虚拟试穿
        </button>
      </div>

      {toast && <div className="toast toast--global">{toast}</div>}
    </div>
  );
};
