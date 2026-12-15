package com.sahayak.app;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.webkit.WebView;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.json.JSONArray;
import org.json.JSONObject;
import java.security.KeyStore;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import static org.junit.Assert.*;

/** Runs only on disposable CI emulator installs. Never places calls or sends messages. */
@RunWith(AndroidJUnit4.class)
public class NativeStabilityTest {
 private String evaluate(ActivityScenario<MainActivity> scenario, String js) throws Exception {
  AtomicReference<String> value=new AtomicReference<>();
  CountDownLatch latch=new CountDownLatch(1);
  scenario.onActivity(activity->{
   WebView view=activity.getBridge().getWebView();
   view.evaluateJavascript(js,result->{value.set(result);latch.countDown();});
  });
  assertTrue("WebView evaluation timed out",latch.await(10,TimeUnit.SECONDS));
  return value.get();
 }
 private void awaitWorkspace(ActivityScenario<MainActivity> scenario) throws Exception {
  long deadline=System.currentTimeMillis()+45000;
  do {
   if("true".equals(evaluate(scenario,"!!(document.querySelector('#workspace-main') && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.PulseEdgeTools)")))return;
   Thread.sleep(400);
  }while(System.currentTimeMillis()<deadline);
  fail("React workspace or native plugin did not initialise");
 }
 private JSONObject invoke(ActivityScenario<MainActivity> scenario,String body) throws Exception {
  evaluate(scenario,"window.__nativeQa=null;(async()=>{try{const p=window.Capacitor.Plugins;const value=await(async()=>{"+body+"})();window.__nativeQa=JSON.stringify({ok:true,value});}catch(e){window.__nativeQa=JSON.stringify({ok:false,error:String(e&&e.message||e)});}})();");
  long deadline=System.currentTimeMillis()+20000;
  do{
   String raw=evaluate(scenario,"window.__nativeQa");
   if(raw!=null&&!"null".equals(raw)){
    Object decoded=new JSONArray("["+raw+"]").get(0);
    if(decoded instanceof String)return new JSONObject((String)decoded);
   }
   Thread.sleep(200);
  }while(System.currentTimeMillis()<deadline);
  throw new AssertionError("Native bridge operation timed out");
 }
 private JSONObject value(ActivityScenario<MainActivity> scenario,String body)throws Exception{
  JSONObject result=invoke(scenario,body);assertTrue(result.toString(),result.getBoolean("ok"));return result.getJSONObject("value");
 }

