# Vector Icons
-keep class com.oblador.vectoricons.** { *; }
-keepclassmembers class com.oblador.vectoricons.** { *; }

# --- Firebase & Google Play Services ---
-keep class com.google.firebase.messaging.** { *; }
-keep public class com.google.firebase.iid.FirebaseInstanceId { *; }
-keep class com.google.android.gms.cloudmessaging.** { *; }
-keep class com.google.android.gms.tasks.** { *; }

# --- Native Activity & Channel Logic ---
# This ensures MainActivity and all its methods (like createNotificationChannel) 
# are not renamed or removed during assembleRelease.
-keep class com.followuplead.MainActivity {
    public void onCreate(android.os.Bundle);
    private void createNotificationChannel();
}

# --- React Native Core ---
-keep class com.facebook.react.** { *; }
-keep public class com.facebook.react.bridge.JavaScriptModule { *; }
-keep public class com.facebook.react.bridge.NativeModule { *; }

# --- Keep Splash Screen (if using RNBootSplash) ---
-keep class com.zoontek.rnbootsplash.** { *; }