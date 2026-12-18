package com.followuplead;

import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.telecom.Call;
import android.telecom.CallScreeningService;
import android.util.Log;

public class ScreeningService extends CallScreeningService {
    private static final String TAG = "FollowupLeads";

    @Override
    public void onScreenCall(Call.Details callDetails) {
        // 1. Always respond to the system immediately so calls aren't blocked
        respondToCall(callDetails, new CallResponse.Builder().build());

        // 2. Capture the incoming phone number matrix
        if (callDetails.getCallDirection() == Call.Details.DIRECTION_INCOMING) {
            String phoneNumber = "";
            if (callDetails.getHandle() != null) {
                phoneNumber = callDetails.getHandle().getSchemeSpecificPart();
            }

            if (phoneNumber != null && !phoneNumber.isEmpty()) {
                Log.d(TAG, "Screening captured: " + phoneNumber + ". Handing off to foreground monitor engine...");
                
                // Fire up PopupService immediately to watch the lifecycle states safely
                Intent serviceIntent = new Intent(this, PopupService.class);
                serviceIntent.putExtra("phoneNumber", phoneNumber);
                serviceIntent.putExtra("action_type", "PREPARE_MON_STATE"); // Tell it to start monitoring
                serviceIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startForegroundService(serviceIntent);
                } else {
                    startService(serviceIntent);
                }
            }
        }
    }
}