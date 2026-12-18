package com.followuplead;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.PixelFormat;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.telephony.PhoneStateListener;
import android.telephony.TelephonyCallback;
import android.telephony.TelephonyManager;
import android.util.Log;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.TextView;
import androidx.core.app.NotificationCompat;

import java.io.IOException;
import java.util.concurrent.TimeUnit;
import okhttp3.Callback;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;

public class PopupService extends Service {
    private static final String TAG = "FollowupLeads";
    private WindowManager windowManager;
    private View floatingView;
    private TelephonyManager telephonyManager;
    
    // Gating metrics variables
    private String trackedPhoneNumber = "";
    private long callStartTime = 0;
    private boolean isListenerRegistered = false;

    // Tracks if the call was explicitly answered (OFFHOOK)
    private boolean isCallAnswered = false;

    // Runtime state listener anchors
    private Object telephonyCallbackInstance; // Android 12+ 
    private PhoneStateListener legacyListener; // Android 10/11

    private final OkHttpClient client = new OkHttpClient.Builder()
            .connectTimeout(5, TimeUnit.SECONDS)
            .readTimeout(5, TimeUnit.SECONDS)
            .build();

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        ensureForegroundNotification();

        if (intent != null) {
            String action = intent.getStringExtra("action_type");
            String phoneNumber = intent.getStringExtra("phoneNumber");

            if ("PREPARE_MON_STATE".equals(action) && phoneNumber != null) {
                Log.d(TAG, "New incoming call event received for: " + phoneNumber);
                
                cleanUpWatchers();
                removeExistingFloatingView();

                // Reset configurations for this session
                this.trackedPhoneNumber = phoneNumber;
                this.isCallAnswered = false; 
                this.callStartTime = 0;
                
                registerCallLifecycleWatchers();
            }
        }
        return START_STICKY; 
    }

    private void registerCallLifecycleWatchers() {
        if (isListenerRegistered) return;
        
        telephonyManager = (TelephonyManager) getSystemService(Context.TELEPHONY_SERVICE);
        if (telephonyManager == null) return;

        Log.d(TAG, "Registering long-lived state listeners inside stable Foreground Service.");

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Handler handler = new Handler(Looper.getMainLooper());
            TelephonyCallbackImpl callback = new TelephonyCallbackImpl();
            telephonyManager.registerTelephonyCallback(handler::post, callback);
            telephonyCallbackInstance = callback;
        } else {
            legacyListener = new PhoneStateListener() {
                @Override
                public void onCallStateChanged(int state, String incomingNumber) {
                    handleStateTransition(state);
                }
            };
            telephonyManager.listen(legacyListener, PhoneStateListener.LISTEN_CALL_STATE);
        }
        isListenerRegistered = true;
    }

    private class TelephonyCallbackImpl extends TelephonyCallback implements TelephonyCallback.CallStateListener {
        @Override
        public void onCallStateChanged(int state) {
            handleStateTransition(state);
        }
    }

    private void handleStateTransition(int state) {
        switch (state) {
            case TelephonyManager.CALL_STATE_RINGING:
                Log.d(TAG, "Device state updated: Ringing.");
                break;

            case TelephonyManager.CALL_STATE_OFFHOOK:
                if (callStartTime == 0) {
                    callStartTime = System.currentTimeMillis();
                }
                isCallAnswered = true; 
                Log.d(TAG, "Device state updated: Call Connected.");
                break;

            case TelephonyManager.CALL_STATE_IDLE:
                Log.d(TAG, "Device state updated: IDLE. Evaluating rules... [IsAnswered: " + isCallAnswered + "]");
                
                // ✅ CONFIGURATION SPLIT: 
                // Android 10 & 11 (API <= 30) -> Always show popup on IDLE (handles missed calls)
                // Android 12+ (API 31+)       -> Only show popup if the call was explicitly answered
                boolean shouldShowPopup = false;
                if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.R) {
                    shouldShowPopup = true; 
                } else {
                    shouldShowPopup = isCallAnswered;
                }

                if (shouldShowPopup) {
                    long totalDurationSeconds = 0;
                    if (isCallAnswered && callStartTime > 0) {
                        totalDurationSeconds = (System.currentTimeMillis() - callStartTime) / 1000;
                    }

                    Log.d(TAG, "Triggering overlay display sequence.");
                    final String durationStr = String.valueOf(totalDurationSeconds);
                    
                    // Route to Main Looper UI thread safely
                    new Handler(Looper.getMainLooper()).post(() -> showOverlay(trackedPhoneNumber, durationStr));
                } else {
                    Log.d(TAG, "Popup blocked for missed call sequence on Android 12+.");
                }
                
                cleanUpWatchers();
                break;
        }
    }

    private void showOverlay(final String phoneNumber, final String duration) {
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        if (windowManager == null) return;
        
        removeExistingFloatingView(); 

        floatingView = LayoutInflater.from(this).inflate(R.layout.overlay_layout, null);
        int width = (int) (getResources().getDisplayMetrics().widthPixels * 0.95);

        final WindowManager.LayoutParams params = new WindowManager.LayoutParams(
                width, 
                WindowManager.LayoutParams.WRAP_CONTENT,
                Build.VERSION.SDK_INT >= Build.VERSION_CODES.O ?
                        WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY :
                        WindowManager.LayoutParams.TYPE_PHONE,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                PixelFormat.TRANSLUCENT);

        params.gravity = Gravity.TOP | Gravity.CENTER_HORIZONTAL;
        params.y = 80; 
        params.dimAmount = 0.3f; 
        params.flags |= WindowManager.LayoutParams.FLAG_DIM_BEHIND;

        TextView txtNumber = floatingView.findViewById(R.id.txt_phone_number);
        TextView txtDuration = floatingView.findViewById(R.id.txt_duration);
        
        txtNumber.setText(phoneNumber);
        
        // ✅ REQUIREMENTS CHECK: Completely hide duration row on Android 10 (API 29)
        if (Build.VERSION.SDK_INT == Build.VERSION_CODES.Q) {
            Log.d(TAG, "Android 10 detected: Setting duration row to GONE.");
            txtDuration.setVisibility(View.GONE);
        } else {
            txtDuration.setText("Call Duration: " + duration + " seconds");
            txtDuration.setVisibility(View.VISIBLE);
        }

        Button btnCancel = floatingView.findViewById(R.id.btn_cancel);
        btnCancel.setOnClickListener(v -> removeExistingFloatingView());

        Button btnAdd = floatingView.findViewById(R.id.btn_add); 
        btnAdd.setOnClickListener(v -> {
            Intent appIntent = new Intent(Intent.ACTION_VIEW);
            String schemeUrl = "https://followupleads.in/add?phone=" + Uri.encode(phoneNumber) + "&duration=" + Uri.encode(duration);
            appIntent.setData(Uri.parse(schemeUrl));
            appIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            appIntent.setPackage(getPackageName()); 
            try {
                startActivity(appIntent);
            } catch (Exception e) {
                appIntent.setPackage(null);
                startActivity(appIntent);
            }
            removeExistingFloatingView();
        });

        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        if (pm != null) {
            PowerManager.WakeLock wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "CRM:WakeDrawOverlay");
            wakeLock.acquire(2000);
        }

        try {
            windowManager.addView(floatingView, params);
        } catch (Exception e) {
            Log.e(TAG, "Error painting overlay layout view frame: " + e.getMessage());
        }

        checkLeadInDatabase(phoneNumber);
    }

    private void checkLeadInDatabase(final String cleanNumber) {
        SharedPreferences prefs = getSharedPreferences("FollowUpPrefs", Context.MODE_PRIVATE);
        String deviceToken = prefs.getString("device_token", "no_token");
        String url = "https://crm.followupleads.in/api/apidev/checkMobile?phone=" + cleanNumber + "&jwt=" + deviceToken;

        Request request = new Request.Builder().url(url).build();
        client.newCall(request).enqueue(new Callback() {
            @Override
            public void onFailure(okhttp3.Call call, IOException e) {
                Log.w(TAG, "Network database sync failed.");
            }

            @Override
            public void onResponse(okhttp3.Call call, Response response) throws IOException {
                try (Response res = response) {
                    if (res.isSuccessful()) {
                        String result = res.body().string().trim();
                        if (!result.equalsIgnoreCase("NEW")) {
                            new Handler(Looper.getMainLooper()).post(() -> removeExistingFloatingView());
                        }
                    }
                } catch (Exception ignored) {}
            }
        });
    }

    private void removeExistingFloatingView() {
        if (floatingView != null && windowManager != null) {
            try {
                windowManager.removeView(floatingView);
                Log.d(TAG, "Active window view removed.");
            } catch (Exception ignored) {}
            floatingView = null;
        }
    }

    private void ensureForegroundNotification() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel("Followup_Channel", "Call Tracking Service", NotificationManager.IMPORTANCE_LOW);
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) manager.createNotificationChannel(channel);
        }
        Notification notification = new NotificationCompat.Builder(this, "Followup_Channel")
                .setContentTitle("FollowUp CRM Monitor")
                .setContentText("Monitoring call lifecycle states...")
                .setSmallIcon(android.R.drawable.ic_dialog_info)
                .build();
        startForeground(1, notification);
    }

    private void cleanUpWatchers() {
        if (!isListenerRegistered || telephonyManager == null) return;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && telephonyCallbackInstance != null) {
                telephonyManager.unregisterTelephonyCallback((TelephonyCallback) telephonyCallbackInstance);
                telephonyCallbackInstance = null;
            } else if (legacyListener != null) {
                telephonyManager.listen(legacyListener, PhoneStateListener.LISTEN_NONE);
                legacyListener = null;
            }
            isListenerRegistered = false;
            Log.d(TAG, "All Telephony lifecycle watchers successfully detached.");
        } catch (Exception e) {
            Log.e(TAG, "Error removing listeners: " + e.getMessage());
        }
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        cleanUpWatchers();
        removeExistingFloatingView();
    }
}