import React, { useRef, useState } from 'react';
import { HeartIcon, MessageIcon } from '../components/Icons';
import { BOTTLES as COMMUNITY_BOTTLES } from '../data/communityBottles';
import { createDetailImage } from '../utils/detailImages';
import communityBeltDressImage from '../assets/detail-images/community-belt-dress-v2.png';
import communityWorkwearImage from '../assets/detail-images/community-workwear.png';
import communitySustainableImage from '../assets/detail-images/community-sustainable.png';
import communityColorSocksImage from '../assets/detail-images/community-color-socks.png';
import './CommunityPage.css';

type Tab = 'challenge' | 'bottle' | 'help';

type InteractionUser = {
  id: string;
  name: string;
  avatar: string;
  action: '点赞' | '评论' | '转发';
  detailPostId: string;
};

type PostItem = {
  id: string;
  author: string;
  avatar: string;
  likes: number;
  comments: number;
  tag: string;
  excerpt: string;
  image: string;
  interactions: InteractionUser[];
};

type HelpRequest = {
  id: string;
  title: string;
  scene: string;
  question: string;
  tags: string[];
  image: string;
  status: '待应答' | '已收录';
  createdAt: string;
};

type HelpFormState = {
  title: string;
  scene: string;
  question: string;
  tags: string;
};

interface CommunityPageProps {
  onOpenPostDetail?: (postId: string) => void;
  onOpenBottleDetail?: (bottleId: string) => void;
}

const POSTS: PostItem[] = [
  {
    id: '1',
    author: '林一',
    avatar: '👩',
    likes: 1204,
    comments: 52,
    tag: '腰带魔法',
    excerpt: '用腰带提高腰线，旧连衣裙有了新比例。',
    image: communityBeltDressImage,
    interactions: [
      { id: 'u11', name: 'Momo', avatar: '👩', action: '评论', detailPostId: 'u11' },
      { id: 'u12', name: '冉冉', avatar: '👩', action: '点赞', detailPostId: 'u12' },
    ],
  },
  {
    id: '2',
    author: '阿木',
    avatar: '👨',
    likes: 982,
    comments: 41,
    tag: '通勤叙事',
    excerpt: '灰蓝 + 燕麦色，会议室与咖啡馆之间轻松切换。',
    image: communityWorkwearImage,
    interactions: [
      { id: 'u21', name: '阿北', avatar: '👨', action: '转发', detailPostId: 'u21' },
      { id: 'u22', name: 'Sia', avatar: '👩', action: '评论', detailPostId: 'u22' },
    ],
  },
  {
    id: '3',
    author: 'Cici',
    avatar: '👩',
    likes: 2401,
    comments: 128,
    tag: '可持续',
    excerpt: '一季只添一件，其余全部来自衣橱重组。',
    image: communitySustainableImage,
    interactions: [
      { id: 'u31', name: 'Kiki', avatar: '👩', action: '点赞', detailPostId: 'u31' },
      { id: 'u32', name: '石头', avatar: '👨', action: '评论', detailPostId: 'u32' },
    ],
  },
  {
    id: '4',
    author: '周周',
    avatar: '👩',
    likes: 756,
    comments: 33,
    tag: '盲盒周末',
    excerpt: '盲盒抽到的撞色袜成了全身点睛。',
    image: communityColorSocksImage,
    interactions: [
      { id: 'u41', name: '七七', avatar: '👩', action: '转发', detailPostId: 'u41' },
      { id: 'u42', name: 'Yao', avatar: '👨', action: '评论', detailPostId: 'u42' },
    ],
  },
];

const getDefaultHelpForm = (): HelpFormState => ({
  title: '',
  scene: '',
  question: '',
  tags: '',
});

