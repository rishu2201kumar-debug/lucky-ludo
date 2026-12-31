package org.luckyludo.offline;
import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import java.io.*;
import java.util.Locale;

public class Main extends Activity {
    private WebView web;
    private static final String ROOT="https://game.invalid/";
    private void immersive(){
        getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    @Override public void onWindowFocusChanged(boolean b){super.onWindowFocusChanged(b);if(b)immersive();}
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        immersive();
        web=new WebView(this);
        web.setBackgroundColor(Color.rgb(7,32,77));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setBlockNetworkLoads(true);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req){
                String uri=req.getUrl().toString();
                if(uri.startsWith(ROOT)&&!uri.contains("..")){
                    String file=uri.substring(ROOT.length());
                    String ext=file.substring(file.lastIndexOf('.')+1).toLowerCase(Locale.ROOT);
                    String type=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                    if(ext.equals("js"))type="application/javascript";
                    if(ext.equals("css"))type="text/css";
                    if(ext.equals("svg"))type="image/svg+xml";
                    if(ext.equals("ttf"))type="font/ttf";
                    if(ext.equals("html"))type="text/html";
                    try{return new WebResourceResponse(type,type!=null&&type.startsWith("text/")?"utf-8":null,getAssets().open(file));}
                    catch(IOException ex){}
                }
                return new WebResourceResponse("text/plain","utf-8",new ByteArrayInputStream(new byte[0]));
            }
        });
        setContentView(web);web.loadUrl(ROOT+"index.html");
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.handleBack && window.handleBack()",new ValueCallback<String>(){public void onReceiveValue(String result){if(!"true".equals(result))moveTaskToBack(true);}});
    }
    @Override protected void onPause(){web.onPause();web.pauseTimers();super.onPause();}
    @Override protected void onResume(){super.onResume();web.resumeTimers();web.onResume();immersive();}
    @Override protected void onDestroy(){web.destroy();super.onDestroy();}
}

