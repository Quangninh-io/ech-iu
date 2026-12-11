#!/usr/bin/env bash
# Build bản iOS từ đầu tới cuối.
#   ./scripts/build-ios.sh              build Debug, cài và mở trên iPhone đang nối (cáp hoặc Wi-Fi)
#   ./scripts/build-ios.sh --archive    tạo ios/build/App.xcarchive để đưa lên App Store
#   TEAM_ID=XXXXXXXXXX ./scripts/build-ios.sh    dùng Team khác với Team lưu trong project
#   DEVICE_ID=... ./scripts/build-ios.sh         chọn máy khi có nhiều iPhone (xem: xcrun devicectl list devices)
set -euo pipefail
cd "$(dirname "$0")/.."

APP_ID="com.mkeyio.echiu"
PROJECT="ios/App/App.xcodeproj"
OUT="$PWD/ios/build"

ARCHIVE=0
for a in "$@"; do
  case "$a" in
    --archive) ARCHIVE=1 ;;
    -h|--help) sed -n '2,7p' "$0"; exit 0 ;;
    *) echo "Không hiểu tham số: $a (chỉ có --archive)" >&2; exit 2 ;;
  esac
done

if ! xcodebuild -version >/dev/null 2>&1; then
  echo "Chưa có Xcode (hoặc mới có Command Line Tools). Cài Xcode từ Mac App Store rồi chạy:" >&2
  echo "  sudo xcode-select -s /Applications/Xcode.app" >&2
  exit 1
fi

# -allowProvisioningUpdates: để Xcode tự tạo chứng chỉ / profile bằng Apple ID đã đăng nhập
SIGN=(-allowProvisioningUpdates)
if [[ -n "${TEAM_ID:-}" ]]; then SIGN+=("DEVELOPMENT_TEAM=$TEAM_ID"); fi

# tìm iPhone trước khi build, khỏi chờ build xong mới biết chưa cắm máy
if [[ $ARCHIVE == 0 && -z "${DEVICE_ID:-}" ]]; then
  DEVICE_ID="$(xcrun devicectl list devices 2>/dev/null | grep -i 'iphone' | grep -Ei ' (available|connected)' | grep -Eo '[0-9A-F]{8}(-[0-9A-F]{4}){3}-[0-9A-F]{12}' | head -1 || true)"
  if [[ -z "$DEVICE_ID" ]]; then
    echo "Không thấy iPhone nào sẵn sàng. Cắm máy, mở khoá, bấm Tin cậy máy tính này và bật Chế độ nhà phát triển." >&2
    exit 1
  fi
fi

echo "▶ Build web và đồng bộ Capacitor"
npm run build
npx cap sync ios

if [[ $ARCHIVE == 1 ]]; then
  echo "▶ Tạo App.xcarchive"
  xcodebuild -project "$PROJECT" -scheme App -configuration Release \
    -destination 'generic/platform=iOS' -archivePath "$OUT/App.xcarchive" "${SIGN[@]}" archive -quiet
  echo "✅ $OUT/App.xcarchive"
  echo "   Mở bằng Xcode (Organizer) rồi chọn Distribute App: open \"$OUT/App.xcarchive\""
  exit 0
fi

echo "▶ Build Debug cho iPhone $DEVICE_ID"
xcodebuild -project "$PROJECT" -scheme App -configuration Debug \
  -destination 'generic/platform=iOS' -derivedDataPath "$OUT/dd" "${SIGN[@]}" build -quiet

echo "▶ Cài và mở game"
xcrun devicectl device install app --device "$DEVICE_ID" "$OUT/dd/Build/Products/Debug-iphoneos/App.app"
xcrun devicectl device process launch --device "$DEVICE_ID" "$APP_ID"
echo "✅ Đã mở $APP_ID trên iPhone"
