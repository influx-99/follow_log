package com.followuplead;

import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import android.content.SharedPreferences;
import android.app.role.RoleManager; // For the alternate number-reading method
import android.content.Context;
import android.os.Build;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import android.os.PowerManager;


public class OverlayModule extends ReactContextBaseJavaModule {
    private final ReactApplicationContext reactContext;

    OverlayModule(ReactApplicationContext context) {
        super(context);
        this.reactContext = context; // Properly assign context to use later
    }

    @Override
    public String getName() {
        return "OverlayModule";
    }

    // New Method: Request the Call Screening Role (The Alternate for Call Log)
@ReactMethod
public void requestRole() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        RoleManager roleManager = (RoleManager) reactContext.getSystemService(Context.ROLE_SERVICE);
        if (roleManager != null && !roleManager.isRoleHeld(RoleManager.ROLE_CALL_SCREENING)) {
            Intent intent = roleManager.createRequestRoleIntent(RoleManager.ROLE_CALL_SCREENING);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            reactContext.startActivity(intent);
        }
    }
}

    @ReactMethod
    public void saveDeviceToken(String token) {
        SharedPreferences prefs = reactContext.getSharedPreferences("FollowUpPrefs", Context.MODE_PRIVATE);
        prefs.edit().putString("device_token", token).apply();
    }

    @ReactMethod
    public void showPopup(String phoneNumber) {
        Intent intent = new Intent(reactContext, PopupService.class);
        intent.putExtra("phoneNumber", phoneNumber);
        
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            reactContext.startForegroundService(intent);
        } else {
            reactContext.startService(intent);
        }
    }

    @ReactMethod
    public void checkPermission(Promise promise) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            promise.resolve(Settings.canDrawOverlays(reactContext));
        } else {
            promise.resolve(true);
        }
    }

    @ReactMethod
    public void requestPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:" + reactContext.getPackageName()));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            reactContext.startActivity(intent);
        }
    }
    @ReactMethod
    public void openDefaultAppsSettings() {
    Intent intent = new Intent(Settings.ACTION_MANAGE_DEFAULT_APPS_SETTINGS);
    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    if (intent.resolveActivity(reactContext.getPackageManager()) != null) {
        reactContext.startActivity(intent);
    } else {
        // Fallback to general settings if the specific default apps page isn't found
        Intent fallbackIntent = new Intent(Settings.ACTION_SETTINGS);
        fallbackIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        reactContext.startActivity(fallbackIntent);
    }
}
@ReactMethod
public void isRoleHeld(Promise promise) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        RoleManager roleManager = (RoleManager) reactContext.getSystemService(Context.ROLE_SERVICE);
        if (roleManager != null) {
            promise.resolve(roleManager.isRoleHeld(RoleManager.ROLE_CALL_SCREENING));
        } else {
            promise.resolve(false);
        }
    } else {
        // For versions below Android 10, the role doesn't exist in the same way
        promise.resolve(true); 
    }
}
@ReactMethod
public void isIgnoringBatteryOptimizations(Promise promise) {
    String packageName = getReactApplicationContext().getPackageName();
    PowerManager pm = (PowerManager) getReactApplicationContext().getSystemService(Context.POWER_SERVICE);
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
        promise.resolve(pm.isIgnoringBatteryOptimizations(packageName));
    } else {
        promise.resolve(true);
    }
}
@ReactMethod
public void openBatterySettings() {
    Context context = getReactApplicationContext();
    String packageName = context.getPackageName();
    Intent intent = new Intent();
    
    PowerManager pm = (PowerManager) context.getSystemService(Context.POWER_SERVICE);
    
    // Check if we are already ignored (Unrestricted)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
        if (pm.isIgnoringBatteryOptimizations(packageName)) {
            // Already unrestricted, maybe show general battery info
            intent.setAction(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
        } else {
            // Request to be unrestricted
            intent.setAction(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
            intent.setData(Uri.parse("package:" + packageName));
        }
    }
    
    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    context.startActivity(intent);
}
@ReactMethod
public void setAndroid10PopupConfiguredState(boolean status, Promise promise) {
    SharedPreferences prefs = getReactApplicationContext().getSharedPreferences("FollowUpPrefs", Context.MODE_PRIVATE);
    prefs.edit().putBoolean("android_10_popup_configured", status).apply();
    promise.resolve(true);
}

@ReactMethod
public void getAndroid10PopupConfiguredState(Promise promise) {
    SharedPreferences prefs = getReactApplicationContext().getSharedPreferences("FollowUpPrefs", Context.MODE_PRIVATE);
    boolean status = prefs.getBoolean("android_10_popup_configured", false);
    promise.resolve(status);
}
}