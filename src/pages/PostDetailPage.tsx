import React, { useRef, useState } from 'react';
import { BackIcon, HeartIcon, MessageIcon } from '../components/Icons';
import { CommentEditor } from '../components/CommentEditor';
import { CommentList } from '../components/CommentList';
import { createDetailImage } from '../utils/detailImages';
import communityBeltDressImage from '../assets/detail-images/community-belt-dress-v2.png';
import communityBeltDressLegacyImage from '../assets/detail-images/community-belt-dress.png';
import communityWorkwearImage from '../assets/detail-images/community-workwear.png';
import communityGrayBlueBlazerImage from '../assets/detail-images/community-gray-blue-blazer.png';
import communityOatmealInnerImage from '../assets/detail-images/community-oatmeal-inner.png';
import communitySustainableImage from '../assets/detail-images/community-sustainable.png';
import communityColorSocksImage from '../assets/detail-images/community-color-socks.png';
import styleReportImage from '../assets/detail-images/style-report.png';
import ecoFootprintImage from '../assets/detail-images/eco-footprint.png';
import whiteTshirtImage from '../assets/wardrobe-items/white-tshirt.png';
import blueJeansImage from '../assets/wardrobe-items/blue-jeans.png';
import whiteSneakersImage from '../assets/wardrobe-items/white-sneakers.png';
import grayHoodieImage from '../assets/wardrobe-items/gray-hoodie.png';
import blackHandbagImage from '../assets/wardrobe-items/black-handbag.png';
import './PostDetailPage.css';

interface PostData {
  id: string;
  author: string;
  avatar: string;
  likes: number;
  comments: number;
  tag: string;
  excerpt: string;
  image: string;
  content?: string;
  images?: string[];
  styleNotes: string[];
  outfitPieces: string[];
}

interface Props {
  postId: string;
  onBack: () => void;
}

