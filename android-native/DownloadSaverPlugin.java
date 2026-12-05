package com.myanmar.babycare;

import android.content.ContentResolver;
import android.content.Context;
import android.content.ContentValues;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PermissionState;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Saves text files (JSON/CSV/HTML) into Download/BabyCare and Base64 images (PNG/JPG) into Pictures/BabyCare (Gallery).
 * Android 10+ uses MediaStore (no storage permission needed); older versions write directly and trigger MediaScanner.
 */
@CapacitorPlugin(
        name = "DownloadSaver",
        permissions = {
                @Permission(alias = "storage", strings = { android.Manifest.permission.WRITE_EXTERNAL_STORAGE })
        }
)
public class DownloadSaverPlugin extends Plugin {

    private void writeBytesAndResolve(PluginCall call, String name, String mime, byte[] bytes, boolean isImage) {
        try {
            String folderName = isImage ? "Pictures/BabyCare" : "Download/BabyCare";
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentResolver resolver = getContext().getContentResolver();
                ContentValues values = new ContentValues();
                values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                String relDir = isImage ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOWNLOADS;
                values.put(MediaStore.MediaColumns.RELATIVE_PATH, relDir + "/BabyCare");
                values.put(MediaStore.MediaColumns.IS_PENDING, 1);

                Uri collection = isImage
                        ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI
                        : MediaStore.Downloads.EXTERNAL_CONTENT_URI;
                Uri uri = resolver.insert(collection, values);
                if (uri == null) {
                    call.reject("Could not create file in " + folderName);
                    return;
                }
                OutputStream os = resolver.openOutputStream(uri);
                if (os == null) {
                    call.reject("Could not open file for writing");
                    return;
                }
                try {
                    os.write(bytes);
                    os.flush();
                } finally {
                    os.close();
                }
                values.clear();
                values.put(MediaStore.MediaColumns.IS_PENDING, 0);
                resolver.update(uri, values, null, null);
            } else {
                String baseDir = isImage ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOWNLOADS;
                File dir = new File(Environment.getExternalStoragePublicDirectory(baseDir), "BabyCare");
                if (!dir.exists() && !dir.mkdirs()) {
                    call.reject("Could not create " + folderName + " folder");
                    return;
                }
                File outFile = new File(dir, name);
                FileOutputStream os = new FileOutputStream(outFile);
                try {
                    os.write(bytes);
                    os.flush();
                } finally {
                    os.close();
                }
                MediaScannerConnection.scanFile(
                        getContext(),
                        new String[]{outFile.getAbsolutePath()},
                        new String[]{mime},
                        null
                );
            }
            JSObject ret = new JSObject();
            ret.put("path", folderName + "/" + name);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Save failed: " + e.getMessage());
        }
    }

    /** Android 9 (API 28) and below need WRITE_EXTERNAL_STORAGE granted at runtime. */
    private boolean needsStoragePermission() {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.Q
                && getPermissionState("storage") != PermissionState.GRANTED;
    }

    @PermissionCallback
    private void storagePermissionCallback(PluginCall call) {
        if (getPermissionState("storage") == PermissionState.GRANTED) {
            doSave(call);
        } else {
            call.reject("Storage permission denied");
        }
    }

    @PluginMethod
    public void save(PluginCall call) {
        if (needsStoragePermission()) {
            requestPermissionForAlias("storage", call, "storagePermissionCallback");
            return;
        }
        doSave(call);
    }

    private void doSave(PluginCall call) {
        String name = call.getString("name");
        if (name == null) name = call.getString("fileName");
        String data = call.getString("data");
        String base64Data = call.getString("base64Data");
        String mime = call.getString("mime");
        if (mime == null) mime = call.getString("mimeType", "application/json");
        boolean isBase64 = Boolean.TRUE.equals(call.getBoolean("isBase64", false)) || base64Data != null;

        if (name == null || (data == null && base64Data == null)) {
            call.reject("name and data/base64Data are required");
            return;
        }
        name = name.replaceAll("[^A-Za-z0-9._-]", "_");
        if (name.startsWith("_")) name = "babycare" + name;

        try {
            byte[] bytes = isBase64
                    ? Base64.decode(base64Data != null ? base64Data : data, Base64.DEFAULT)
                    : data.getBytes(StandardCharsets.UTF_8);
            boolean isImage = mime.startsWith("image/") || "Pictures".equalsIgnoreCase(call.getString("directory"));
            writeBytesAndResolve(call, name, mime, bytes, isImage);
        } catch (Exception e) {
            call.reject("Decode failed: " + e.getMessage());
        }
    }

    /** Stores the one-line status shown on the home-screen widget and refreshes the widget. */
    @PluginMethod
    public void setWidgetStatus(PluginCall call) {
        String text = call.getString("text", "");
        Context ctx = getContext();
        ctx.getSharedPreferences("yinthway_widget", Context.MODE_PRIVATE).edit().putString("status", text).apply();
        YinthwayQuickWidget.updateAll(ctx);
        call.resolve();
    }

    @PluginMethod
    public void saveFile(PluginCall call) {
        save(call);
    }
}
