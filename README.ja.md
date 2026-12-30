# Mobile E2E Comparison

[English](README.md)

Android・iOSアプリ向けE2Eテストフレームワークを、公平かつ再現可能な方法で比較するプロジェクトです。

機能の豊富さだけでなく、実行速度、安定性、保守性、開発体験、CI/CDおよびクラウド実機サービスとの連携を評価し、用途に合ったツールの選定に役立つ情報を提供することを目指します。

## 比較対象

| フレームワーク | 公式ドキュメント | GitHub | 優先度 | 評価状況 |
| --- | --- | --- | --- | --- |
| [Appium](https://appium.io/) | [ガイド](https://appium.io/docs/en/latest/) | [appium/appium](https://github.com/appium/appium) | 初期 | [P0 仕様調査済み](docs/feature-comparison.md)
- [テストコードの記述量・可読性・保守性（DX-01・DX-02、英語）](docs/authoring.md) |
| [Maestro](https://maestro.dev/) | [ガイド](https://docs.maestro.dev/) | [mobile-dev-inc/maestro](https://github.com/mobile-dev-inc/maestro) | 初期 | [P0 仕様調査済み](docs/feature-comparison.md)
- [テストコードの記述量・可読性・保守性（DX-01・DX-02、英語）](docs/authoring.md) |
| [Mobilewright](https://mobilewright.dev/) | [ガイド](https://mobilewright.dev/docs/) | [mobile-next/mobilewright](https://github.com/mobile-next/mobilewright) | 初期 | [P0 仕様調査済み](docs/feature-comparison.md)
- [テストコードの記述量・可読性・保守性（DX-01・DX-02、英語）](docs/authoring.md) |
| [e2e](https://e2e.com/) | [ガイド](https://e2e.com/docs) | [e2e-inc/e2e](https://github.com/e2e-inc/e2e) | 初期 | [P0 仕様調査済み](docs/feature-comparison.md)
- [テストコードの記述量・可読性・保守性（DX-01・DX-02、英語）](docs/authoring.md) |
| [Airtest](https://airtest.netease.com/) | [ガイド](https://airtest.readthedocs.io/en/latest/) | [AirtestProject/Airtest](https://github.com/AirtestProject/Airtest) | 後続 | 未着手 |
| [Midscene.js](https://www.midscenejs.com/) | [Android](https://www.midscenejs.com/platforms/android) / [iOS](https://www.midscenejs.com/platforms/ios) | [web-infra-dev/midscene](https://github.com/web-infra-dev/midscene) | 後続 | 未着手 |

初期4ツールは公式資料をもとに比較しました。仮想端末での動作確認は[S01](docs/s01-smoke.md)、[S02〜S05](docs/scenario-smoke.md)、[S06〜S08・S16](docs/controls-smoke.md)、[S10の画面サイズ別検証](docs/display-smoke.md)にまとめています。[S04の予備測定](docs/s04-pilot.md)では、コマンドの実行時間とリトライなしの成否を集計しました。[S04の本測定](docs/s04-benchmark.md)では、ツール・OSごとに専用端末を用意し、初回、ウォームアップ5回、本測定30回を分けて集計しています。

[S01・S05の本測定](docs/paired-benchmark.md)では、正常ログインと一覧選択を計480回実行し、OS・操作別に比較しました。

## ドキュメント

- [比較項目](docs/comparison-criteria.md)
- [機能比較表（P0・公式資料に基づく比較、英語）](docs/feature-comparison.md)
- [テストコードの記述量・可読性・保守性（DX-01・DX-02、英語）](docs/authoring.md)
- [検証方法・評価基準](docs/methodology.md)
- [検証用アプリ・テストシナリオ](docs/benchmark-app.md)
- [ネイティブ検証アプリの設計とP0の合格条件（英語）](docs/baseline-v1.md)
- [検証用アプリのビルドと起動](apps/README.md)
- [ネイティブテストの実行手順](tests/README.md)
- [コントリビューションガイド](CONTRIBUTING.md)

## ロードマップ

- [x] 比較範囲と検証方法の初期定義
- [ ] 公式情報・対応機能の確認
- [x] Android・iOS向け検証用アプリの実装
- [ ] 各ツールでの共通シナリオ実装
- [ ] 機能・性能の測定
- [ ] 根拠・制約を含めた結果公開
- [ ] 比較ツールの追加・定期再検証

## ライセンス

[MIT](LICENSE)
