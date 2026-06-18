import React from 'react';
import type { WeatherCondition } from '../types';
import './TodayCard.css';

interface TodayCardProps {
  weather: WeatherCondition;
  totalItems: number;
  sleepingCount: number;
  incompleteCount: number;
  onUpload: () => void;
  onOpenWardrobe: () => void;
  onOpenMatch: () => void;
}

export const TodayCard: React.FC<TodayCardProps> = ({
  weather,
  totalItems,
  sleepingCount,
  incompleteCount,
  onUpload,
  onOpenWardrobe,
  onOpenMatch,
}) => {
  const conditionZh: Record<string, string> = {
    sunny: '晴',
    cloudy: '多云',
    rainy: '微雨',
    snowy: '雪',
    windy: '大风',
    foggy: '雾',
    stormy: '暴雨',
  };

  const getWeatherIcon = (condition: string) => {
    const icons: Record<string, string> = {
      sunny: '☀️',
      cloudy: '☁️',
      rainy: '🌧️',
      snowy: '❄️',
      windy: '💨',
      stormy: '⛈️',
      foggy: '🌫️',
    };
    return icons[condition] || '🌤️';
  };

  return (
    <article className="today-card" role="region" aria-label="今日衣橱整理">
      <div className="today-card__top">
        <div className="weather-badge">
          <span className="weather-icon" aria-hidden>
            {getWeatherIcon(weather.condition)}
          </span>
          <span>
            {weather.temperature}°C {conditionZh[weather.condition] ?? weather.condition}
          </span>
          <span className="weather-loc">· {weather.location}</span>
        </div>
        <span className="today-card__hint">衣橱整理</span>
      </div>

      <h2 className="today-title">今日衣橱整理</h2>
      <p className="today-reason">
        先把衣橱数据整理干净，再让搭配推荐更准确。今天可以优先处理
        <span className="reason-chip">{incompleteCount} 件待完善</span>
        和
        <span className="reason-chip">{sleepingCount} 件沉睡单品</span>
        。
      </p>

      <div className="closet-summary">
        <div className="closet-summary__stat">
          <strong>{totalItems}</strong>
          <span>衣橱单品</span>
        </div>
        <div className="closet-summary__stat">
          <strong>{incompleteCount}</strong>
          <span>资料待补</span>
        </div>
        <div className="closet-summary__stat">
          <strong>{sleepingCount}</strong>
          <span>可唤醒</span>
        </div>
      </div>

      <div className="action-buttons">
        <button type="button" className="btn btn-primary" onClick={onUpload}>
          本地上传
        </button>
        <button type="button" className="btn btn-ghost" onClick={onOpenWardrobe}>
          整理衣橱
        </button>
        <button type="button" className="btn btn-ghost" onClick={onOpenMatch}>
          去搭配
        </button>
      </div>
    </article>
  );
};
