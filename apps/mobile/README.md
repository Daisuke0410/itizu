# Mobile App - Flutter Project

Flutter による iOS/Android クロスプラットフォームアプリケーション

## 環境構築

### 必要な環境
- Flutter SDK (3.9.2以上)
- Xcode (iOS開発用)
- Android Studio (Android開発用)
- VS Code または任意のエディタ

## エミュレータの設定

### iOS シミュレータ

#### 利用可能なシミュレータの確認
```bash
flutter emulators
```

#### シミュレータの起動
```bash
# iOS Simulator を起動
flutter emulators --launch apple_ios_simulator

# または Xcode から直接起動
open -a Simulator
```

#### 特定のデバイスで起動
```bash
# デバイスIDを確認
xcrun simctl list devices

# 特定のデバイスを起動
xcrun simctl boot "デバイスID"
```

### Android エミュレータ

```bash
# Android エミュレータを起動
flutter emulators --launch Pixel_3a_API_33_arm64-v8a
```

## Flutter 実行コマンド

### 基本的な実行

```bash
# 利用可能なデバイスを確認
flutter devices

# デフォルトデバイスで実行
flutter run

# 特定のデバイスで実行
flutter run -d "デバイスID"

# iOS シミュレータで実行
flutter run -d ios

# Chrome で Web版を実行
flutter run -d chrome
```

### ホットリロード・ホットリスタート

Flutter 実行中に使用できるコマンド:
- `r` : ホットリロード (コード変更を即座に反映)
- `R` : ホットリスタート (アプリを再起動)
- `h` : ヘルプメニューを表示
- `d` : デタッチ (アプリを実行したままFlutterを終了)
- `c` : コンソールクリア
- `q` : アプリを終了

### ビルドコマンド

```bash
# iOS ビルド
flutter build ios

# Android ビルド
flutter build apk

# Web ビルド
flutter build web
```

## 注意点

### エミュレータ関連

#### iOS シミュレータ
- **初回起動時**: シミュレータのダウンロードと初期設定に時間がかかる
- **アップデート後**: シミュレータのアップデートが必要な場合あり
- **接続エラー**: `Lost connection to device` が発生した場合は再起動が必要
- **ビルドエラー**: WorkflowKit 関連の警告は無視して問題なし

#### Android エミュレータ
- **メモリ不足**: エミュレータに十分なRAMを割り当てる
- **仮想化**: BIOS/UEFIで仮想化を有効にする必要あり
- **Cold Boot**: 初回起動時は Cold Boot オプションを使用

### Flutter 実行時の注意

#### ホットリロードが効かない場合
1. ファイルが正しく保存されているか確認
2. Flutter プロセスが正常に動作しているか確認
3. デバイスとの接続が維持されているか確認
4. 必要に応じてホットリスタート (`R`) を実行

#### パフォーマンス
- **Debug モード**: 開発時は Debug モードで実行されるため動作が遅い
- **Release モード**: 本番環境では `flutter run --release` で実行

#### デバイス接続
- **実機接続**: USB ケーブルで接続し、開発者モードを有効化
- **ワイヤレス接続**: 同一ネットワーク上で接続可能（要設定）

### トラブルシューティング

#### よくある問題と対処法

1. **シミュレータが見つからない**
   ```bash
   flutter doctor
   flutter emulators
   ```

2. **ビルドエラー**
   ```bash
   flutter clean
   flutter pub get
   ```

3. **依存関係の問題**
   ```bash
   flutter pub upgrade
   ```

4. **Xcode 関連のエラー**
   ```bash
   sudo xcode-select --switch /Applications/Xcode.app
   sudo xcodebuild -runFirstLaunch
   ```

## プロジェクト構造

```
mobile/
├── lib/
│   └── main.dart        # アプリのエントリーポイント
├── android/             # Android プラットフォーム固有の設定
├── ios/                 # iOS プラットフォーム固有の設定
├── web/                 # Web プラットフォーム固有の設定
├── test/                # テストファイル
├── pubspec.yaml         # 依存関係の定義
└── README.md           # このファイル
```

## 開発フロー

1. シミュレータ/エミュレータを起動
2. `flutter run` でアプリを実行
3. コードを編集
4. ホットリロード (`r`) で変更を確認
5. 必要に応じてホットリスタート (`R`)

## 参考リンク

- [Flutter 公式ドキュメント](https://docs.flutter.dev/)
- [Flutter サンプル集](https://docs.flutter.dev/cookbook)
- [Dart パッケージ](https://pub.dev/)