const ALL_POSTS: PostData[] = [
  {
    id: '1',
    author: '林一',
    avatar: '\u{1F469}',
    likes: 1204,
    comments: 52,
    tag: '腰带魔法',
    excerpt: '用腰带提高腰线，旧连衣裙有了新比例。',
    image: communityBeltDressImage,
    images: [
      communityBeltDressImage,
      communityBeltDressLegacyImage,
      blackHandbagImage,
    ],
    content: '今天试了用腰带改造旧连衣裙，效果出奇的好！高腰线真的能拉长比例，建议大家都试试这个穿搭技巧。',
    styleNotes: ['腰带位置高于自然腰线 2-3cm', '裙摆保持轻盈垂坠，不额外堆叠', '配色控制在米白、浅粉、暖棕之间'],
    outfitPieces: ['旧连衣裙', '细腰带', '浅色低跟鞋', '小号手袋'],
  },
  {
    id: '2',
    author: '阿木',
    avatar: '\u{1F468}',
    likes: 982,
    comments: 41,
    tag: '通勤叙事',
    excerpt: '灰蓝 + 燕麦色，会议室与咖啡馆之间无缝切换。',
    image: communityWorkwearImage,
    images: [
      communityWorkwearImage,
      communityGrayBlueBlazerImage,
      communityOatmealInnerImage,
    ],
    content: '灰蓝与燕麦色的搭配真的是通勤天花板，既专业又温柔。分享我的本周通勤穿搭。',
    styleNotes: ['灰蓝负责利落感，燕麦色负责亲和力', '小面积金属配饰让脸周更精神', '裤装选择直线条，适合会议到咖啡馆转场'],
    outfitPieces: ['灰蓝西装外套', '燕麦色针织内搭', '直筒西裤', '金属耳饰'],
  },
  {
    id: '3',
    author: 'Cici',
    avatar: '\u{1F469}',
    likes: 2401,
    comments: 128,
    tag: '可持续',
    excerpt: '一季只添一件，其余全部来自衣橱重组。',
    image: communitySustainableImage,
    images: [
      communitySustainableImage,
      ecoFootprintImage,
      styleReportImage,
    ],
    content: '坚持可持续时尚已经一年了，每个季度只买一件新衣服，其他搭配都靠衣橱里现有单品的重组。',
    styleNotes: ['按通勤、周末、轻正式建立复配矩阵', '护理和修补也算衣橱预算的一部分', '保留中性色单品，降低重复搭配难度'],
    outfitPieces: ['中性色上衣', '耐穿长裤', '一件季节亮点单品', '衣物护理工具'],
  },
  {
    id: '4',
    author: '周周',
    avatar: '\u{1F469}',
    likes: 756,
    comments: 33,
    tag: '盲盒周末',
    excerpt: '盲盒抽到的撞色袜成了全身点睛。',
    image: communityColorSocksImage,
    images: [
      communityColorSocksImage,
      whiteSneakersImage,
      blueJeansImage,
    ],
    content: '周末盲盒给了我一个惊喜！撞色袜真的好有意思，让全身搭配瞬间有了亮点。',
    styleNotes: ['全身颜色不超过三种', '袜子和包袋做小面积呼应', '裤脚留出一点空间，让袜子成为焦点'],
    outfitPieces: ['撞色袜', '九分裤', '休闲鞋', '同色系小包'],
  },
  { id: 'u11', author: 'Momo', avatar: '\u{1F469}', likes: 342, comments: 18, tag: '腰带魔法', excerpt: '一条腰带三种系法', image: communityBeltDressImage, images: [communityBeltDressImage, communityBeltDressLegacyImage, blackHandbagImage], content: '正系适合通勤，侧系更松弛，叠系可以制造层次。旧裙不用大改，只要把腰线从自然腰上移两厘米，比例就会变轻。', styleNotes: ['正系更利落', '侧系更随意', '叠系适合薄面料'], outfitPieces: ['连衣裙', '细腰带', '低跟鞋'] },
  { id: 'u12', author: '冉冉', avatar: '\u{1F469}', likes: 298, comments: 14, tag: '旧裙焕新', excerpt: '旧裙焕新作战', image: communityBeltDressImage, images: [communityBeltDressImage, whiteTshirtImage, blackHandbagImage], content: '把 A 字裙配短上衣，再用细腰带收出边界。颜色上保留一个中性色锚点，旧裙会显得更清爽。', styleNotes: ['短上衣减少拖沓感', '腰带明确上下身边界', '鞋包用中性色收束'], outfitPieces: ['A 字裙', '短上衣', '细腰带'] },
  { id: 'u21', author: '阿北', avatar: '\u{1F468}', likes: 521, comments: 27, tag: '通勤叙事', excerpt: '我的通勤胶囊衣橱', image: communityWorkwearImage, images: [communityWorkwearImage, communityGrayBlueBlazerImage, communityOatmealInnerImage], content: '我的公式是外套、衬衫、直筒裤、针织衫和低跟鞋。每天只换一处材质或颜色，能保持专业感，也不会早上选衣服太累。', styleNotes: ['核心单品优先低饱和色', '鞋包保持同一风格语言', '用材质变化制造新鲜感'], outfitPieces: ['西装外套', '衬衫', '直筒裤', '低跟鞋'] },
  { id: 'u22', author: 'Sia', avatar: '\u{1F469}', likes: 436, comments: 21, tag: '灰蓝配色', excerpt: '灰蓝配色不沉闷', image: communityWorkwearImage, images: [communityWorkwearImage, communityGrayBlueBlazerImage, communityOatmealInnerImage], content: '灰蓝和燕麦色容易显得安静，加入金属耳饰、细表带或小面积亮色包扣，就能让整套更有焦点。', styleNotes: ['金属配饰不要过大', '亮点集中在脸周或手腕', '保持大面积低饱和'], outfitPieces: ['灰蓝外套', '燕麦内搭', '金属耳饰'] },
  { id: 'u31', author: 'Kiki', avatar: '\u{1F469}', likes: 688, comments: 34, tag: '可持续', excerpt: '一年 12 件计划', image: communitySustainableImage, images: [communitySustainableImage, ecoFootprintImage, styleReportImage], content: '我把每月新购限制为一件，并把预算分给护理、修补和换季整理。少买不是降低风格，而是让每件衣服承担更多场景。', styleNotes: ['先整理再购买', '按季节列真正缺口', '优先延长现有单品寿命'], outfitPieces: ['基础上衣', '耐穿下装', '护理工具'] },
  { id: 'u32', author: '石头', avatar: '\u{1F468}', likes: 604, comments: 31, tag: '可持续', excerpt: '可持续也可以很时髦', image: communitySustainableImage, images: [communitySustainableImage, styleReportImage, ecoFootprintImage], content: '我会给每件衣服至少写出三个搭配场景：通勤、周末和轻正式。能进入三种场景的单品，才值得留下或购入。', styleNotes: ['每件衣服至少 3 个场景', '颜色能与 5 件以上单品相配', '材质适合多季穿着'], outfitPieces: ['白衬衫', '直筒裤', '针织外搭'] },
  { id: 'u41', author: '七七', avatar: '\u{1F469}', likes: 255, comments: 12, tag: '盲盒周末', excerpt: '周末盲盒挑战回放', image: communityColorSocksImage, images: [communityColorSocksImage, whiteSneakersImage, blueJeansImage], content: '这次抽到的是彩色袜子。我把全身颜色压到三种以内，让袜子和包袋呼应，结果比平时的周末穿搭更有记忆点。', styleNotes: ['先确定袜子的主色', '包袋或帽子做颜色呼应', '其余单品保持基础色'], outfitPieces: ['彩色袜子', '休闲鞋', '小包'] },
  { id: 'u42', author: 'Yao', avatar: '\u{1F468}', likes: 219, comments: 10, tag: '撞色袜', excerpt: '撞色袜的安全区', image: communityColorSocksImage, images: [communityColorSocksImage, whiteSneakersImage, grayHoodieImage], content: '撞色袜最稳的方式是让它和包、帽子或内搭有一个颜色关联。面积小但有呼应，就不会显得突兀。', styleNotes: ['只让一个颜色跳出来', '袜子露出面积控制在脚踝附近', '选择干净背景色单品'], outfitPieces: ['撞色袜', '九分裤', '同色配饰'] },
];

