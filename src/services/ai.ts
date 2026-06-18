import type {
  AIRecommendation,
  BodyData,
  BodyType,
  ClothingItem,
  OccasionType,
  Outfit,
  StyleType,
  WeatherCondition,
} from '../types';

const COLOR_COMPATIBILITY: Record<string, string[]> = {
  黑色: ['白色', '灰色', '米色', '红色', '牛仔蓝', '粉色'],
  白色: ['黑色', '灰色', '米色', '蓝色', '粉色', '牛仔蓝'],
  灰色: ['黑色', '白色', '粉色', '蓝色', '米色'],
  米色: ['白色', '棕色', '黑色', '粉色', '卡其色'],
  蓝色: ['白色', '灰色', '米色', '黑色', '牛仔蓝'],
  牛仔蓝: ['白色', '黑色', '灰色', '米色', '粉色'],
  粉色: ['白色', '灰色', '米色', '牛仔蓝'],
  棕色: ['米色', '白色', '卡其色', '黑色'],
};

const OCCASION_STYLES: Record<OccasionType, StyleType[]> = {
  commute: ['business', 'minimalist'],
  date: ['casual', 'luxury', 'sweet', 'edgy'],
  party: ['luxury', 'bohemian', 'edgy'],
  sport: ['sporty'],
  travel: ['casual', 'sporty'],
  home: ['casual'],
  interview: ['business', 'minimalist'],
};

const STYLE_TAGS: Record<StyleType, string[]> = {
  minimalist: ['简约', '干净', '高级感'],
  casual: ['舒适', '日常', '松弛'],
  business: ['专业', '利落', '通勤'],
  vintage: ['复古', '文艺', '故事感'],
  sporty: ['运动', '轻便', '活力'],
  bohemian: ['浪漫', '自由', '层次'],
  luxury: ['精致', '高级', '质感'],
  sweet: ['甜美', '柔和', '亲和'],
  edgy: ['酷感', '个性', '前卫'],
  preppy: ['学院风', '清爽', '秩序感'],
};

const BODY_TYPE_RECOMMENDATIONS: Record<BodyType, string[]> = {
  hourglass: ['强调腰线', '选择合身剪裁', '保持上下比例平衡'],
  pear: ['上半身增加亮点', 'A 字裙或直筒裤', '弱化臀腿量感'],
  apple: ['提高腰线', '选择直筒廓形', '用 V 领拉长线条'],
  rectangle: ['制造腰线', '增加层次', '用配饰强化曲线'],
  'inverted-triangle': ['平衡肩部', '下装增加重量感', '上浅下深更稳妥'],
};

const occasionLabel: Record<OccasionType, string> = {
  commute: '通勤',
  date: '约会',
  party: '聚会',
  sport: '运动',
  travel: '旅行',
  home: '居家',
  interview: '面试',
};

export class AIService {
  private static instance: AIService;

  static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  calculateColorScore(color1?: string, color2?: string): number {
    if (!color1 || !color2) return 0.5;
    if (color1 === color2) return 0.85;
    if (COLOR_COMPATIBILITY[color1]?.includes(color2)) return 1;

    const neutralColors = ['黑色', '白色', '灰色', '米色', '牛仔蓝'];
    if (neutralColors.includes(color1) && neutralColors.includes(color2)) return 0.8;
    return 0.35;
  }

  async generateOutfitRecommendation(
    items: ClothingItem[],
    weather: WeatherCondition,
    occasion: OccasionType,
    style?: StyleType,
  ): Promise<Partial<Outfit> & { confidence: number; reason: string[] }> {
    const suitableStyles = OCCASION_STYLES[occasion];
    const targetStyle = style || suitableStyles[0];
    const candidates = this.getCandidates(items, occasion, targetStyle, weather);
    const selectedItems = this.pickOutfitItems(candidates, weather);
    const reasons = this.buildReasons(selectedItems, weather, occasion);

    return {
      items: selectedItems.map((item, index) => ({
        itemId: item.id,
        position: index + 1,
        layer: item.category === 'outerwear' ? 3 : item.category === 'tops' ? 2 : 1,
      })),
      occasion,
      weather,
      temperature: weather.temperature,
      style: targetStyle,
      season: 'all',
      isAiGenerated: true,
      thumbnail: selectedItems.map((item) => item.thumbnail).join(''),
      confidence: Math.min(0.58 + selectedItems.length * 0.09 + reasons.length * 0.08, 0.95),
      reason: reasons,
    };
  }