 @Test public void mobileWorkspaceNavigationAndCompactControls() throws Exception {
  try(ActivityScenario<MainActivity> scenario=ActivityScenario.launch(MainActivity.class)){
   awaitWorkspace(scenario);
   String[] routes={"home","voice","face","eye","switch","hybrid","shortcuts","diagnostics","pharma","vault","assistant","caregiver","iqoo","history","help","settings","communication","reading","planner","device","secure-note","reminder","contacts","keyboard","offline"};
   for(String route:routes){
    // DOM dispatch in real Android WebView: no external apps, recording, calling or sending.
    assertEquals("Missing route "+route,"true",evaluate(scenario,"(()=>{const button=document.querySelector('#workspace-navigation [data-route="+route+"]');if(!button)return false;button.click();return true;})()"));
    long deadline=System.currentTimeMillis()+12000;
    String result="false";
    do {
     result=evaluate(scenario,"(()=>{const main=document.querySelector('#workspace-main');const details=document.querySelector('#access-session-details');const bar=document.querySelector('#access-session-bar');if(!main||main.dataset.page!=='"+route+"'||!details||!details.hidden||!bar||bar.getBoundingClientRect().height>150)return false;if(main.textContent.includes('Loading workspace…')||main.textContent.includes('PulseEdge could not open this screen'))return false;return Array.from(main.children).some(el=>el.id!=='access-session-bar'&&!el.matches('footer,.pe-page-intro,.pe-voice-panel.compact')&&el.getBoundingClientRect().height>0);})()");
     if("true".equals(result))break;
     Thread.sleep(200);
    }while(System.currentTimeMillis()<deadline);
    assertEquals("Rendered workspace / compact panel failed: "+route,"true",result);
   }
  }
 }
 @Test public void deviceBridgeAndInvalidActions() throws Exception {
  try(ActivityScenario<MainActivity> scenario=ActivityScenario.launch(MainActivity.class)){
   awaitWorkspace(scenario);
   JSONObject state=value(scenario,"return await p.PulseEdgeTools.deviceState();");
   JSONObject hardware=value(scenario,"return await p.PulseEdgeTools.hardwareCapabilities();");assertTrue(hardware.has("accelerometer"));assertTrue(hardware.has("gyroscope"));assertTrue(hardware.has("proximity"));assertTrue(hardware.has("thermalStatus"));
   assertTrue(state.has("chargingKnown"));assertTrue(state.has("charging"));assertTrue(state.has("powerSaveKnown"));assertTrue(state.has("powerSave"));
   assertFalse(invoke(scenario,"return await p.PulseEdgeTools.openDeviceSettings({section:'unsupported'});").getBoolean("ok"));
   assertFalse(invoke(scenario,"return await p.PulseEdgeTools.shareText({text:'sample',confirmed:false});").getBoolean("ok"));
   assertFalse(invoke(scenario,"return await p.PulseEdgeTools.shareText({text:'   ',confirmed:true});").getBoolean("ok"));
   assertFalse(invoke(scenario,"return await p.PulseEdgeTools.shareText({text:'x'.repeat(4001),confirmed:true});").getBoolean("ok"));
   assertTrue(state.getInt("androidApi")>=24);
   assertTrue(state.getInt("battery")>=-1&&state.getInt("battery")<=100);
   assertTrue(state.getInt("volume")>=0&&state.getInt("volume")<=state.getInt("maxVolume"));
   assertFalse(invoke(scenario,"return await p.PulseEdgeDevice.dial({number:'invalid'});").getBoolean("ok"));
   assertFalse(invoke(scenario,"return await p.PulseEdgeTools.changeVolume({direction:'invalid'});").getBoolean("ok"));
   assertFalse(invoke(scenario,"return await p.PulseEdgeTools.scheduleReminder({at:1});").getBoolean("ok"));
   assertFalse(invoke(scenario,"return await p.PulseEdgeTools.navigate({action:'home'});").getBoolean("ok"));
   assertTrue(invoke(scenario,"await p.PulseEdgeDevice.cancelRecognition();await p.PulseEdgeDevice.stopSpeech();return {};").getBoolean("ok"));
  }
 }
 @Test public void installedPackageHasNoSensitiveSideloadServices() throws Exception {
  android.content.Context context=androidx.test.platform.app.InstrumentationRegistry.getInstrumentation().getTargetContext();
  android.content.pm.PackageInfo info=context.getPackageManager().getPackageInfo(context.getPackageName(),android.content.pm.PackageManager.GET_PERMISSIONS|android.content.pm.PackageManager.GET_SERVICES);
  java.util.Set<String> forbidden=new java.util.HashSet<>(java.util.Arrays.asList("android.permission.READ_SMS","android.permission.RECEIVE_SMS","android.permission.BIND_ACCESSIBILITY_SERVICE","android.permission.BIND_NOTIFICATION_LISTENER_SERVICE"));
  if(info.requestedPermissions!=null)for(String permission:info.requestedPermissions)assertFalse(permission,forbidden.contains(permission));
  if(info.services!=null)for(android.content.pm.ServiceInfo service:info.services)assertFalse(service.name,forbidden.contains(service.permission));
 }
 @Test public void speechResourceQueriesNeverStartRecording() throws Exception {
  try(ActivityScenario<MainActivity> scenario=ActivityScenario.launch(MainActivity.class)){
   awaitWorkspace(scenario);
   JSONObject before=value(scenario,"return await p.PulseEdgeDevice.speechDiagnostics();");
   JSONObject query=invoke(scenario,"return await p.PulseEdgeDevice.checkSpeechLanguage({language:'en-IN'});");
   if(query.getBoolean("ok")){JSONObject result=query.getJSONObject("value");assertTrue(result.has("queryAvailable"));if(result.optBoolean("queryAvailable")){assertTrue(result.has("installed"));assertTrue(result.has("downloadable"));}}
   else assertTrue(query.has("error")); // Provider-dependent errors are valid, but must settle.
   JSONObject voice=value(scenario,"return await p.PulseEdgeDevice.checkTtsLanguage({language:'en-IN'});");assertTrue(voice.has("queryAvailable"));
   JSONObject after=value(scenario,"return await p.PulseEdgeDevice.speechDiagnostics();");assertEquals(before.getBoolean("microphoneGranted"),after.getBoolean("microphoneGranted"));
   assertEquals(before.getInt("lastError"),after.getInt("lastError"));
  }
 }
 @Test public void encryptedNotePersistsAndDeletesKey() throws Exception {
  Context context=InstrumentationRegistry.getInstrumentation().getTargetContext();
  String sample="PulseEdge emulator fixture 42";
  try(ActivityScenario<MainActivity> scenario=ActivityScenario.launch(MainActivity.class)){
   awaitWorkspace(scenario);
   assertTrue(value(scenario,"return await p.PulseEdgeTools.saveNote({text:'"+sample+"'});").getBoolean("saved"));
   String stored=context.getSharedPreferences("pulseedge_secure_notes",Context.MODE_PRIVATE).getString("note",null);
   assertNotNull(stored);assertFalse(stored.contains(sample));
   KeyStore store=KeyStore.getInstance("AndroidKeyStore");store.load(null);assertTrue(store.containsAlias("PulseEdgeNotesV1"));
   assertEquals(sample,value(scenario,"return await p.PulseEdgeTools.readNote();").getString("text"));
   scenario.recreate();awaitWorkspace(scenario);
   assertEquals(sample,value(scenario,"return await p.PulseEdgeTools.readNote();").getString("text"));
   assertTrue(value(scenario,"return await p.PulseEdgeTools.deleteNote();").getBoolean("deleted"));
   assertEquals("",value(scenario,"return await p.PulseEdgeTools.readNote();").getString("text"));
   assertFalse(context.getSharedPreferences("pulseedge_secure_notes",Context.MODE_PRIVATE).contains("note"));
   store.load(null);assertFalse(store.containsAlias("PulseEdgeNotesV1"));
  }
 }
 @Test public void reminderCancellationAndRotation() throws Exception {
  Context context=InstrumentationRegistry.getInstrumentation().getTargetContext();
  try(ActivityScenario<MainActivity> scenario=ActivityScenario.launch(MainActivity.class)){
   awaitWorkspace(scenario);
   assertTrue(value(scenario,"return await p.PulseEdgeTools.scheduleReminder({at:Date.now()+3600000});").getBoolean("scheduled"));
   Intent intent=new Intent(context,PulseEdgeReminderReceiver.class);
   assertNotNull(PendingIntent.getBroadcast(context,1,intent,PendingIntent.FLAG_NO_CREATE|PendingIntent.FLAG_IMMUTABLE));
   assertTrue(value(scenario,"return await p.PulseEdgeTools.cancelReminder();").getBoolean("cancelled"));
   assertNull(PendingIntent.getBroadcast(context,1,intent,PendingIntent.FLAG_NO_CREATE|PendingIntent.FLAG_IMMUTABLE));
   scenario.onActivity(a->a.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE));
   Thread.sleep(1500);awaitWorkspace(scenario);
   assertTrue(value(scenario,"return await p.PulseEdgeTools.deviceState();").getInt("androidApi")>=24);
   scenario.onActivity(a->a.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT));
   Thread.sleep(1500);awaitWorkspace(scenario);
  }
 }
}
