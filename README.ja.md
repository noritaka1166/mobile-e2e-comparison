# Mobile E2E Comparison

[English](README.md)

Android・iOSアプリ向けE2Eテストフレームワークを、公平かつ再現可能な方法で比較するプロジェクトです。

機能の豊富さだけでなく、実行速度、安定性、保守性、開発体験、CI/CDおよびクラウド実機サービスとの連携を評価し、用途に合ったツールの選定に役立つ情報を提供することを目指します。

## 比較対象

| フレームワーク | 優先度 | 評価状況 |
| --- | --- | --- |
| [Appium](https://appium.io/) | 初期 | 未着手 |
| [Maestro](https://maestro.dev/) | 初期 | 未着手 |
| [Mobilewright](https://mobilewright.dev/) | 初期 | 未着手 |
| [e2e](https://github.com/e2e-inc/e2e) | 初期 | 未着手 |
| [Airtest](https://github.com/AirtestProject/Airtest) | 後続 | 未着手 |
| [Midscene.js](https://github.com/web-infra-dev/midscene) | 後続 | 未着手 |

対応機能や性能は今後検証します。現時点で実測結果はありません。

## ドキュメント

- [比較項目](docs/comparison-criteria.md)
- [検証方法・評価基準](docs/methodology.md)
- [検証用アプリ・テストシナリオ](docs/benchmark-app.md)
- [コントリビューションガイド](CONTRIBUTING.md)

## ロードマップ

- [x] 比較範囲と検証方法の初期定義
- [ ] 公式情報・対応機能の確認
- [ ] Android・iOS向け検証用アプリの実装
- [ ] 各ツールでの共通シナリオ実装
- [ ] 機能・性能の測定
- [ ] 根拠・制約を含めた結果公開
- [ ] 比較ツールの追加・定期再検証

## ライセンス

[MIT](LICENSE)
