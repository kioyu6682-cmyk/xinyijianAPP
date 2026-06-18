import { useState, useEffect, useRef } from 'react';
import './App.css';
import { HomePage } from './pages/HomePage';
import { WardrobePage } from './pages/WardrobePage';
import { CommunityPage } from './pages/CommunityPage';
import BodyFitPage from './pages/BodyFitPage';
import CalendarPage from './pages/CalendarPage';
import RatingPage from './pages/RatingPage';
import { WardrobeProvider, useWardrobeContext } from './context/WardrobeContext';
import { AuthProvider } from './context/AuthContext';
import { MatchPage } from './pages/MatchPage';
import { MePage } from './pages/MePage';
import InspirationPage from './pages/InspirationPage';
import { PromptDetailPage } from './pages/PromptDetailPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { MessagesPage } from './pages/MessagesPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { AboutPage } from './pages/AboutPage';
import { ProfileEditPage } from './pages/ProfileEditPage';
import { ClothingDetailPage } from './pages/ClothingDetailPage';
import { OutfitDetailPage } from './pages/OutfitDetailPage';
import { PostDetailPage } from './pages/PostDetailPage';
import { BottleDetailPage } from './pages/BottleDetailPage';
import { EcoDetailPage } from './pages/EcoDetailPage';
import { StyleDetailPage } from './pages/StyleDetailPage';
import { HelpDetailPage } from './pages/HelpDetailPage';
import { HomeIcon, WardrobeIcon, CommunityIcon, UserIcon, PlusIcon, ImageIcon } from './components/Icons';
import { ChatPanel, ChatButton } from './components/ChatPanel';
import { NetworkStatusBanner } from './components/NetworkStatusBanner';
import type { ClothingItem } from './types';

export type AppPage = 'home' | 'wardrobe' | 'match' | 'community' | 'me' | 'body-fit' | 'calendar' | 'rating' | 'inspiration' | 'prompts' | 'favorites' | 'history' | 'settings' | 'messages' | 'feedback' | 'about' | 'profile-edit' | 'clothing-detail' | 'outfit-detail' | 'post-detail' | 'bottle-detail' | 'eco-detail' | 'style-detail' | 'help-detail';

const COMMUNITY_UNREAD = 5;

type NewWardrobeItem = Omit<ClothingItem, 'id' | 'createdAt' | 'updatedAt' | 'userId'>;

type PendingUpload = {
  imageDataUrl: string;
  fileName: string;
  fileSize: number;
};

type UploadFormState = {
  name: string;
  category: ClothingItem['category'];
  subCategory: string;
  brand: string;
  color: string;
  material: string;
  size: string;
  price: string;
  tags: string;
  notes: string;
};

const CATEGORY_OPTIONS: Array<{ value: ClothingItem['category']; label: string; subCategory: string }> = [
  { value: 'tops', label: '上衣', subCategory: '上衣' },
  { value: 'bottoms', label: '下装', subCategory: '下装' },
  { value: 'dresses', label: '连衣裙', subCategory: '连衣裙' },
  { value: 'outerwear', label: '外套', subCategory: '外套' },
  { value: 'shoes', label: '鞋履', subCategory: '鞋履' },
  { value: 'bags', label: '包袋', subCategory: '包袋' },
  { value: 'accessories', label: '配饰', subCategory: '配饰' },
  { value: 'underwear', label: '内衣', subCategory: '内衣' },
];

const inferCategoryFromName = (name: string): ClothingItem['category'] => {
  const lowerName = name.toLowerCase();

  if (/(鞋|靴|sneaker|shoe|boot|loafer|heel)/i.test(lowerName)) return 'shoes';
  if (/(包|袋|bag|tote|handbag|clutch)/i.test(lowerName)) return 'bags';
  if (/(裙|dress|skirt)/i.test(lowerName)) return 'dresses';
  if (/(裤|jeans|pants|trouser|shorts)/i.test(lowerName)) return 'bottoms';
  if (/(外套|风衣|大衣|coat|jacket|blazer|trench)/i.test(lowerName)) return 'outerwear';
  if (/(帽|围巾|项链|耳环|belt|scarf|hat|necklace)/i.test(lowerName)) return 'accessories';

  return 'tops';
};