  async generatePersonalizedRecommendations(items: ClothingItem[]): Promise<AIRecommendation[]> {
    const now = Date.now();
    const recommendations: AIRecommendation[] = [];
    const sleepingItems = items.filter((item) => {
      if (!item.lastWorn) return true;
      const days = (now - item.lastWorn.getTime()) / 86400000;
      return days > 30 && item.wearCount < 5;
    });
    const newItems = items.filter((item) => {
      const purchased = new Date(item.purchaseDate || 0).getTime();
      return purchased > 0 && (now - purchased) / 86400000 < 7 && item.wearCount < 2;
    });

    if (sleepingItems.length) {
      recommendations.push(this.createRecommendation(
        'sleeping-item',
        '沉睡单品提醒',
        `${sleepingItems[0].name} 已经很久没出场了，可以用它重新做一套搭配。`,
        sleepingItems.slice(0, 3),
        ['提升衣橱利用率', '减少重复购买', '适合重新激活旧单品'],
      ));
    }

    if (newItems.length) {
      recommendations.push(this.createRecommendation(
        'new-item',
        '新单品穿搭灵感',
        `围绕 ${newItems[0].name} 生成几组通勤、约会和周末搭配。`,
        newItems,
        ['新入衣橱', '适合建立穿搭记忆', '可快速形成多场景组合'],
      ));
    }

    return recommendations;
  }

  async generateOutfitFromUserInput(
    items: ClothingItem[],
    userInput: string,
    bodyData?: BodyData,
  ): Promise<Partial<Outfit> & { confidence: number; reason: string[]; styleAnalysis: string }> {
    const parsedInput = this.parseUserInput(userInput);
    const occasion = parsedInput.occasion || 'commute';
    const style = parsedInput.style || 'minimalist';
    const candidates = this.getCandidates(items, occasion, style);
    const selectedItems = this.pickOutfitItems(candidates);
    const bodyType = parsedInput.bodyType || bodyData?.bodyType;
    const reason = this.buildReasons(selectedItems, undefined, occasion);

    return {
      items: selectedItems.map((item, index) => ({
        itemId: item.id,
        position: index + 1,
        layer: item.category === 'outerwear' ? 3 : item.category === 'tops' ? 2 : 1,
      })),
      occasion,
      style,
      season: 'all',
      isAiGenerated: true,
      thumbnail: selectedItems.map((item) => item.thumbnail).join(''),
      confidence: Math.min(0.6 + selectedItems.length * 0.08 + reason.length * 0.08, 0.95),
      reason,
      styleAnalysis: this.generateStyleAnalysis(selectedItems, occasion, bodyType),
    };
  }

  async generateOneItemMultipleOutfits(
    items: ClothingItem[],
    targetItemId: string,
    count = 3,
  ): Promise<AIRecommendation[]> {
    const targetItem = items.find((item) => item.id === targetItemId);
    if (!targetItem) return [];

    const occasions: OccasionType[] = ['commute', 'date', 'home', 'sport'];
    return occasions.slice(0, count).map((occasion, index) => {
      const style = OCCASION_STYLES[occasion][0];
      const selectedItems = [
        targetItem,
        ...this.pickOutfitItems(items.filter((item) => item.id !== targetItemId), undefined, targetItem),
      ].slice(0, 4);

      return this.createRecommendation(
        'one-item-multiple-outfits',
        `${targetItem.name}的${occasionLabel[occasion]}搭配`,
        `以 ${targetItem.name} 为核心，组合一套适合${occasionLabel[occasion]}的穿搭。`,
        selectedItems,
        [`围绕 ${targetItem.name} 展开`, '补足上下装和鞋履', '保持色彩协调'],
        {
          id: `outfit_${Date.now()}_${index}`,
          name: `${targetItem.name} ${occasionLabel[occasion]}`,
          items: selectedItems.map((item, position) => ({ itemId: item.id, position: position + 1, layer: position + 1 })),
          occasion,
          style,
          season: 'all',
          isAiGenerated: true,
          thumbnail: selectedItems.map((item) => item.thumbnail).join(''),
          wearCount: 0,
          isFavorite: false,
          tags: [],
          createdAt: new Date(),
          updatedAt: new Date(),
          userId: targetItem.userId,
          likes: 0,
          isPublic: false,
        },
      );
    });
  }

