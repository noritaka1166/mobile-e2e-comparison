# Mobile E2E Comparison

[English](README.md)

Android・iOSアプリ向けE2Eテストフレームワークを、公平かつ再現可能な方法で比較するプロジェクトです。

機能の豊富さだけでなく、実行速度、安定性、保守性、開発体験、CI/CDおよびクラウド実機サービスとの連携を評価し、用途に合ったツールの選定に役立つ情報を提供することを目指します。

## ツールの選び方

[6ツールのP0実測比較](docs/p0-results.ja.md)では、Android・iOSの全10シナリオについて、初回と再実行の結果、外部処理の範囲を確認できます。

[S11 WebViewの検証](docs/hybrid.md)では、アプリ内のHTMLフォームを操作し、ネイティブ画面で送信結果を確認します。

[S12 権限ダイアログの検証](docs/permissions.md)では、位置情報の許可・拒否と、権限付与後の再起動を比較します。

[S18 レイアウト変更の検証](docs/layout-change.md)では、ログイン画面の余白を広げたときに必要なテスト修正を比較しています。

[総合比較表と用途別の選定ガイド](docs/selection-guide.ja.md)では、初期4ツールの実行時間、記述量、失敗時の調査方法、CI・AI連携の検証状況を比較しています。

| 操作 | Androidで中央値が最短 | iOSで中央値が最短 |
| --- | --- | --- |
| 正常ログイン・模擬通信 | Mobilewright | Appium |
| 一覧からの選択 | e2e | Mobilewright |

専用仮想端末での本測定は各条件30回、計720件が成功しました。画面サイズや端末の共用条件を変えた検証では失敗もありました。

## 比較対象

| フレームワーク | 公式ドキュメント | GitHub | 優先度 | 評価状況 |
| --- | --- | --- | --- | --- |
| [Appium](https://appium.io/) | [ガイド](https://appium.io/docs/en/latest/) | [appium/appium](https://github.com/appium/appium) | 初期 | [P0 仕様調査済み](docs/feature-comparison.md) |
| [Maestro](https://maestro.dev/) | [ガイド](https://docs.maestro.dev/) | [mobile-dev-inc/maestro](https://github.com/mobile-dev-inc/maestro) | 初期 | [P0 仕様調査済み](docs/feature-comparison.md) |
| [Mobilewright](https://mobilewright.dev/) | [ガイド](https://mobilewright.dev/docs/) | [mobile-next/mobilewright](https://github.com/mobile-next/mobilewright) | 初期 | [P0 仕様調査済み](docs/feature-comparison.md) |
| [e2e](https://e2e.com/) | [ガイド](https://e2e.com/docs) | [e2e-inc/e2e](https://github.com/e2e-inc/e2e) | 初期 | [P0 仕様調査済み](docs/feature-comparison.md) |
| [Airtest](https://airtest.netease.com/) | [ガイド](https://airtest.readthedocs.io/en/latest/) | [AirtestProject/Airtest](https://github.com/AirtestProject/Airtest) | 後続 | [S01・S16](docs/airtest-smoke.md) ／ [S02〜S05](docs/airtest-scenarios.md) · [S06–S08, S10](docs/airtest-controls.md) |
| [Midscene.js](https://www.midscenejs.com/) | [Android](https://www.midscenejs.com/platforms/android) / [iOS](https://www.midscenejs.com/platforms/ios) | [web-infra-dev/midscene](https://github.com/web-infra-dev/midscene) | 後続 | [P0仕様調査](docs/visual-tools.md) · [S01 端末操作](docs/midscene-smoke.md) · [S02–S05](docs/midscene-scenarios.md) · [S06–S08](docs/midscene-controls.md) · [S10](docs/midscene-display.md) |

初期4ツールは公式資料をもとに比較しました。仮想端末での動作確認は[S01](docs/s01-smoke.md)、[S02〜S05](docs/scenario-smoke.md)、[S06〜S08・S16](docs/controls-smoke.md)、[S10の画面サイズ別検証](docs/display-smoke.md)にまとめています。[S04の予備測定](docs/s04-pilot.md)では、コマンドの実行時間とリトライなしの成否を集計しました。[S04の本測定](docs/s04-benchmark.md)では、ツール・OSごとに専用端末を用意し、初回、ウォームアップ5回、本測定30回を分けて集計しています。

[S01・S05の本測定](docs/paired-benchmark.md)では、正常ログインと一覧選択を計480回実行し、OS・操作別に比較しました。

## ドキュメント

- [比較項目](docs/comparison-criteria.md)
- [機能比較表（P0・公式資料に基づく比較、英語）](docs/feature-comparison.md)
- [テストコードの記述量・可読性・保守性（DX-01・DX-02、英語）](docs/authoring.md)
- [CI/CD・並列実行・クラウド実機の比較（英語）](docs/ci-cloud.md)
- [AIによるテスト生成・MCP連携・キャッシュ再生・自己修復（英語）](docs/ai-comparison.md)
- [Airtest・Midscene.jsの仕様比較（英語）](docs/visual-tools.md)
- [検証方法・評価基準](docs/methodology.md)
- [検証用アプリ・テストシナリオ](docs/benchmark-app.md)
- [ネイティブ検証アプリの設計とP0の合格条件（英語）](docs/baseline-v1.md)
- [検証用アプリのビルドと起動](apps/README.md)
- [ネイティブテストの実行手順](tests/README.md)
- [コントリビューションガイド](CONTRIBUTING.md)

## ロードマップ

- [x] 比較範囲と検証方法の初期定義
- [x] 初期4ツールのP0仕様調査
- [x] Android・iOS向け検証用アプリの実装
- [x] 初期4ツールのP0共通シナリオ実装
- [x] 仮想端末でのP0動作確認とS01・S04・S05の性能測定
- [ ] 実機・並列実行・AI実行の検証
- [ ] 根拠・制約を含めた結果公開
- [x] Airtest・Midscene.jsのP0仕様調査
- [x] AirtestのP0全10シナリオを仮想端末で検証（失敗を含む）
- [ ] Midscene.jsのAI操作・判定を端末操作と分けて検証
- [ ] 比較ツールの追加・定期再検証

## ライセンス

[MIT](LICENSE)
