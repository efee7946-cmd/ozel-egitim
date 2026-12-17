// YıldızCan atlas ekran listesi. Sıra, kullanıcının uygulamada karşılaştığı sıradır.
// Yeni ekran eklemek: bu listeye bir satır ekleyin. `run` sayfayı o ekrana getirir.
// group: first (ilk açılış), child (çocuk ekranları), adult (yetişkin ekranları), dialog (pencereler)
// tolerance: canlıyla farkın kaç oranına kadar "aynı" sayılacağı (varsayılan 0.0003)

export const GROUPS = [
    { key: 'first', label: 'İlk açılış' },
    { key: 'child', label: 'Çocuk ekranları' },
    { key: 'adult', label: 'Yetişkin ekranları' },
    { key: 'dialog', label: 'Pencereler' },
];

const show = (page, id) => page.evaluate((id) => showOnly(id, { skipTherapyConfirm: true }), id);
const call = (page, fn) => page.evaluate(fn);

export const SCREENS = [
    {
        id: 'karsilama', group: 'first', title: 'Karşılama',
        note: 'Uygulama ilk kez açılınca',
        run: (page) => page.waitForSelector('#intro-screen', { state: 'visible' }),
    },
    {
        id: 'giris', group: 'first', title: 'Giriş',
        note: 'Karşılamada "Hesabım var, giriş yap"',
        run: async (page) => {
            await page.click('.intro-login-link');
            await page.waitForSelector('#auth-screen', { state: 'visible' });
        },
    },
    {
        id: 'kayit', group: 'first', title: 'Kayıt',
        note: 'Giriş ekranında Kayıt sekmesi',
        run: (page) => call(page, () => switchAuthTab('register')),
    },
    {
        id: 'sifre-sifirlama', group: 'first', title: 'Şifre sıfırlama',
        note: 'Giriş ekranında "Şifremi unuttum"',
        run: (page) => call(page, () => { switchAuthTab('login'); showResetForm(); }),
    },
    {
        id: 'misafir-ad', group: 'first', title: 'Misafir: ad',
        note: 'Hesapsız denemede tek soru',
        run: async (page) => {
            await page.evaluate(() => { localStorage.clear(); localStorage.setItem('lms_lang', 'tr'); });
            await page.reload();
            await page.waitForSelector('#intro-screen', { state: 'visible' });
            await page.click('#introNextBtn');
            await page.waitForSelector('#login-screen', { state: 'visible' });
        },
    },
    {
        id: 'konusma', group: 'child', title: 'Konuşma pratiği',
        note: 'İlk seans kendiliğinden açılır',
        run: async (page) => {
            await page.fill('#loginNameInput', 'Deniz');
            await page.click('#loginSaveBtn');
            await page.waitForSelector('#game-container', { state: 'visible', timeout: 10000 });
            await page.waitForTimeout(1500);
        },
    },
    {
        id: 'konusma-kartlar', group: 'dialog', title: 'Kartla yanıtla',
        note: 'Konuşmada "Kartla Yanıtla"',
        run: (page) => call(page, () => openTherapyAacPicker()),
    },
    {
        id: 'harita-ipucu', group: 'dialog', title: 'Harita ipucu',
        note: 'Haritanın ilk açılışında bir kez',
        run: async (page) => {
            await call(page, () => localStorage.removeItem('lms_onboarding_done'));
            await show(page, 'speechmap-screen');
            await page.waitForSelector('#onboardingModal', { state: 'visible', timeout: 10000 });
        },
    },
    {
        id: 'harita', group: 'child', title: 'Konu haritası',
        note: 'Konuşma sekmesi',
        run: async (page) => {
            await show(page, 'speechmap-screen');
            await call(page, () => { if (document.getElementById('onboardingModal').style.display !== 'none') finishOnboarding(); });
        },
    },
    {
        id: 'harita-duzey', group: 'dialog', title: 'Düzey seçimi',
        note: 'Haritada düzey düğmesi',
        run: async (page) => { await show(page, 'speechmap-screen'); await call(page, () => openMapLevelModal()); },
    },
    {
        id: 'menu', group: 'child', title: 'Ana ekran',
        note: 'Alt menüde Ana Ekran',
        run: (page) => show(page, 'menu-screen'),
    },
    {
        id: 'yildizlar', group: 'dialog', title: 'Yıldızlarım',
        note: 'Ana ekranda yıldız rozeti',
        run: async (page) => { await show(page, 'menu-screen'); await call(page, () => openStarInfo()); },
    },
    {
        id: 'aac', group: 'child', title: 'AAC panosu',
        note: 'Alt menüde AAC',
        run: (page) => call(page, () => goToAac()),
    },
    {
        id: 'nesneler', group: 'child', title: 'Nesne tanıma',
        note: 'Alt menüde Nesneler',
        // 3D çizim her çekimde birkaç piksel oynar
        tolerance: 0.01,
        run: async (page) => { await call(page, () => goToObjectRecognition()); await page.waitForTimeout(1500); },
    },
    {
        id: 'magaza', group: 'child', title: 'Mağaza',
        note: 'Ana ekranda mağaza',
        run: (page) => call(page, () => goToStore()),
    },
    {
        id: 'gorevler', group: 'child', title: 'Görevler',
        note: 'Alt menüde Görevler',
        run: (page) => call(page, () => goToSchedule()),
    },
    {
        id: 'veli-kapisi', group: 'dialog', title: 'Veli kapısı',
        note: 'Yetişkin bölümüne girerken toplama sorusu',
        run: async (page) => { await show(page, 'menu-screen'); await call(page, () => { _gateUnlockedUntil = 0; goToAnalysis(); }); },
    },
    {
        id: 'analiz', group: 'adult', title: 'Analiz',
        note: 'Alt menüde Analiz, veli kapısından sonra',
        run: async (page) => {
            await call(page, () => { _gateUnlockedUntil = Date.now() + 3600000; });
            await call(page, () => goToAnalysis('analysis'));
            await page.waitForTimeout(800);
        },
    },
    {
        id: 'rapor', group: 'adult', title: 'Veli özeti',
        note: 'Analiz ekranında rapor sekmesi',
        run: async (page) => { await call(page, () => goToAnalysis('report')); await page.waitForTimeout(800); },
    },
    {
        id: 'ogrenci-profili', group: 'adult', title: 'Öğrenci profili',
        note: 'Ana ekranda öğrenci adı',
        run: (page) => call(page, () => openStudentSetup()),
    },
    {
        id: 'ayarlar', group: 'adult', title: 'Ayarlar',
        note: 'Ana ekranda dişli simgesi',
        run: async (page) => { await show(page, 'menu-screen'); await call(page, () => toggleA11yPanel()); },
    },
    {
        id: 'yardim', group: 'adult', title: 'Yardım',
        note: 'Ana ekranda soru işareti',
        run: async (page) => { await show(page, 'menu-screen'); await call(page, () => toggleHelpPanel()); },
    },
    {
        id: 'aydinlatma', group: 'dialog', title: 'Aydınlatma metni',
        note: 'KVKK bağlantıları',
        run: async (page) => { await show(page, 'menu-screen'); await call(page, () => openKvkkModal()); },
    },
    {
        id: 'seanstan-cik', group: 'dialog', title: 'Seanstan çıkış onayı',
        note: 'Seans sürerken menüye dönmek',
        run: async (page) => {
            await show(page, 'menu-screen');
            await call(page, () => { showCustomConfirm('Konuşma pratiği seansını yarıda bırakmak istediğine emin misin? İlerlemen kaybolacak.'); });
        },
    },
    {
        id: 'ilk-pratik', group: 'dialog', title: 'İlk pratik',
        note: 'Misafirin ilk seansından önce nasıl çalıştığı',
        run: async (page) => { await show(page, 'menu-screen'); await call(page, () => { document.getElementById('firstPracticeModal').style.display = 'flex'; }); },
    },
    {
        id: 'deneme-bitti', group: 'dialog', title: 'Deneme bitti',
        note: 'Misafir hakkı bitince kayıt daveti',
        run: async (page) => { await show(page, 'menu-screen'); await call(page, () => showGuestLimitModal('therapy')); },
    },
];

// Her ekrandan önce açık pencereleri kapatır, sayfayı en üste alır
export async function resetOverlays(page) {
    await page.evaluate(() => {
        const ids = ['onboardingModal', 'emailVerifyModal', 'setEmailModal', 'parentGateModal', 'guestLimitModal', 'firstPracticeModal',
            'mapLevelModal', 'star-info-modal', 'kvkk-modal', 'a11y-panel', 'help-panel', 'starRewardModal',
            'therapy-aac-modal', 'confirmModal'];
        ids.forEach((id) => { const el = document.getElementById(id); if (el) el.style.display = 'none'; });
        document.querySelectorAll('.app-toast').forEach((el) => el.remove());
        window.scrollTo(0, 0);
    });
}