  async generateWeekOutfits(items: ClothingItem[], weather: WeatherCondition): Promise<AIRecommendation[]> {
    const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const occasions: OccasionType[] = ['commute', 'commute', 'commute', 'commute', 'commute', 'home', 'home'];
    const used = new Set<string>();

    return days.map((day, index) => {
      const occasion = occasions[index];
      const style = OCCASION_STYLES[occasion][0];
      let candidates = this.getCandidates(items.filter((item) => !used.has(item.id)), occasion, style, weather);
      if (!candidates.length) candidates = this.getCandidates(items, occasion, style, weather);
      const selectedItems = this.pickOutfitItems(candidates, weather);
      selectedItems.forEach((item) => used.add(item.id));

      return this.createRecommendation(
        'week-outfits',
        `${day}穿搭方案`,
        `适合${occasionLabel[occasion]}的一套轻量搭配，尽量减少本周重复穿着。`,
        selectedItems,
        this.buildReasons(selectedItems, weather, occasion),
      );
    });
  }

  async rateOutfit(
    outfit: Outfit,
    items: ClothingItem[],
    bodyData?: BodyData,
  ): Promise<{
    colorScore: number;
    styleScore: number;
    occasionScore: number;
    bodyFitScore: number;
    totalScore: number;
    suggestions: string[];
    styleTags: string[];
  }> {
    const outfitItems = outfit.items
      .map((outfitItem) => items.find((item) => item.id === outfitItem.itemId))
      .filter(Boolean) as ClothingItem[];

    const colorScore = this.scoreColors(outfitItems);
    const styles = new Set<StyleType>();
    outfitItems.forEach((item) => item.style.forEach((style) => styles.add(style)));
    const styleScore = Math.min(100, 70 + styles.size * 8);
    const occasionScore = outfitItems.some((item) => item.occasion.includes(outfit.occasion)) ? 90 : 65;
    const bodyFitScore = bodyData ? 86 : 80;
    const suggestions: string[] = [];

    if (colorScore < 70) suggestions.push('可以加入黑、白、灰或米色单品，让配色更稳。');
    if (styleScore < 75) suggestions.push('建议减少风格跨度，突出一个主风格。');
    if (occasionScore < 75) suggestions.push(`这套搭配和${occasionLabel[outfit.occasion]}场景的匹配度还可以提高。`);
    if (bodyFitScore < 75) suggestions.push('可以根据身形数据调整腰线、肩线和版型。');

    const styleTags = [...styles].flatMap((style) => STYLE_TAGS[style] || []);
    const totalScore = Math.round((colorScore + styleScore + occasionScore + bodyFitScore) / 4);

    return {
      colorScore,
      styleScore,
      occasionScore,
      bodyFitScore,
      totalScore,
      suggestions,
      styleTags: [...new Set(styleTags)],
    };
  }

  async generateStyleDiagnosis(items: ClothingItem[], outfits: Outfit[]): Promise<{
    styleTags: string[];
    preferredStyles: StyleType[];
    styleScore: number;
    recommendations: string[];
  }> {
    const styleCount: Partial<Record<StyleType, number>> = {};
    items.forEach((item) => item.style.forEach((style) => {
      styleCount[style] = (styleCount[style] || 0) + 1;
    }));
    outfits.forEach((outfit) => {
      styleCount[outfit.style] = (styleCount[outfit.style] || 0) + 2;
    });

    const preferredStyles = Object.entries(styleCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([style]) => style as StyleType);
    const styleTags = preferredStyles.flatMap((style) => STYLE_TAGS[style] || []);

    return {
      styleTags: [...new Set(styleTags)],
      preferredStyles,
      styleScore: preferredStyles.length ? Math.min(100, 72 + preferredStyles.length * 7) : 0,
      recommendations: [
        '保留高频风格作为衣橱主线，购物时优先补齐基础款。',
        '每周尝试一套低风险新搭配，逐步扩展风格边界。',
        '把低穿着次数单品加入首页推荐，提升衣橱利用率。',
      ],
    };
  }

  private getCandidates(
    items: ClothingItem[],
    occasion: OccasionType,
    style: StyleType,
    weather?: WeatherCondition,
  ): ClothingItem[] {
    return items.filter((item) => {
      if (item.isArchived) return false;
      if (weather?.temperature && weather.temperature > 28 && item.category === 'outerwear') return false;
      return item.occasion.includes(occasion) || item.style.includes(style);
    });
  }

