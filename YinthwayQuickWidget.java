package com.myanmar.babycare;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;

public class YinthwayQuickWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.yinthway_widget);
            SharedPreferences prefs = context.getSharedPreferences("yinthway_widget", Context.MODE_PRIVATE);
            views.setTextViewText(R.id.txtWidgetStatus, prefs.getString("status", "App ကိုဖွင့်ပြီး ကလေးထည့်ပါ"));
            views.setOnClickPendingIntent(R.id.btnWidgetFeed, makeQuickIntent(context, "feed", 101));
            views.setOnClickPendingIntent(R.id.btnWidgetPee, makeQuickIntent(context, "pee", 102));
            views.setOnClickPendingIntent(R.id.btnWidgetPoop, makeQuickIntent(context, "poop", 103));
            views.setOnClickPendingIntent(R.id.btnWidgetSleep, makeQuickIntent(context, "sleep", 104));
            appWidgetManager.updateAppWidget(appWidgetId, views);
        }
    }

    /** Called from DownloadSaverPlugin.setWidgetStatus to refresh every placed widget. */
    public static void updateAll(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, YinthwayQuickWidget.class));
        if (ids != null && ids.length > 0) {
            new YinthwayQuickWidget().onUpdate(context, mgr, ids);
        }
    }

    private PendingIntent makeQuickIntent(Context context, String action, int reqCode) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setAction(Intent.ACTION_VIEW);
        intent.setData(Uri.parse("https://localhost/?quicklog=" + action + "&t=" + System.currentTimeMillis()));
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(context, reqCode, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
