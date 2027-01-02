package com.haryanto.aztecgemcrush;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;

/** Membungkus game (assets/) dalam WebView layar penuh. Tidak memakai internet. */
public class MainActivity extends Activity {
  private WebView web;

  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    FrameLayout root = new FrameLayout(this);
    root.setBackgroundColor(Color.parseColor("#0b0620"));
    web = new WebView(this);
    web.setBackgroundColor(Color.parseColor("#0b0620"));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100);
    // Hanya halaman lokal dari assets yang dimuat, jadi jembatan ini aman
    web.addJavascriptInterface(new Object() {
      @JavascriptInterface
      public void exit() {
        runOnUiThread(MainActivity.this::finish);
      }
    }, "Android");
    root.addView(web);
    // Jangan biarkan tombol tertutup poni kamera atau bilah sistem
    root.setOnApplyWindowInsetsListener((v, insets) -> {
      if (Build.VERSION.SDK_INT >= 30) {
        android.graphics.Insets i = insets.getInsets(
            WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
        v.setPadding(i.left, i.top, i.right, i.bottom);
      } else {
        v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
            insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
      }
      return insets;
    });
    setContentView(root);
    web.loadUrl("file:///android_asset/index.html");
  }

  @Override
  public void onWindowFocusChanged(boolean focus) {
    super.onWindowFocusChanged(focus);
    if (focus) {
      getWindow().getDecorView().setSystemUiVisibility(
          View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
              | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
              | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
  }

  @Override
  @SuppressWarnings("deprecation")
  public void onBackPressed() {
    web.evaluateJavascript("window.onBack ? window.onBack() : 'exit'", result -> {
      if ("\"exit\"".equals(result)) finish();
    });
  }

  @Override
  protected void onPause() {
    super.onPause();
    web.evaluateJavascript("typeof Sfx!=='undefined' && Sfx.pause()", null);
    web.onPause();
  }

  @Override
  protected void onResume() {
    super.onResume();
    web.onResume();
    web.evaluateJavascript("typeof Sfx!=='undefined' && Sfx.resume()", null);
  }

  @Override
  protected void onDestroy() {
    web.destroy();
    super.onDestroy();
  }
}
