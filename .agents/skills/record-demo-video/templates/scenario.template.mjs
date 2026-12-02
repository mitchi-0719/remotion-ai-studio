// 操作デモ動画撮影シナリオの最小テンプレート
// 実行: pnpm record:demo <path/to/scenario.mjs> --frames

export default {
  slug: "my-video",
  // 対象アプリ側に playwright がある場合はそのディレクトリを指定（自動探索）
  playwrightPaths: ["/path/to/target-app"],
  // 対象アプリの背景色に合わせると16:9パディングが自然になる
  padColor: "#ffffff",
  cursorColor: "#256bc7",

  // 録画しないセットアップ（ログイン・サンプルデータ準備・storageState取得）
  async setup(browser) {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 810 },
    });
    const page = await ctx.newPage();

    await page.goto("http://localhost:5173/", {
      waitUntil: "domcontentloaded",
    });
    // ログインや事前準備を実施し、対象URLと storageState を渡す
    const targetUrl = page.url();
    const storageState = await ctx.storageState();
    await ctx.close();

    return { storageState, targetUrl };
  },

  // 各要素が public/<slug>/<name>.mp4 として書き出される
  clips: [
    {
      name: "demo-1-feature",
      // 動画末尾を伸ばしたい秒数（任意）
      holdEndSec: 1.0,
      async run({ page, shared, markStart, markEnd, helpers }) {
        // AI / ソルバーなど重い外部 API のみ page.route() でモック可能
        await page.route("**/api/ai/chat", async (route) => {
          await page.waitForTimeout(650);
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ reply: "サンプル応答" }),
          });
        });

        await page.goto(shared.targetUrl, { waitUntil: "domcontentloaded" });
        const input = page.locator("textarea").first();
        await input.waitFor({ state: "visible" });
        await page.waitForTimeout(400);

        // 冒頭の読み込み待ちをカットするため、ここから録画区間を開始
        markStart();

        await helpers.typeNaturally(page, input, "デモ操作の入力例");
        await helpers.moveAndClick(
          page,
          page.getByRole("button", { name: "送信" }),
        );

        // 結果を見せるホールド余白
        await page.waitForTimeout(1600);
        markEnd();
      },
    },
  ],
};
