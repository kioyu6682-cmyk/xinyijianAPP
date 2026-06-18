import type { ChatMessage } from '../types/chat';

interface ConversationContext {
  lastTopic: string | null;
  history: ChatMessage[];
  lastWeatherQuery: {
    city: string;
    condition: string;
    temperature: number;
  } | null;
}

let conversationContext: ConversationContext = {
  lastTopic: null,
  history: [],
  lastWeatherQuery: null,
};

const weatherConditions = ['晴天', '多云', '阴天', '小雨', '阵雨', '大风'];

const cityPattern =
  /(北京|上海|广州|深圳|杭州|成都|重庆|武汉|南京|苏州|天津|西安|长沙|青岛|厦门|郑州|宁波|合肥|福州|济南|昆明|沈阳|大连|哈尔滨|长春|南昌|贵阳|南宁|太原|兰州|海口|乌鲁木齐)/;

const pick = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

const generateWeather = (city: string) => {
  const month = new Date().getMonth() + 1;
  const baseTemperature = month >= 6 && month <= 8 ? 26 : month <= 2 || month === 12 ? 8 : 18;
  return {
    city,
    condition: pick(weatherConditions),
    temperature: Math.round(baseTemperature + Math.random() * 8),
  };
};

const getWeatherResponse = (city: string): string => {
  const weather = generateWeather(city);
  conversationContext.lastWeatherQuery = weather;
  return `${city}今天大概是${weather.condition}，${weather.temperature}℃左右。建议选择透气但有层次的穿法，出门前再确认一下实时天气会更稳。`;
};

const getOutfitSuggestion = (message: string): string => {
  const weather = conversationContext.lastWeatherQuery;
  const context = weather ? `结合${weather.city}${weather.temperature}℃、${weather.condition}，` : '';

  if (message.includes('通勤') || message.includes('上班')) {
    return `${context}通勤可以选衬衫或针织上衣，加直筒裤和低跟鞋。颜色控制在 2-3 个以内，会显得更利落。`;
  }
  if (message.includes('约会')) {
    return `${context}约会穿搭可以放一点柔和材质，比如针织、半裙或浅色外套，再用小包和耳饰增加精致感。`;
  }
  if (message.includes('运动')) {
    return `${context}运动场景优先选弹性上衣、轻便下装和防滑鞋，外套尽量选择可收纳的薄款。`;
  }

  return `${context}我建议先确定场景，再从衣橱里选一个主角单品。比如白衬衫可以配牛仔裤做清爽日常，也可以配西裤做通勤。`;
};

const getTimeResponse = (): string => {
  const now = new Date();
  const time = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });
  return `现在是${date} ${time}。`;
};

const getGreetingResponse = (): string => pick([
  '嗨，我在。你可以问我天气、穿搭、衣橱整理，或者让我帮你想一套今天能穿出门的搭配。',
  '你好呀，我是你的穿搭助手。告诉我场景、天气或某件单品，我来帮你搭。',
  '来啦。今天想走通勤、休闲、甜美还是酷一点的风格？',
]);

const getThanksResponse = (): string => pick([
  '不客气，能帮上忙就好。',
  '随时来问我，穿搭这件事可以慢慢调出自己的味道。',
  '不用谢，下一套也交给我一起想。',
]);

const getDefaultResponse = (): string => pick([
  '我明白。你可以再告诉我场景、温度或想穿的单品，我会给你更具体的建议。',
  '这个方向可以继续细化：是想更显高、更通勤，还是更有氛围感？',
  '可以的。给我一个关键词，比如“通勤”“约会”“白衬衫”，我就能开始搭。',
]);

const generateLocalResponse = (userMessage: string): string => {
  const message = userMessage.trim();
  const cityMatch = message.match(cityPattern);
  const hasWeatherIntent = /天气|温度|下雨|冷|热/.test(message);
  const hasOutfitIntent = /穿|搭|衣服|裤|裙|鞋|外套|衬衫|通勤|约会|运动/.test(message);

  if (/你好|嗨|hello|hi/i.test(message)) {
    return getGreetingResponse();
  }

  if (/谢谢|感谢|thx|thanks/i.test(message)) {
    return getThanksResponse();
  }

  if (/几点|时间|日期/.test(message)) {
    return getTimeResponse();
  }

  if (hasWeatherIntent) {
    return getWeatherResponse(cityMatch?.[0] || '你所在城市');
  }

  if (hasOutfitIntent) {
    conversationContext.lastTopic = 'outfit';
    return getOutfitSuggestion(message);
  }

  return getDefaultResponse();
};

const generateResponse = async (userMessage: string): Promise<string> => {
  const userMsg: ChatMessage = {
    id: `msg-${Date.now()}`,
    role: 'user',
    content: userMessage,
    timestamp: new Date(),
    status: 'sent',
  };

  conversationContext.history.push(userMsg);
  if (conversationContext.history.length > 20) {
    conversationContext.history.shift();
  }

  return generateLocalResponse(userMessage);
};

export const sendMessage = async (message: ChatMessage): Promise<ChatMessage> => {
  const content = await generateResponse(message.content);
  const response: ChatMessage = {
    id: `msg-${Date.now()}`,
    role: 'assistant',
    content,
    timestamp: new Date(),
    status: 'received',
  };

  conversationContext.history.push(response);
  return response;
};

export const generateId = (): string => {
  return `chat-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

export const resetConversation = (): void => {
  conversationContext = {
    lastTopic: null,
    history: [],
    lastWeatherQuery: null,
  };
};