export const CommunityPage: React.FC<CommunityPageProps> = ({ onOpenPostDetail, onOpenBottleDetail }) => {
  const [activeTab, setActiveTab] = useState<Tab>('challenge');
  const [toast, setToast] = useState<string | null>(null);
  const [isHelpComposerOpen, setIsHelpComposerOpen] = useState(false);
  const [selectedHelpRequest, setSelectedHelpRequest] = useState<HelpRequest | null>(null);
  const [helpImage, setHelpImage] = useState('');
  const [helpForm, setHelpForm] = useState<HelpFormState>(() => getDefaultHelpForm());
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('xinyijian_help_requests') || '[]');
    } catch {
      return [];
    }
  });
  const helpFileInputRef = useRef<HTMLInputElement>(null);

  const show = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const openPostDetail = (postId: string) => {
    if (onOpenPostDetail) {
      onOpenPostDetail(postId);
      return;
    }
    window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'post-detail', detailId: postId } }));
  };

  const openBottleDetail = (bottleId: string) => {
    if (onOpenBottleDetail) {
      onOpenBottleDetail(bottleId);
      return;
    }
    window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'bottle-detail', detailId: bottleId } }));
  };

  const openHelpDetail = () => {
    window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'help-detail' } }));
  };

  const updateHelpForm = (key: keyof HelpFormState, value: string) => {
    setHelpForm((form) => ({ ...form, [key]: value }));
  };

  const closeHelpComposer = () => {
    setIsHelpComposerOpen(false);
    setHelpImage('');
    setHelpForm(getDefaultHelpForm());
  };

  const closeHelpRequestDetail = () => {
    setSelectedHelpRequest(null);
  };

  const handleHelpImageSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      show('请选择图片文件');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setHelpImage(reader.result);
    };
    reader.onerror = () => show('图片读取失败，请换一张试试');
    reader.readAsDataURL(file);
  };

  const submitHelpRequest = () => {
    const title = helpForm.title.trim();
    const scene = helpForm.scene.trim();
    const question = helpForm.question.trim();

    if (!title) {
      show('请填写求助标题');
      return;
    }

    if (!question) {
      show('请填写具体求助问题');
      return;
    }

    const tags = helpForm.tags
      .split(/[,，\s]+/)
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 4);

    const request: HelpRequest = {
      id: `help_${Date.now()}`,
      title,
      scene: scene || '日常搭配',
      question,
      tags: tags.length ? tags : ['待应答'],
      image: helpImage || createDetailImage({ title, subtitle: scene || '搭配求助', icon: '?' }),
      status: '待应答',
      createdAt: new Date().toISOString(),
    };

    const nextRequests = [request, ...helpRequests];
    setHelpRequests(nextRequests);
    localStorage.setItem('xinyijian_help_requests', JSON.stringify(nextRequests));
    closeHelpComposer();
    show('求助已发布，等待社区应答');
  };

  return (
    <div className="community-page">
      <header className="comm-header">
        <div className="comm-header__row">
          <div>
            <p className="comm-kicker">可持续时尚沙龙</p>
            <h1 className="comm-title">社区</h1>
            <p className="comm-sub">灵感挑战、衣物漂流与搭配求助，在同一空间完成流转与共创。</p>
          </div>
          <button
            type="button"
            className="comm-header__btn"
            onClick={() => window.dispatchEvent(new CustomEvent('navigate', { detail: { page: 'prompts' } }))}
            title="AI提示词"
          >
            💡
          </button>
        </div>
      </header>

      <div className="community-tabs" role="tablist">
        {[
          { id: 'challenge' as const, label: '灵感挑战' },
          { id: 'bottle' as const, label: '衣物漂流' },
          { id: 'help' as const, label: '搭配求助' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`community-tabs__btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'challenge' && (
        <>
          <button type="button" className="challenge-card challenge-card--btn" onClick={() => openPostDetail('u11')}>
            <p className="challenge-eyebrow">本周主题</p>
            <h2>腰带魔法</h2>
            <p className="challenge-lead">用一条腰带重构轮廓与比例，让旧装产生新的建筑感。</p>
            <ul className="challenge-rules">
              <li>至少 1 件入橱超过 90 天的单品</li>
              <li>发布时带上 #腰带魔法 标签</li>
              <li>完成可获得环保勋章与风格盲盒券</li>
            </ul>
            <span className="join-btn join-btn--inline">了解详情</span>
          </button>
          <button type="button" className="join-btn join-btn--full" onClick={() => openPostDetail('u12')}>
            立即参与
          </button>

          <h3 className="comm-section-title">热门分享</h3>
          <div className="post-grid">
            {POSTS.map((post) => (
              <article key={post.id} className="post-card">
                <button type="button" className="post-card__main post-card--btn" onClick={() => openPostDetail(post.id)}>
                  <div className="post-image">
                    <img src={post.image} alt={post.excerpt} className="post-image__img" loading="lazy" />
                  </div>
                  <div className="post-tag">{post.tag}</div>
                  <div className="post-info">
                    <div className="post-author">
                      <span className="author-avatar">{post.avatar}</span>
                      <span>{post.author}</span>
                    </div>
                    <div className="post-stats">
                      <span><HeartIcon size={14} /> {post.likes}</span>
                      <span><MessageIcon size={14} /> {post.comments}</span>
                    </div>
                    <p className="post-excerpt">{post.excerpt}</p>
                    <span className="post-detail-link">点进帖子查看详情</span>
                  </div>
                </button>
                <div className="post-interactors">
                  {post.interactions.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      className="post-interactor-btn"
                      onClick={() => openPostDetail(user.detailPostId)}
                    >
                      <span className="author-avatar">{user.avatar}</span>
                      <span>{user.name} · {user.action}</span>
                      <small>详情</small>
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {activeTab === 'bottle' && (
        <div className="bottle-panel">
          <button type="button" className="bottle-panel__head bottle-panel__head--btn" onClick={() => show('累计减碳数据来自每一次漂流匹配')}>
            <div className="bottle-panel__head-text">
              <h3>衣物漂流瓶</h3>
              <p className="bottle-lead">闲置流转替代丢弃，每一次匹配都在量化环境收益。</p>
            </div>
            <span className="eco-pill">累计减碳 12.4 kg</span>
          </button>
          <div className="bottle-list">
            {COMMUNITY_BOTTLES.map((bottle) => (
              <button key={bottle.id} type="button" className="bottle-card bottle-card--btn" onClick={() => openBottleDetail(bottle.id)}>
                <div className="bottle-card__icon">
                  <img src={bottle.image} alt={bottle.name} />
                </div>
                <div className="bottle-card__body">
                  <h4>{bottle.name}</h4>
                  <span className={`bottle-status bottle-status--${bottle.status === '已匹配' ? 'ok' : 'float'}`}>{bottle.status}</span>
                  <dl className="bottle-metrics">
                    <div><dt>减碳</dt><dd>{bottle.carbon} kg</dd></div>
                    <div><dt>节水</dt><dd>{bottle.water} L</dd></div>
                    <div><dt>减废</dt><dd>{bottle.waste} kg</dd></div>
                  </dl>
                  <span className="bottle-detail-link">查看漂流详情</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'help' && (
        <div className="help-panel">
          <div className="help-card">
            <h3>搭配求助区</h3>
            <p>上传单品照片与场合标签，由认证搭配师与社区达人共同应答，形成可执行的方案卡片。</p>
            <button type="button" className="ask-help-btn" onClick={() => setIsHelpComposerOpen(true)}>
              发布求助
            </button>
            <div className="help-actions">
              <button type="button" className="help-link" onClick={openHelpDetail}>浏览公开求助</button>
              <button type="button" className="help-link" onClick={() => show('达人应答通知已开启')}>成为应答达人</button>
            </div>
          </div>

          {helpRequests.length > 0 && (
            <section className="help-my-requests" aria-label="我发布的求助">
              <div className="help-my-requests__head">
                <h3>我发布的求助</h3>
                <span>{helpRequests.length} 条</span>
              </div>
              {helpRequests.map((request) => (
                <button
                  key={request.id}
                  type="button"
                  className="help-request-card help-request-card--button"
                  onClick={() => setSelectedHelpRequest(request)}
                >
                  <img src={request.image} alt={request.title} />
                  <div>
                    <div className="help-request-card__top">
                      <h4>{request.title}</h4>
                      <span>{request.status}</span>
                    </div>
                    <p>{request.question}</p>
                    <div className="help-request-card__meta">
                      <strong>{request.scene}</strong>
                      {request.tags.map((tag) => <em key={tag}>{tag}</em>)}
                    </div>
                  </div>
                </button>
              ))}
            </section>
          )}

          <p className="help-foot">云端众创 · 回复可被收录进你的「灵感手册」</p>
        </div>
      )}

      {isHelpComposerOpen && (
        <div className="help-composer-overlay" role="presentation" onClick={closeHelpComposer}>
          <section className="help-composer" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <div className="help-composer__grab" />
            <header className="help-composer__head">
              <div>
                <p>发布求助</p>
                <h2>让大家帮你搭</h2>
              </div>
              <button type="button" onClick={closeHelpComposer}>关闭</button>
            </header>

            <button type="button" className="help-upload-box" onClick={() => helpFileInputRef.current?.click()}>
              {helpImage ? <img src={helpImage} alt="求助图片预览" /> : <span>上传单品照片</span>}
            </button>

            <div className="help-form-grid">
              <label className="help-form-field">
                <span>求助标题</span>
                <input value={helpForm.title} onChange={(event) => updateHelpForm('title', event.target.value)} placeholder="例如：灰蓝外套怎么搭" />
              </label>
              <label className="help-form-field">
                <span>场景</span>
                <input value={helpForm.scene} onChange={(event) => updateHelpForm('scene', event.target.value)} placeholder="通勤 / 周末 / 约会" />
              </label>
              <label className="help-form-field help-form-field--full">
                <span>具体问题</span>
                <textarea value={helpForm.question} onChange={(event) => updateHelpForm('question', event.target.value)} placeholder="说明你卡住的地方，比如颜色、比例、鞋包选择..." rows={4} />
              </label>
              <label className="help-form-field help-form-field--full">
                <span>标签</span>
                <input value={helpForm.tags} onChange={(event) => updateHelpForm('tags', event.target.value)} placeholder="用逗号分隔，例如：通勤, 灰蓝, 外套" />
              </label>
            </div>

            <div className="help-composer__actions">
              <button type="button" className="help-composer__secondary" onClick={closeHelpComposer}>取消</button>
              <button type="button" className="help-composer__primary" onClick={submitHelpRequest}>发布求助</button>
            </div>

            <input ref={helpFileInputRef} type="file" accept="image/*" className="help-file-input" onChange={handleHelpImageSelected} />
          </section>
        </div>
      )}

      {selectedHelpRequest && (
        <div className="help-detail-overlay" role="presentation" onClick={closeHelpRequestDetail}>
          <section
            className="help-request-detail"
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-request-detail-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="help-composer__grab" />
            <header className="help-composer__head">
              <div>
                <p>我的求助帖</p>
                <h2 id="help-request-detail-title">{selectedHelpRequest.title}</h2>
              </div>
              <button type="button" onClick={closeHelpRequestDetail}>关闭</button>
            </header>

            <img className="help-request-detail__image" src={selectedHelpRequest.image} alt={selectedHelpRequest.title} />

            <div className="help-request-detail__status">
              <span>{selectedHelpRequest.status}</span>
              <strong>{new Date(selectedHelpRequest.createdAt).toLocaleDateString('zh-CN')}</strong>
            </div>

            <section className="help-request-detail__card">
              <h3>求助问题</h3>
              <p>{selectedHelpRequest.question}</p>
            </section>

            <section className="help-request-detail__card">
              <h3>场景与标签</h3>
              <div className="help-request-detail__tags">
                <span>{selectedHelpRequest.scene}</span>
                {selectedHelpRequest.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </section>

            <section className="help-request-detail__card">
              <h3>应答进度</h3>
              <div className="help-request-progress">
                <div className="is-done"><span />已发布到搭配求助区</div>
                <div><span />等待社区达人给出方案</div>
                <div><span />收录为可执行搭配卡片</div>
              </div>
            </section>
          </section>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};
