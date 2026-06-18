import dressHeroImage from '../assets/detail-images/community-belt-dress-v2.png';
import dressDetailImage from '../assets/detail-images/community-belt-dress.png';
import dressOutfitImage from '../assets/detail-images/community-belt-dress-v2.png';
import sneakersHeroImage from '../assets/wardrobe-items/white-sneakers.png';
import sneakersOutfitImage from '../assets/detail-images/community-color-socks.png';
import sneakersDetailImage from '../assets/wardrobe-items/white-sneakers.png';
import handbagHeroImage from '../assets/wardrobe-items/black-handbag.png';
import handbagDetailImage from '../assets/wardrobe-items/black-handbag.png';
import handbagOutfitImage from '../assets/detail-images/community-oatmeal-inner.png';

export type BottleIcon = 'dress' | 'shoe' | 'scarf';
export type BottleStatus = '漂流中' | '已匹配' | '待认领';

export interface BottleGalleryItem {
  image: string;
  caption: string;
}

export interface BottleTimelineItem {
  title: string;
  detail: string;
  done: boolean;
}

export interface CommunityBottle {
  id: string;
  icon: BottleIcon;
  name: string;
  status: BottleStatus;
  carbon: number;
  water: number;
  waste: number;
  image: string;
  owner: string;
  city: string;
  size: string;
  condition: string;
  material: string;
  story: string;
  matchTip: string;
  gallery: BottleGalleryItem[];
  timeline: BottleTimelineItem[];
}

export const BOTTLES: CommunityBottle[] = [
  {
    id: 'b1',
    icon: 'dress',
    name: '粉色连衣裙',
    status: '漂流中',
    carbon: 2.1,
    water: 480,
    waste: 0.4,
    image: dressHeroImage,
    owner: '林一',
    city: '上海',
    size: 'M 码',
    condition: '九成新',
    material: '轻薄垂坠面料，腰部自带细腰带',
    story: '这条粉色连衣裙适合春夏周末、约会和轻正式场合。原主人希望它继续被认真穿着，而不是安静躺在衣橱里。',
    matchTip: '适合搭配浅色低跟鞋、小号手袋或珍珠配饰，整体会显得温柔又干净。',
    gallery: [
      {
        image: dressHeroImage,
        caption: '连衣裙上身实拍图，能看到整体裙长、腰线位置和柔和的粉色面料。',
      },
      {
        image: dressDetailImage,
        caption: '腰带与裙身比例细节，适合判断是否符合自己的腰线和通勤风格。',
      },
      {
        image: dressOutfitImage,
        caption: '搭配浅色小包和同色系鞋履后的完整效果，适合周末出行。',
      },
    ],
    timeline: [
      { title: '完成清洁护理', detail: '已做基础清洁和熨烫，裙摆状态良好。', done: true },
      { title: '等待同城匹配', detail: '系统会优先匹配尺码、风格和城市都合适的用户。', done: true },
      { title: '确认交接方式', detail: '匹配后可选择线下自提或环保快递。', done: false },
    ],
  },
  {
    id: 'b2',
    icon: 'shoe',
    name: '白色休闲鞋',
    status: '已匹配',
    carbon: 1.6,
    water: 320,
    waste: 0.3,
    image: sneakersHeroImage,
    owner: '阿北',
    city: '杭州',
    size: '37 码',
    condition: '八五成新',
    material: '白色皮面，橡胶鞋底',
    story: '这双白色休闲鞋适合日常通勤和周末出行，鞋型简洁，和牛仔裤、半裙、阔腿裤都能搭配。',
    matchTip: '推荐搭配直筒裤、浅色针织或撞色袜，让基础白鞋成为轻松的日常单品。',
    gallery: [
      {
        image: sneakersHeroImage,
        caption: '白色休闲鞋实物产品图，能看到鞋面、鞋带和整体成色。',
      },
      {
        image: sneakersDetailImage,
        caption: '鞋面和鞋头细节清晰，适合判断皮面状态与日常磨损程度。',
      },
      {
        image: sneakersOutfitImage,
        caption: '休闲鞋搭配撞色袜和宽松裤装，适合周末咖啡馆或城市散步。',
      },
    ],
    timeline: [
      { title: '发布漂流', detail: '原主人上传尺码、鞋面状态和搭配照片。', done: true },
      { title: '完成匹配', detail: '已匹配到杭州同城用户，风格需求相符。', done: true },
      { title: '等待交接确认', detail: '双方确认后更新物流或自提状态。', done: false },
    ],
  },
  {
    id: 'b3',
    icon: 'scarf',
    name: '黑色手提包',
    status: '待认领',
    carbon: 0.5,
    water: 90,
    waste: 0.1,
    image: handbagHeroImage,
    owner: 'Cici',
    city: '苏州',
    size: '小号',
    condition: '九成新',
    material: '黑色纹理皮面，金色五金',
    story: '这只黑色手提包容量适合日常出门，外形利落，既能配通勤装，也能搭配柔和色系的裙装。',
    matchTip: '推荐搭配浅色针织、灰蓝西装或粉色连衣裙，黑色包身能压住整体甜度。',
    gallery: [
      {
        image: handbagHeroImage,
        caption: '黑色手提包实物产品图，能看到包型、皮面纹理和金色五金。',
      },
      {
        image: handbagDetailImage,
        caption: '包身正面和手柄细节清晰，适合判断皮面状态与五金成色。',
      },
      {
        image: handbagOutfitImage,
        caption: '黑色配饰搭配浅色针织和外套，适合通勤或轻正式场景。',
      },
    ],
    timeline: [
      { title: '完成质检', detail: '包身无明显破损，五金状态良好。', done: true },
      { title: '开放认领', detail: '正在等待需要通勤包的用户发起认领。', done: false },
      { title: '生成漂流记录', detail: '认领成功后会写入环保贡献和流转故事。', done: false },
    ],
  },
];
