import React, { useState } from 'react';
import { useWardrobeContext } from '../context/WardrobeContext';
import { useAuth } from '../context/AuthContext';
import outfitCommuteImage from '../assets/detail-images/outfit-commute.png';
import communityBeltDressImage from '../assets/detail-images/community-belt-dress-v2.png';
import whiteTshirtImage from '../assets/wardrobe-items/white-tshirt.png';
import blueJeansImage from '../assets/wardrobe-items/blue-jeans.png';
import whiteSneakersImage from '../assets/wardrobe-items/white-sneakers.png';
import grayHoodieImage from '../assets/wardrobe-items/gray-hoodie.png';
import blackHandbagImage from '../assets/wardrobe-items/black-handbag.png';
import stripedDressImage from '../assets/wardrobe-items/striped-dress.png';
import './FavoritesPage.css';

const MOCK_OUTFITS = [
  {
    id: '1',
    title: '简约通勤风',
    items: ['西装', '长裤', '皮鞋'],
    image: outfitCommuteImage,
    savedAt: '2026-04-20',
  },
  {
    id: '2',
    title: '周末休闲',
    items: ['T恤', '牛仔裤', '白鞋'],
    image: whiteTshirtImage,
    savedAt: '2026-04-18',
    feature: {
      scene: '咖啡馆 / 逛街 / 公园散步',
      comfort: '舒适度 96%',
      pieces: [
        { name: '白色棉质T恤', image: whiteTshirtImage },
        { name: '深蓝牛仔裤', image: blueJeansImage },
        { name: '白色运动鞋', image: whiteSneakersImage },
      ],
      backups: [
        { name: '灰色运动卫衣', image: grayHoodieImage },
        { name: '黑色手提包', image: blackHandbagImage },
      ],
    },
  },
  {
    id: '3',
    title: '约会甜美风',
    items: ['连衣裙', '小包', '低跟鞋'],
    image: communityBeltDressImage,
    savedAt: '2026-04-15',
  },
  {
    id: '4',
    title: '条纹度假感',
    items: ['条纹裙', '白鞋', '手提包'],
    image: stripedDressImage,
    savedAt: '2026-04-12',
  },
];

export const FavoritesPage: React.FC = () => {
  useAuth();
  const { items } = useWardrobeContext();
  const [activeTab, setActiveTab] = useState<'outfits' | 'items'>('outfits');

  const favoriteItems = items.filter((item) => item.isFavorite);

  const openOutfitDetail = (id: string) => {
    window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'outfit-detail', params: { id } } }));
  };

  return (
    <div className="favorites-page">
      <header className="page-header">
        <button
          type="button"
          className="page-back"
          onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'me' } }))}
        >
          ←
        </button>
        <h1 className="page-title">我的收藏</h1>
        <div className="page-actions">
          <span className="page-count">{activeTab === 'outfits' ? MOCK_OUTFITS.length : favoriteItems.length} 个收藏</span>
        </div>
      </header>

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'outfits' ? 'active' : ''}`}
          onClick={() => setActiveTab('outfits')}
        >
          穿搭灵感
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'items' ? 'active' : ''}`}
          onClick={() => setActiveTab('items')}
        >
          衣橱单品
        </button>
      </div>

      {activeTab === 'outfits' ? (
        <div className="outfits-grid">
          {MOCK_OUTFITS.map((outfit) => (
            <div key={outfit.id} className="outfit-card" onClick={() => openOutfitDetail(outfit.id)}>
              <div className="outfit-image-wrapper">
                <img
                  src={outfit.image}
                  alt={outfit.title}
                  className="outfit-image"
                  onError={(event) => {
                    event.currentTarget.src = outfitCommuteImage;
                  }}
                />
                <button type="button" className="outfit-fav active">♥</button>
              </div>
              <div className="outfit-info">
                <h3 className="outfit-title">{outfit.title}</h3>
                <div className="outfit-items">{outfit.items.join(' · ')}</div>
                <span className="outfit-date">收藏于 {outfit.savedAt}</span>
                {outfit.feature && (
                  <div className="weekend-mini">
                    <div className="weekend-mini__row">
                      <span>{outfit.feature.scene}</span>
                      <strong>{outfit.feature.comfort}</strong>
                    </div>
                    <div className="weekend-mini__pieces">
                      {outfit.feature.pieces.map((piece) => (
                        <img key={piece.name} src={piece.image} alt={piece.name} loading="lazy" />
                      ))}
                    </div>
                    <div className="weekend-mini__actions">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          openOutfitDetail(outfit.id);
                        }}
                      >
                        查看方案
                      </button>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'match' } }));
                        }}
                      >
                        去试穿
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <div className="outfit-arrow">→</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="items-list">
          {favoriteItems.length > 0 ? (
            favoriteItems.map((item) => (
              <div key={item.id} className="item-row">
                <div className="item-thumbnail">{item.thumbnail}</div>
                <div className="item-info">
                  <h4 className="item-name">{item.name}</h4>
                  <p className="item-meta">{item.brand} · {item.color}</p>
                </div>
                <button type="button" className="item-fav active">♥</button>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <span className="empty-icon">♡</span>
              <p>还没有收藏任何衣橱单品</p>
              <button
                type="button"
                className="empty-action"
                onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'wardrobe' } }))}
              >
                去衣橱看看
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