  private pickOutfitItems(items: ClothingItem[], weather?: WeatherCondition, anchor?: ClothingItem): ClothingItem[] {
    const selected: ClothingItem[] = [];
    if (anchor) selected.push(anchor);

    const pick = (category: ClothingItem['category']) => {
      const existingColors = selected.map((item) => item.color);
      const pool = items
        .filter((item) => item.category === category && !selected.some((selectedItem) => selectedItem.id === item.id))
        .sort((a, b) => {
          const aScore = existingColors.reduce((sum, color) => sum + this.calculateColorScore(color, a.color), 0);
          const bScore = existingColors.reduce((sum, color) => sum + this.calculateColorScore(color, b.color), 0);
          return bScore - aScore;
        });
      if (pool[0]) selected.push(pool[0]);
    };

    if (!selected.some((item) => item.category === 'dresses')) {
      if (!selected.some((item) => item.category === 'tops')) pick('tops');
      if (!selected.some((item) => item.category === 'bottoms')) pick('bottoms');
    }
    if (weather && weather.temperature < 20) pick('outerwear');
    pick('shoes');
    pick('accessories');

    return selected.slice(0, 5);
  }

  private buildReasons(items: ClothingItem[], weather: WeatherCondition | undefined, occasion: OccasionType): string[] {
    const reasons = [`适合${occasionLabel[occasion]}场景`];
    if (weather) {
      if (weather.temperature < 18) reasons.push('加入外套提升保暖度');
      if (weather.temperature > 28) reasons.push('优先选择轻薄透气单品');
      if (weather.condition === 'rainy') reasons.push('雨天建议搭配防水鞋或深色下装');
    }
    if (items.length >= 3) reasons.push('上下装与鞋履组合完整');
    return reasons;
  }

  private parseUserInput(input: string): { occasion?: OccasionType; style?: StyleType; bodyType?: BodyType } {
    const result: { occasion?: OccasionType; style?: StyleType; bodyType?: BodyType } = {};
    if (input.includes('通勤') || input.includes('上班')) result.occasion = 'commute';
    if (input.includes('约会')) result.occasion = 'date';
    if (input.includes('聚会')) result.occasion = 'party';
    if (input.includes('运动')) result.occasion = 'sport';
    if (input.includes('旅行')) result.occasion = 'travel';
    if (input.includes('居家')) result.occasion = 'home';
    if (input.includes('面试')) result.occasion = 'interview';

    if (input.includes('简约')) result.style = 'minimalist';
    if (input.includes('休闲')) result.style = 'casual';
    if (input.includes('商务')) result.style = 'business';
    if (input.includes('甜美')) result.style = 'sweet';
    if (input.includes('酷')) result.style = 'edgy';

    if (input.includes('梨形')) result.bodyType = 'pear';
    if (input.includes('苹果')) result.bodyType = 'apple';
    if (input.includes('沙漏')) result.bodyType = 'hourglass';
    return result;
  }

  private generateStyleAnalysis(items: ClothingItem[], occasion: OccasionType, bodyType?: BodyType): string {
    const styles = [...new Set(items.flatMap((item) => item.style))];
    const tags = styles.flatMap((style) => STYLE_TAGS[style] || [style]).slice(0, 4);
    const bodyAdvice = bodyType ? ` 结合身形建议：${BODY_TYPE_RECOMMENDATIONS[bodyType].join('、')}。` : '';
    return `这套搭配偏${tags.join('、') || '日常'}，适合${occasionLabel[occasion]}场景。${bodyAdvice}`;
  }

  private scoreColors(items: ClothingItem[]): number {
    if (items.length < 2) return 85;
    let total = 0;
    let pairs = 0;
    for (let i = 0; i < items.length; i += 1) {
      for (let j = i + 1; j < items.length; j += 1) {
        total += this.calculateColorScore(items[i].color, items[j].color);
        pairs += 1;
      }
    }
    return Math.round((total / pairs) * 100);
  }

  private createRecommendation(
    type: AIRecommendation['type'],
    title: string,
    description: string,
    items: ClothingItem[],
    reason: string[],
    outfit?: Outfit,
  ): AIRecommendation {
    return {
      id: `rec_${type}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type,
      title,
      description,
      outfit,
      items,
      confidence: 0.85,
      reason,
      context: {},
      isRead: false,
      isApplied: false,
      createdAt: new Date(),
    };
  }
}

export const aiService = AIService.getInstance();