export const PostDetailPage: React.FC<Props> = ({ postId, onBack }) => {
  const [likedPostIds, setLikedPostIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('xinyijian_liked_posts') || '[]');
    } catch {
      return [];
    }
  });
  const [commentDelta, setCommentDelta] = useState(0);
  const [refreshCount, setRefreshCount] = useState(0);
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const commentSectionRef = useRef<HTMLDivElement | null>(null);

  const post = ALL_POSTS.find(p => p.id === postId);
  const liked = likedPostIds.includes(postId);

  if (!post) {
    return (
      <div className="post-detail-page">
        <div className="detail-empty">
          <p>帖子未找到</p>
          <button className="btn-primary" onClick={onBack}>返回社区</button>
        </div>
      </div>
    );
  }

  const scrollGallery = (direction: 'prev' | 'next') => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    const distance = gallery.clientWidth * 0.82;
    gallery.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  const handlePostLike = () => {
    const nextLikedPostIds = liked
      ? likedPostIds.filter((id) => id !== postId)
      : [...likedPostIds, postId];

    setLikedPostIds(nextLikedPostIds);
    localStorage.setItem('xinyijian_liked_posts', JSON.stringify(nextLikedPostIds));
  };

  const handleCommentAdded = () => {
    setCommentDelta((count) => count + 1);
    setRefreshCount((count) => count + 1);
  };

  const handleCommentAction = () => {
    commentSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      commentSectionRef.current?.querySelector<HTMLTextAreaElement>('.comment-input')?.focus();
    }, 320);
  };

  return (
    <div className="post-detail-page">
      <header className="detail-page-header">
        <button className="detail-page-back" onClick={onBack}>
          <BackIcon size={20} /> 社区
        </button>
      </header>

      <div className="post-detail-hero">
        <img
          src={post.image}
          alt={post.excerpt}
          className="post-detail-img"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = createDetailImage({
              title: post.tag,
              subtitle: post.excerpt,
              icon: '📸',
            });
          }}
        />
        <div className="post-detail-tag">{post.tag}</div>
      </div>

      <div className="post-detail-body">
        <div className="post-detail-author-row">
          <span className="post-detail-avatar">{post.avatar}</span>
          <span className="post-detail-author">{post.author}</span>
        </div>

        <p className="post-detail-excerpt">{post.excerpt}</p>
        {post.content && <p className="post-detail-content">{post.content}</p>}

        {post.images && post.images.length > 1 && (
          <section className="post-detail-gallery" aria-label="详情页图片图集">
            <div className="post-detail-gallery__head">
              <h3 className="post-detail-section-title">灵感图集</h3>
              <div className="post-detail-gallery__controls" aria-label="灵感图集切换">
                <button type="button" onClick={() => scrollGallery('prev')} aria-label="上一张灵感图">
                  ‹
                </button>
                <button type="button" onClick={() => scrollGallery('next')} aria-label="下一张灵感图">
                  ›
                </button>
              </div>
            </div>
            <div ref={galleryRef} className="post-detail-gallery__scroll">
              {post.images.map((image, index) => (
                <figure key={`${post.id}-${index}`} className="post-detail-gallery__item">
                  <img
                    src={image}
                    alt={`${post.excerpt} 图 ${index + 1}`}
                    loading="lazy"
                    className="post-detail-gallery__img"
                    draggable={false}
                    onError={(event) => {
                      event.currentTarget.src = createDetailImage({
                        title: post.tag,
                        subtitle: post.excerpt,
                        icon: '📸',
                      });
                    }}
                  />
                  <figcaption>{index + 1} / {post.images?.length}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="post-detail-breakdown" aria-label="穿搭拆解">
          <h3 className="post-detail-section-title">穿搭拆解</h3>
          <div className="post-detail-pieces">
            {post.outfitPieces.map((piece) => (
              <span key={piece} className="post-detail-piece">{piece}</span>
            ))}
          </div>
          <div className="post-detail-notes">
            {post.styleNotes.map((note) => (
              <p key={note} className="post-detail-note">{note}</p>
            ))}
          </div>
        </section>

        <div className="post-detail-actions">
          <button
            className={`post-action-btn ${liked ? 'active' : ''}`}
            onClick={handlePostLike}
            type="button"
          >
            <HeartIcon size={18} color={liked ? '#e57082' : 'currentColor'} />
            <span>{post.likes + (liked ? 1 : 0)}</span>
          </button>
          <button className="post-action-btn" type="button" onClick={handleCommentAction}>
            <MessageIcon size={18} />
            <span>{post.comments + commentDelta}</span>
          </button>
          <button className="post-action-btn post-action-btn--share" onClick={() => {
            window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: '已复制分享链接' } }));
          }}>
            分享
          </button>
        </div>
      </div>

      <div className="post-detail-comments" ref={commentSectionRef}>
        <h3 className="post-comments-title">评论 ({post.comments + commentDelta})</h3>
        <CommentEditor postId={post.id} onCommentAdded={handleCommentAdded} />
        <CommentList postId={post.id} key={`${post.id}_${refreshCount}`} />
      </div>

      <div className="detail-bottom-actions">
        <button className="btn-secondary" onClick={onBack}>返回</button>
      </div>
    </div>
  );
};
