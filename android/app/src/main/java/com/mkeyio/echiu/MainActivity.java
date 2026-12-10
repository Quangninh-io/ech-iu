package com.mkeyio.echiu;

import android.graphics.Rect;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import java.util.ArrayList;
import java.util.List;
import androidx.activity.EdgeToEdge;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // Giữ màn hình sáng khi đang chơi
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // Vẽ tràn qua vùng camera (tai thỏ) khi xoay ngang; CSS safe-area lo phần nút bấm
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        hideSystemBars();
        excludeEdgeGestures();
    }

    /**
     * Vuốt từ mép trái/phải là cử chỉ "Quay lại" của Android: chạm gần mép (nút ◀ ▶, NHẢY) có thể bị
     * hệ thống giữ lại hoặc huỷ giữa chừng. Loại trừ hai góc dưới (tối đa 200dp mỗi mép theo Android).
     */
    private void excludeEdgeGestures() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return;
        final View v = getWindow().getDecorView();
        v.addOnLayoutChangeListener((view, l, t, r, b, ol, ot, or, ob) -> {
            int w = r - l, h = b - t;
            int s = Math.round(200 * view.getResources().getDisplayMetrics().density);
            List<Rect> rects = new ArrayList<>();
            rects.add(new Rect(0, Math.max(0, h - s), Math.min(w, s), h));
            rects.add(new Rect(Math.max(0, w - s), Math.max(0, h - s), w, h));
            view.setSystemGestureExclusionRects(rects);
        });
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    /** Toàn màn hình: ẩn thanh trạng thái + thanh điều hướng, vuốt từ mép để hiện tạm */
    private void hideSystemBars() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }
}