const getDefaultUploadForm = (fileName: string): UploadFormState => {
  const cleanName = fileName.replace(/\.[^.]+$/, '').trim();
  const category = inferCategoryFromName(cleanName);
  const categoryOption = CATEGORY_OPTIONS.find((option) => option.value === category);

  return {
    name: cleanName ? cleanName.slice(0, 18) : '本地上传单品',
    category,
    subCategory: categoryOption?.subCategory ?? '本地上传',
    brand: '',
    color: '#F8F8F8',
    material: '',
    size: '',
    price: '',
    tags: '本地上传, 待完善',
    notes: '',
  };
};

const createUploadedWardrobeItem = (
  imageDataUrl: string,
  fileName: string,
  form: UploadFormState,
): NewWardrobeItem => {
  const fallback = getDefaultUploadForm(fileName);
  const tags = form.tags
    .split(/[,，\s]+/)
    .map((tag) => tag.trim())
    .filter(Boolean);

  return {
    name: form.name.trim() || fallback.name,
    category: form.category,
    subCategory: form.subCategory.trim() || fallback.subCategory,
    brand: form.brand.trim() || '本地上传',
    color: form.color,
    colors: [form.color],
    pattern: 'solid',
    material: form.material.trim() || '待补充',
    season: ['all'],
    style: ['casual'],
    occasion: ['home', 'commute'],
    size: form.size.trim() || '待补充',
    fit: 'regular',
    price: Number(form.price) || 0,
    purchaseDate: new Date(),
    purchaseChannel: '本地上传',
    images: [imageDataUrl],
    thumbnail: imageDataUrl,
    wearCount: 0,
    isFavorite: false,
    isArchived: false,
    tags: tags.length > 0 ? tags : ['本地上传', '待完善'],
    notes: form.notes.trim() || '从本地图片上传入橱，可在详情页继续完善穿着记录。',
    careInstructions: '待补充',
    sustainability: { isRecycled: false },
  };
};

