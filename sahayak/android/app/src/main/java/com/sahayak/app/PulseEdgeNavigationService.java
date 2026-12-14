package com.sahayak.app;
import android.accessibilityservice.AccessibilityService;
import android.view.accessibility.AccessibilityEvent;
import android.accessibilityservice.AccessibilityServiceInfo;

/** Explicit navigation only. No window-content access or event collection. */
public class PulseEdgeNavigationService extends AccessibilityService {
 private static PulseEdgeNavigationService active;
 @Override protected void onServiceConnected(){super.onServiceConnected();active=this;}
 @Override public void onAccessibilityEvent(AccessibilityEvent event){ /* intentionally ignored */ }
 @Override public void onInterrupt(){}
 @Override public void onDestroy(){if(active==this)active=null;super.onDestroy();}
 public static boolean available(){return active!=null;}
 public static boolean navigate(String action){
  if(active==null)return false;
  if("home".equals(action))return active.performGlobalAction(GLOBAL_ACTION_HOME);
  if("back".equals(action))return active.performGlobalAction(GLOBAL_ACTION_BACK);
  return false;
 }
}
