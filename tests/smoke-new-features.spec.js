import { test, expect } from '@playwright/test';

function solveGate(question) {
  const m = question.match(/(\d+)\s*\+\s*(\d+)/);
  return Number(m[1]) + Number(m[2]);
}

test.describe('Veli kapısı, misafir modu ve ilk kullanım akışı', () => {
  test('misafir akışı: buton, kota, limit modalı ve kapılı analiz girişi', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => { localStorage.clear(); localStorage.setItem('lms_lang', 'tr'); });
    await page.reload();

    // İlk kurulumda tek karşılama ekranı açılır; "Hesabım var" giriş formunu bırakır
    await page.waitForSelector('#intro-screen', { state: 'visible' });
    await page.click('.intro-login-link');
    await expect(page.locator('#intro-screen')).toBeHidden();
    await page.waitForSelector('#auth-screen', { state: 'visible' });

    // Giriş ekranındaki misafir butonu da çalışır; misafire yalnızca ad sorulur
    await page.click('.auth-guest-btn');
    await page.waitForSelector('#login-screen', { state: 'visible' });
    await expect(page.locator('#wizNextBtn')).toBeHidden();
    await expect(page.locator('.guest-quick-notice')).toBeVisible();
    await page.fill('#loginNameInput', 'Deneme Çocuk');
    await page.click('#loginSaveBtn');

    // İlk konu hemen açılmaz: önce nasıl çalıştığı anlatılır, "Başla" ile açılır
    await page.waitForSelector('#firstPracticeModal', { state: 'visible', timeout: 8000 });
    await page.click('#firstPracticeStartBtn');
    await page.waitForSelector('#game-container', { state: 'visible', timeout: 8000 });
    await expect(page.locator('#mapLevelModal')).toBeHidden();
    // Hak seans başlarken değil ilk cevapta düşer
    expect(await page.evaluate(() => localStorage.getItem('lms_guest_used'))).toBeNull();
    await page.waitForFunction(() => !!currentObj, null, { timeout: 15000 });
    await page.evaluate(() => processTherapySpeech('merhaba', 'mic'));
    expect(await page.evaluate(() => !!JSON.parse(localStorage.getItem('lms_guest_used')).therapy)).toBe(true);
    // Seanstan çıkış onayını atlayıp haritaya dön; ilk harita açılışında tek ipucu çıkar
    await page.evaluate(() => { window.showOnly('speechmap-screen', { skipTherapyConfirm: true }); });
    await page.waitForSelector('#speechmap-screen', { state: 'visible', timeout: 8000 });
    await page.waitForSelector('#onboardingModal', { state: 'visible' });
    await page.click('#onboardingNextBtn');
    await expect(page.locator('#onboardingModal')).toBeHidden();
    await expect(page.locator('.map-node')).toHaveCount(10);
    // Konuşma hakkı ilk seansta kullanıldı: bitirilmeyen konular misafire kilitli görünür
    await expect(page.locator('.map-node-locked')).toHaveCount(10);

    // Menüye dön — tüm karolar tek menüde görünür olmalı
    await page.evaluate(() => window.goToMenu());
    await page.waitForSelector('#menu-screen', { state: 'visible' });
    await expect(page.locator('.parent-link')).toBeVisible();

    // Misafir şeridi menüde görünmeli
    await expect(page.locator('#guestBanner')).toBeVisible();

    // Rutin hatırlatma kartı menüde, karolarla footer arasında
    await expect(page.locator('#routineCard')).toBeVisible();
    await expect(page.locator('#routineToggleBtn')).toBeDisabled();
    await expect(page.locator('#routineStatus')).toContainText('mobil uygulamada');

    // Kota: nesne tanıma ilk cevapla kullanılır, ikinci deneme limit modalına takılır
    await page.click('.tile-sequence');
    await page.waitForSelector('#object-screen', { state: 'visible' });
    await page.evaluate(() => _objCheckAnswer('bilmiyorum'));
    await page.evaluate(() => window.goToMenu());
    await page.waitForSelector('#menu-screen', { state: 'visible' });
    await page.click('.tile-sequence');
    await page.waitForSelector('#guestLimitModal', { state: 'visible' });
    await expect(page.locator('#object-screen')).toBeHidden();
    await page.click('#guestLimitModal .auth-forgot-link');
    await expect(page.locator('#guestLimitModal')).toBeHidden();

    // Limit modalından kayıt yönlendirmesi auth ekranının Kayıt sekmesine götürmeli
    await page.evaluate(() => window.guestExitToRegister());
    await page.waitForSelector('#auth-screen', { state: 'visible' });
    await expect(page.locator('#registerForm')).toBeVisible();

    // Misafir olarak geri dön: kota localStorage'da kalıcı olmalı,
    // mevcut öğrenciyle doğrudan menüye düşer
    await page.click('.auth-guest-btn');
    await page.waitForSelector('#menu-screen', { state: 'visible' });
    await page.click('.tile-sequence');
    await page.waitForSelector('#guestLimitModal', { state: 'visible' });
    await page.click('#guestLimitModal .auth-forgot-link');

    // Analiz girişi veli kapısıyla korunur: önce yanlış cevap
    await page.click('.parent-link');
    await page.waitForSelector('#parentGateModal', { state: 'visible' });
    const question = await page.locator('#parentGateQuestion').textContent();
    expect(question).toMatch(/\d+\s*\+\s*\d+/);
    await page.fill('#parentGateInput', '1');
    await page.click('#parentGateModal .recovery-close-btn');
    await expect(page.locator('#parentGateError')).toContainText('doğru değil');

    // Doğru cevapla analiz ekranı açılır
    await page.fill('#parentGateInput', String(solveGate(question)));
    await page.click('#parentGateModal .recovery-close-btn');
    await expect(page.locator('#parentGateModal')).toBeHidden();
    await page.waitForSelector('#analysis-screen', { state: 'visible' });

    // Veli Özeti sekmesi: haftalık kart (boş durum)
    await page.click('#repTabParent');
    await expect(page.locator('#weeklySummaryCard')).toBeVisible();
    // İlk seansta bir cevap verildiği için özet o seansı sayar
    await expect(page.locator('#weeklySummaryCard')).toContainText('1 yanıt verdi');

    // Kilit açıkken analize tekrar giriş kapısız olmalı
    await page.evaluate(() => window.goToMenu());
    await page.waitForSelector('#menu-screen', { state: 'visible' });
    await page.click('.parent-link');
    await expect(page.locator('#parentGateModal')).toBeHidden();
    await page.waitForSelector('#analysis-screen', { state: 'visible' });
  });
});