function AppShell() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [globalToast, setGlobalToast] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [pendingUpload, setPendingUpload] = useState<PendingUpload | null>(null);
  const [uploadForm, setUploadForm] = useState<UploadFormState>(() => getDefaultUploadForm(''));
  const [isSavingUpload, setIsSavingUpload] = useState(false);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const { items, addItem } = useWardrobeContext();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const pages: AppPage[] = ['home', 'wardrobe', 'match', 'community', 'me', 'body-fit', 'calendar', 'rating', 'inspiration', 'prompts', 'favorites', 'history', 'settings', 'messages', 'feedback', 'about', 'profile-edit', 'clothing-detail', 'outfit-detail', 'post-detail', 'bottle-detail', 'eco-detail', 'style-detail', 'help-detail'];
    const handleNavigate = (e: Event) => {
        const ce = e as CustomEvent<{ page?: string; detailId?: string; params?: Record<string, string> }>;
        const p = ce.detail?.page;
        console.log('=== 导航事件 ===');
        console.log('page:', p);
        console.log('params:', ce.detail?.params);
        console.log('detailId:', ce.detail?.detailId);
        if (p && pages.includes(p as AppPage)) {
          console.log('导航到:', p);
          setCurrentPage(p as AppPage);
          // 支持多种参数格式
          const id = ce.detail?.params?.id || ce.detail?.detailId;
          console.log('detailId设置为:', id);
          setDetailId(id ?? null);
        } else {
          console.log('页面不存在:', p);
        }
      };
    const handleOpenModal = (e: Event) => {
      const ce = e as CustomEvent<{ type?: string }>;
      if (ce.detail?.type === 'upload') setShowModal(true);
    };
    const handleAppToast = (e: Event) => {
      const ce = e as CustomEvent<{ message?: string }>;
      if (ce.detail?.message) {
        setGlobalToast(ce.detail.message);
        window.setTimeout(() => setGlobalToast(null), 2600);
      }
    };
    window.addEventListener('navigate', handleNavigate);
    window.addEventListener('openModal', handleOpenModal);
    window.addEventListener('app-toast', handleAppToast);
    return () => {
      window.removeEventListener('navigate', handleNavigate);
      window.removeEventListener('openModal', handleOpenModal);
      window.removeEventListener('app-toast', handleAppToast);
    };
  }, []);

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

  const openLocalUpload = () => {
    uploadInputRef.current?.click();
  };

  const pushToast = (msg: string) => {
    if (showModal && (msg.includes('相机') || msg.includes('相册') || msg.includes('链接') || msg.includes('鐩告満') || msg.includes('鐩稿唽') || msg.includes('閾炬帴'))) {
      openLocalUpload();
      return;
    }
    setGlobalToast(msg);
    window.setTimeout(() => setGlobalToast(null), 2600);
  };

  const closeUploadModal = () => {
    setShowModal(false);
    setPendingUpload(null);
    setUploadForm(getDefaultUploadForm(''));
    setIsSavingUpload(false);
  };

  const handleLocalFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      pushToast('请选择图片文件');
      return;
    }

    const reader = new FileReader();

    reader.onload = async () => {
      const imageDataUrl = typeof reader.result === 'string' ? reader.result : '';

      if (!imageDataUrl) {
        pushToast('图片读取失败，请换一张图片');
        return;
      }

      setPendingUpload({ imageDataUrl, fileName: file.name, fileSize: file.size });
      setUploadForm(getDefaultUploadForm(file.name));
      setShowModal(true);
    };

    reader.onerror = () => {
      pushToast('图片读取失败，请换一张图片');
    };

    reader.readAsDataURL(file);
  };

  const handleUploadCategoryChange = (category: ClothingItem['category']) => {
    const categoryOption = CATEGORY_OPTIONS.find((option) => option.value === category);
    setUploadForm((form) => ({
      ...form,
      category,
      subCategory: form.subCategory === '本地上传' || CATEGORY_OPTIONS.some((option) => option.subCategory === form.subCategory)
        ? categoryOption?.subCategory ?? form.subCategory
        : form.subCategory,
    }));
  };

  const handleConfirmUpload = async () => {
    if (!pendingUpload) {
      openLocalUpload();
      return;
    }

    if (!uploadForm.name.trim()) {
      pushToast('请先填写单品名称');
      return;
    }

    setIsSavingUpload(true);

    try {
      const item = createUploadedWardrobeItem(pendingUpload.imageDataUrl, pendingUpload.fileName, uploadForm);
      const savedItem = await addItem(item);
      setShowModal(false);
      setPendingUpload(null);
      setUploadForm(getDefaultUploadForm(''));
      setCurrentPage('wardrobe');
      setDetailId(null);
      window.setTimeout(() => {
        document.querySelector('.main-content')?.scrollTo({ top: 0, behavior: 'auto' });
      }, 0);
      pushToast(savedItem ? `${item.name} 已入柜` : `${item.name} 已保存到本地衣橱`);
    } catch (error) {
      console.error('本地上传入柜失败:', error);
      pushToast('保存失败，请再试一次');
    } finally {
      setIsSavingUpload(false);
    }
  };

  const openPostDetail = (id: string) => {
    setDetailId(id);
    setCurrentPage('post-detail');
    window.setTimeout(() => {
      document.querySelector('.main-content')?.scrollTo({ top: 0, behavior: 'auto' });
    }, 0);
  };

  const openBottleDetail = (id: string) => {
    setDetailId(id);
    setCurrentPage('bottle-detail');
    window.setTimeout(() => {
      document.querySelector('.main-content')?.scrollTo({ top: 0, behavior: 'auto' });
    }, 0);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'wardrobe':
        return <WardrobePage />;
      case 'match':
        return <MatchPage />;
      case 'community':
        return <CommunityPage onOpenPostDetail={openPostDetail} onOpenBottleDetail={openBottleDetail} />;
      case 'me':
        return <MePage />;
      case 'body-fit':
        return <BodyFitPage />;
      case 'calendar':
        return <CalendarPage />;
      case 'rating':
        return <RatingPage />;
      case 'inspiration':
        return <InspirationPage />;
      case 'prompts':
        return <PromptDetailPage />;
      case 'favorites':
        return <FavoritesPage />;
      case 'history':
        return <HistoryPage />;
      case 'settings':
        return <SettingsPage />;
      case 'messages':
        return <MessagesPage />;
      case 'feedback':
        return <FeedbackPage />;
      case 'about':
        return <AboutPage />;
      case 'profile-edit':
        return <ProfileEditPage />;
      case 'clothing-detail':
        return <ClothingDetailPage itemId={detailId ?? ''} onBack={() => { setCurrentPage('wardrobe'); setDetailId(null); }} />;
      case 'outfit-detail':
        return <OutfitDetailPage outfitId={detailId ?? ''} />;
      case 'post-detail':
        return <PostDetailPage postId={detailId ?? ''} onBack={() => { setCurrentPage('community'); setDetailId(null); }} />;
      case 'bottle-detail':
        return <BottleDetailPage bottleId={detailId ?? ''} onBack={() => { setCurrentPage('community'); setDetailId(null); }} />;
      case 'eco-detail':
        return <EcoDetailPage onBack={() => { setCurrentPage('home'); setDetailId(null); }} />;
      case 'style-detail':
        return <StyleDetailPage onBack={() => { setCurrentPage('me'); setDetailId(null); }} />;
      case 'help-detail':
        return <HelpDetailPage onBack={() => { setCurrentPage('community'); setDetailId(null); }} />;
      default:
        return <HomePage />;
    }
  };

  const wardrobeCount = items.length;

  return (
    <div className="app-container">
      <NetworkStatusBanner />
      <div className="status-bar">
        <span>{formatTime(currentTime)}</span>
        <button
          type="button"
          className="status-bar__me"
          onClick={() => setCurrentPage('me')}
          aria-label="打开我的"
        >
          <span aria-hidden>我的</span>
        </button>
      </div>

      <main className="main-content">{renderPage()}</main>

      {currentPage !== 'post-detail' && currentPage !== 'bottle-detail' && (
      <nav className="bottom-nav" aria-label="主导航">
        <button
          type="button"
          className={currentPage === 'home' ? 'active' : ''}
          onClick={() => setCurrentPage('home')}
        >
          <span className="nav-icon" aria-hidden>
            <HomeIcon size={22} />
          </span>
          <span className="nav-label">首页</span>
        </button>
        <button
          type="button"
          className={currentPage === 'wardrobe' ? 'active' : ''}
          onClick={() => setCurrentPage('wardrobe')}
        >
          <span className="nav-icon" aria-hidden>
            <WardrobeIcon size={22} />
          </span>
          <span className="nav-label">衣橱</span>
          {wardrobeCount > 0 && <span className="nav-badge">{wardrobeCount}</span>}
        </button>

        <button
          type="button"
          className="bottom-nav__add"
          onClick={() => setShowModal(true)}
          aria-label="添加入橱"
        >
          <span className="nav-icon nav-icon--add" aria-hidden>
            <PlusIcon size={24} />
          </span>
          <span className="nav-label">入橱</span>
        </button>

        <button
          type="button"
          className={currentPage === 'community' ? 'active' : ''}
          onClick={() => setCurrentPage('community')}
        >
          <span className="nav-icon" aria-hidden>
            <CommunityIcon size={22} />
          </span>
          <span className="nav-label">社区</span>
          {COMMUNITY_UNREAD > 0 && (
            <span className={`nav-badge ${COMMUNITY_UNREAD > 0 ? 'nav-badge--pulse' : ''}`}>{COMMUNITY_UNREAD}</span>
          )}
        </button>
        <button
          type="button"
          className={currentPage === 'me' ? 'active' : ''}
          onClick={() => setCurrentPage('me')}
        >
          <span className="nav-icon" aria-hidden>
            <UserIcon size={22} />
          </span>
          <span className="nav-label">我的</span>
        </button>
      </nav>
      )}

      {showModal && (
        <div
          className="modal-overlay"
          role="presentation"
          onClick={closeUploadModal}
          onKeyDown={(e) => e.key === 'Escape' && closeUploadModal()}
        >
          <div
            className={`modal-content ${pendingUpload ? 'modal-content--upload-review' : ''}`}
            role="dialog"
            aria-labelledby="upload-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="upload-title">{pendingUpload ? '确认入柜信息' : '添加入橱'}</h3>
            <p
              style={{
                textAlign: 'center',
                fontSize: '0.75rem',
                color: 'var(--xy-ink-muted)',
                marginTop: '-0.75rem',
                marginBottom: '1rem',
              }}
            >
              {pendingUpload ? '确认图片和基础信息后，保存到你的智能衣橱' : '选择一张本地实物图，入柜前可以编辑名称、品类和标签'}
            </p>
            {pendingUpload ? (
              <div className="upload-review">
                <div className="upload-preview-card">
                  <img src={pendingUpload.imageDataUrl} alt={uploadForm.name || '待入柜单品'} />
                  <button type="button" className="upload-preview-change" onClick={openLocalUpload}>
                    更换图片
                  </button>
                </div>

                <div className="upload-form-grid">
                  <label className="upload-field upload-field--full">
                    <span>单品名称</span>
                    <input
                      value={uploadForm.name}
                      maxLength={24}
                      onChange={(event) => setUploadForm((form) => ({ ...form, name: event.target.value }))}
                      placeholder="例如：白色短袖衬衫"
                    />
                  </label>

                  <label className="upload-field">
                    <span>品类</span>
                    <select
                      value={uploadForm.category}
                      onChange={(event) => handleUploadCategoryChange(event.target.value as ClothingItem['category'])}
                    >
                      {CATEGORY_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </label>

                  <label className="upload-field">
                    <span>细分类</span>
                    <input
                      value={uploadForm.subCategory}
                      onChange={(event) => setUploadForm((form) => ({ ...form, subCategory: event.target.value }))}
                      placeholder="例如：衬衫、牛仔裤"
                    />
                  </label>

                  <label className="upload-field">
                    <span>品牌</span>
                    <input
                      value={uploadForm.brand}
                      onChange={(event) => setUploadForm((form) => ({ ...form, brand: event.target.value }))}
                      placeholder="可不填"
                    />
                  </label>

                  <label className="upload-field upload-field--color">
                    <span>主色</span>
                    <input
                      type="color"
                      value={uploadForm.color}
                      onChange={(event) => setUploadForm((form) => ({ ...form, color: event.target.value }))}
                      aria-label="选择主色"
                    />
                  </label>

                  <label className="upload-field">
                    <span>尺码</span>
                    <input
                      value={uploadForm.size}
                      onChange={(event) => setUploadForm((form) => ({ ...form, size: event.target.value }))}
                      placeholder="例如：M / 37"
                    />
                  </label>

                  <label className="upload-field">
                    <span>材质</span>
                    <input
                      value={uploadForm.material}
                      onChange={(event) => setUploadForm((form) => ({ ...form, material: event.target.value }))}
                      placeholder="例如：棉、皮革"
                    />
                  </label>

                  <label className="upload-field">
                    <span>价格</span>
                    <input
                      type="number"
                      min="0"
                      inputMode="decimal"
                      value={uploadForm.price}
                      onChange={(event) => setUploadForm((form) => ({ ...form, price: event.target.value }))}
                      placeholder="可不填"
                    />
                  </label>

                  <label className="upload-field upload-field--full">
                    <span>标签</span>
                    <input
                      value={uploadForm.tags}
                      onChange={(event) => setUploadForm((form) => ({ ...form, tags: event.target.value }))}
                      placeholder="用逗号分隔，例如：通勤, 百搭"
                    />
                  </label>

                  <label className="upload-field upload-field--full">
                    <span>备注</span>
                    <textarea
                      value={uploadForm.notes}
                      rows={2}
                      onChange={(event) => setUploadForm((form) => ({ ...form, notes: event.target.value }))}
                      placeholder="记录来源、穿搭想法或护理提醒"
                    />
                  </label>
                </div>

                <div className="upload-review-actions">
                  <button type="button" className="modal-close" onClick={closeUploadModal}>
                    取消
                  </button>
                  <button
                    type="button"
                    className="upload-save"
                    onClick={handleConfirmUpload}
                    disabled={isSavingUpload}
                  >
                    {isSavingUpload ? '保存中...' : '确认入柜'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="upload-options upload-options--single">
                  <button
                    type="button"
                    className="upload-option upload-option--single"
                    onClick={openLocalUpload}
                  >
                    <div className="upload-icon"><ImageIcon size={28} color="white" /></div>
                    <span>本地上传</span>
                  </button>
                </div>
                <button type="button" className="modal-close" onClick={closeUploadModal}>
                  取消
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        className="upload-file-input"
        onChange={handleLocalFileSelected}
      />

      {globalToast && (
        <div className="toast toast--global" role="status">
          {globalToast}
        </div>
      )}

      <ChatButton onClick={() => setIsChatOpen(true)} />
      <ChatPanel isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <WardrobeProvider>
        <AppShell />
      </WardrobeProvider>
    </AuthProvider>
  );
}

export default App;
