# 今日のタスク

iPhoneのSafariからホーム画面に追加できる、シンプルなPWAタスクアプリです。

## Windowsで確認する

このフォルダで次を実行します。

```powershell
node server.cjs
```

ブラウザで `http://localhost:8080` を開いてください。

## 同じWi-FiのiPhoneで確認する

1. PCとiPhoneを同じWi-Fiに接続します。
2. `node server.cjs` を実行したままにします。
3. PCのIPv4アドレスが `192.168.1.10` なら、iPhoneのSafariで `http://192.168.1.10:8080` を開きます。

Windows Defenderファイアウォールの確認画面が出た場合は、「プライベート ネットワーク」を許可してください。

## ホーム画面アプリとして使う

オフライン対応を含むPWAとして常用するには、このフォルダをHTTPS対応のWebサーバーへ公開します。

1. iPhoneのSafariでHTTPSの公開URLを開きます。
2. 共有ボタンを押します。
3. 「ホーム画面に追加」を選びます。

タスクはブラウザの端末内ストレージに保存されます。
