package com.sahayak.app;
import android.Manifest;
import android.app.AlarmManager;
import android.app.Activity;
import android.database.Cursor;
import android.net.Uri;
import android.provider.ContactsContract;
import android.hardware.Sensor;
import android.hardware.SensorManager;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.annotation.ActivityCallback;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.ClipboardManager;
import android.content.ClipData;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.CodingErrorAction;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioManager;
import android.os.BatteryManager;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import android.view.HapticFeedbackConstants;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.PermissionState;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

@CapacitorPlugin(name="PulseEdgeTools", permissions={@Permission(alias="notifications",strings={Manifest.permission.POST_NOTIFICATIONS})})
public class PulseEdgeToolsPlugin extends Plugin {
 private static final String ALIAS="PulseEdgeNotesV1";
 private static final String PREFS="pulseedge_secure_notes";
 private PluginCall pendingReminderPermission;
 private boolean pickingContact,pickingDocument;
 private JSObject flag(String key,boolean value){JSObject r=new JSObject();r.put(key,value);return r;}
 @PluginMethod public void navigationStatus(PluginCall call){getActivity().runOnUiThread(()->call.resolve(flag("enabled",PulseEdgeNavigationService.available())));}
 @PluginMethod public void navigate(PluginCall call){
  String action=call.getString("action","");
  getActivity().runOnUiThread(()->{if(!getActivity().hasWindowFocus()){call.reject("Open PulseEdge before requesting navigation.");return;}call.resolve(flag("performed",PulseEdgeNavigationService.navigate(action)));});
 }
 @PluginMethod public void deviceState(PluginCall call){
  try{BatteryManager b=(BatteryManager)getContext().getSystemService(Context.BATTERY_SERVICE);AudioManager audio=(AudioManager)getContext().getSystemService(Context.AUDIO_SERVICE);JSObject r=new JSObject();
   int battery=b==null?-1:b.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
   PowerManager power=(PowerManager)getContext().getSystemService(Context.POWER_SERVICE);
   r.put("chargingKnown",b!=null);r.put("charging",b!=null&&b.isCharging());r.put("powerSaveKnown",power!=null);r.put("powerSave",power!=null&&power.isPowerSaveMode());
   r.put("battery",battery>=0&&battery<=100?battery:-1);r.put("androidApi",Build.VERSION.SDK_INT);r.put("volume",audio==null?-1:audio.getStreamVolume(AudioManager.STREAM_MUSIC));r.put("maxVolume",audio==null?-1:audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC));call.resolve(r);
  }catch(Exception e){call.reject("Device information unavailable.");}
 }
 @PluginMethod public void openDeviceSettings(PluginCall call){
  String section=call.getString("section","");
  final String action;
  switch(section){
   case "wifi":action=Settings.ACTION_WIFI_SETTINGS;break;
   case "bluetooth":action=Settings.ACTION_BLUETOOTH_SETTINGS;break;
   case "display":action=Settings.ACTION_DISPLAY_SETTINGS;break;
   case "sound":action=Settings.ACTION_SOUND_SETTINGS;break;
   case "battery":action=Settings.ACTION_BATTERY_SAVER_SETTINGS;break;
   case "keyboard":action=Settings.ACTION_INPUT_METHOD_SETTINGS;break;
   case "language":action=Settings.ACTION_LOCALE_SETTINGS;break;
   case "accessibility":action=Settings.ACTION_ACCESSIBILITY_SETTINGS;break;
   default:call.reject("Unsupported settings section");return;
  }
  getActivity().runOnUiThread(()->{
   if(!getActivity().hasWindowFocus()){call.reject("Open PulseEdge before requesting settings.");return;}
   try{getActivity().startActivity(new Intent(action));call.resolve(flag("opened",true));}
   catch(Exception e){call.resolve(flag("opened",false));}
  });
 }
 @PluginMethod public void pastePlainText(PluginCall call){
  getActivity().runOnUiThread(()->{
   if(!getActivity().hasWindowFocus()){call.reject("Open PulseEdge to paste text.");return;}
   try{
    ClipboardManager clipboard=(ClipboardManager)getContext().getSystemService(Context.CLIPBOARD_SERVICE);
    ClipData clip=clipboard==null?null:clipboard.getPrimaryClip();
    CharSequence value=clip==null||clip.getItemCount()==0?null:clip.getItemAt(0).getText();
    if(value==null||value.length()==0||value.length()>4000){call.reject("Clipboard has no plain text of at most 4000 characters.");return;}
    call.resolve(new JSObject().put("text",value.toString()));
   }catch(Exception e){call.reject("Clipboard text unavailable.");}
  });
 }
 @PluginMethod public void pickTextDocument(PluginCall call){
  getActivity().runOnUiThread(()->{
   if(pickingContact||pickingDocument||!getActivity().hasWindowFocus()){call.reject("Document picker unavailable or busy.");return;}
   try{pickingDocument=true;Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("text/plain");startActivityForResult(call,intent,"textDocumentPicked");}
   catch(Exception e){pickingDocument=false;call.reject("No compatible text document picker.");}
  });
 }
 @ActivityCallback private void textDocumentPicked(PluginCall call,ActivityResult result){
  if(call==null){pickingDocument=false;return;}
  if(result.getResultCode()!=Activity.RESULT_OK||result.getData()==null){pickingDocument=false;call.resolve(flag("selected",false));return;}
  Uri uri=result.getData().getData();if(uri==null||!"content".equals(uri.getScheme())){pickingDocument=false;call.reject("Unsupported document result.");return;}
  Context context=getContext().getApplicationContext();
  new Thread(()->{
   String text=null,error=null;
   try(InputStream input=context.getContentResolver().openInputStream(uri);ByteArrayOutputStream bytes=new ByteArrayOutputStream()){
    if(input==null)throw new java.io.IOException();
    byte[] buffer=new byte[2048];int count;while((count=input.read(buffer))!=-1){if(bytes.size()+count>16000)throw new java.io.IOException("Text document too large.");bytes.write(buffer,0,count);}
    text=StandardCharsets.UTF_8.newDecoder().onMalformedInput(CodingErrorAction.REPORT).onUnmappableCharacter(CodingErrorAction.REPORT).decode(ByteBuffer.wrap(bytes.toByteArray())).toString();
    if(text.startsWith("\uFEFF"))text=text.substring(1);
    if(text.trim().isEmpty()||text.length()>4000||text.indexOf(0)>=0){error="Choose a UTF-8 plain text document of at most 4000 characters.";}
   }catch(Exception e){error="Document could not be read. Choose a UTF-8 plain text document under 16 KB.";}
   final String value=text,failure=error;
   getActivity().runOnUiThread(()->{pickingDocument=false;if(failure!=null)call.reject(failure);else call.resolve(new JSObject().put("selected",true).put("text",value));});
  },"pulseedge-text-import").start();
 }
 @PluginMethod public void pickPhoneContact(PluginCall call){
  getActivity().runOnUiThread(()->{
   if(pickingContact||pickingDocument||!getActivity().hasWindowFocus()){call.reject("Contact picker unavailable or already open.");return;}
   try{
    pickingContact=true;
    Intent intent=new Intent(Intent.ACTION_PICK).setType(ContactsContract.CommonDataKinds.Phone.CONTENT_TYPE);
    startActivityForResult(call,intent,"phoneContactPicked");
   }catch(Exception e){pickingContact=false;call.reject("No compatible contact picker. Enter a number manually.");}
  });
 }
 @ActivityCallback private void phoneContactPicked(PluginCall call, ActivityResult result){
  pickingContact=false;if(call==null)return;
  if(result.getResultCode()!=Activity.RESULT_OK||result.getData()==null){call.resolve(flag("selected",false));return;}
  Uri uri=result.getData().getData();
  if(uri==null||!"content".equals(uri.getScheme())||!ContactsContract.AUTHORITY.equals(uri.getAuthority())){call.reject("Unsupported contact result. Enter a number manually.");return;}
  String[] columns={ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,ContactsContract.CommonDataKinds.Phone.NUMBER};
  try(Cursor cursor=getContext().getContentResolver().query(uri,columns,null,null,null)){
   if(cursor==null||!cursor.moveToFirst()){call.reject("No selected phone number.");return;}
   String name=cursor.getString(0),number=cursor.getString(1);
   if(number==null){call.reject("No selected phone number.");return;}
   number=number.replaceAll("[\\s().-]","");
   if(!number.matches("\\+?\\d{3,15}")){call.reject("Selected number needs manual review.");return;}
   JSObject value=flag("selected",true);value.put("name",name==null?"":name.substring(0,Math.min(name.length(),60)));value.put("number",number);call.resolve(value);
  }catch(Exception e){call.reject("Selected contact could not be read. Enter a number manually.");}
 }
 @PluginMethod public void hardwareCapabilities(PluginCall call){
  try{
   SensorManager sm=(SensorManager)getContext().getSystemService(Context.SENSOR_SERVICE);
   android.content.pm.PackageManager pm=getContext().getPackageManager();
   JSObject value=new JSObject();
   value.put("accelerometer",sm!=null&&sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)!=null);
   value.put("gyroscope",sm!=null&&sm.getDefaultSensor(Sensor.TYPE_GYROSCOPE)!=null);
   value.put("proximity",sm!=null&&sm.getDefaultSensor(Sensor.TYPE_PROXIMITY)!=null);
   value.put("frontCamera",pm.hasSystemFeature(android.content.pm.PackageManager.FEATURE_CAMERA_FRONT));
   value.put("camera",pm.hasSystemFeature(android.content.pm.PackageManager.FEATURE_CAMERA_ANY));
   value.put("microphone",pm.hasSystemFeature(android.content.pm.PackageManager.FEATURE_MICROPHONE));
   value.put("bluetooth",pm.hasSystemFeature(android.content.pm.PackageManager.FEATURE_BLUETOOTH));
   PowerManager power=(PowerManager)getContext().getSystemService(Context.POWER_SERVICE);
   value.put("thermalStatus",Build.VERSION.SDK_INT>=29&&power!=null?power.getCurrentThermalStatus():-1);
   call.resolve(value);
  }catch(Exception e){call.reject("Hardware inventory unavailable.");}
 }
 @PluginMethod public void shareText(PluginCall call){
  String text=call.getString("text","");
  if(!Boolean.TRUE.equals(call.getBoolean("confirmed",false))||text.trim().isEmpty()||text.length()>4000){call.reject("Review a nonempty message of at most 4000 characters before sharing.");return;}
  getActivity().runOnUiThread(()->{
   if(!getActivity().hasWindowFocus()){call.reject("Open PulseEdge before sharing.");return;}
   try{
    Intent send=new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,text);
    getActivity().startActivity(Intent.createChooser(send,"Share your message"));
    call.resolve(flag("opened",true));
   }catch(Exception e){call.resolve(flag("opened",false));}
  });
 }
 @PluginMethod public void testHaptic(PluginCall call){
  getActivity().runOnUiThread(()->{
   if(!getActivity().hasWindowFocus()){call.reject("Open PulseEdge before requesting feedback.");return;}
   try{call.resolve(flag("performed",getActivity().getWindow().getDecorView().performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP)));}
   catch(Exception e){call.resolve(flag("performed",false));}
  });
 }
 @PluginMethod public void changeVolume(PluginCall call){
  String direction=call.getString("direction","");
  if(!"up".equals(direction)&&!"down".equals(direction)){call.reject("Unsupported volume action");return;}
  getActivity().runOnUiThread(()->{try{AudioManager audio=(AudioManager)getContext().getSystemService(Context.AUDIO_SERVICE);if(audio==null){call.reject("Volume unavailable");return;}audio.adjustStreamVolume(AudioManager.STREAM_MUSIC,"up".equals(direction)?AudioManager.ADJUST_RAISE:AudioManager.ADJUST_LOWER,AudioManager.FLAG_SHOW_UI);JSObject r=new JSObject();r.put("volume",audio.getStreamVolume(AudioManager.STREAM_MUSIC));call.resolve(r);}catch(Exception e){call.reject("Volume unavailable");}});
 }
 private SharedPreferences prefs(){return getContext().getSharedPreferences(PREFS,Context.MODE_PRIVATE);}
 private SecretKey key(boolean create) throws Exception {
  KeyStore store=KeyStore.getInstance("AndroidKeyStore");store.load(null);
  if(store.containsAlias(ALIAS))return (SecretKey)store.getKey(ALIAS,null);
  if(!create)throw new IllegalStateException("Missing key");
  KeyGenerator generator=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
  generator.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());
  return generator.generateKey();
 }
 @PluginMethod public synchronized void saveNote(PluginCall call){
  String text=call.getString("text","");
  if(text.isEmpty()||text.length()>12000){call.reject("Enter a note of 1–12000 characters.");return;}
  try{Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");cipher.init(Cipher.ENCRYPT_MODE,key(true));byte[] ciphertext=cipher.doFinal(text.getBytes(StandardCharsets.UTF_8));String envelope=Base64.encodeToString(cipher.getIV(),Base64.NO_WRAP)+":"+Base64.encodeToString(ciphertext,Base64.NO_WRAP);
   if(!prefs().edit().putString("note",envelope).commit()){call.reject("Could not save note.");return;}call.resolve(flag("saved",true));
  }catch(Exception e){call.reject("Encrypted storage unavailable; note was not saved.");}
 }
 @PluginMethod public synchronized void readNote(PluginCall call){
  try{String envelope=prefs().getString("note",null);JSObject r=new JSObject();if(envelope==null){r.put("text","");call.resolve(r);return;}String[] parts=envelope.split(":",2);Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");cipher.init(Cipher.DECRYPT_MODE,key(false),new GCMParameterSpec(128,Base64.decode(parts[0],Base64.NO_WRAP)));r.put("text",new String(cipher.doFinal(Base64.decode(parts[1],Base64.NO_WRAP)),StandardCharsets.UTF_8));call.resolve(r);
  }catch(Exception e){call.reject("Could not decrypt note. It has not been overwritten.");}
 }
 @PluginMethod public synchronized void deleteNote(PluginCall call){
  try{if(!prefs().edit().remove("note").commit()){call.reject("Could not delete note.");return;}KeyStore store=KeyStore.getInstance("AndroidKeyStore");store.load(null);if(store.containsAlias(ALIAS))store.deleteEntry(ALIAS);call.resolve(flag("deleted",true));}catch(Exception e){call.reject("Deletion incomplete; try again.");}
 }
 private PendingIntent reminderIntent(int flags){return PendingIntent.getBroadcast(getContext(),1,new Intent(getContext(),PulseEdgeReminderReceiver.class),flags|PendingIntent.FLAG_IMMUTABLE);}
 @PluginMethod public void scheduleReminder(PluginCall call){
  getActivity().runOnUiThread(()->{
   Long at=call.getLong("at");long now=System.currentTimeMillis();
   if(at==null||at<=now||at>now+366L*24*60*60*1000){call.reject("Choose a future time within one year.");return;}
   if(pendingReminderPermission!=null){call.reject("A notification permission request is already active.");return;}
   if(Build.VERSION.SDK_INT>=33&&getPermissionState("notifications")!=PermissionState.GRANTED){pendingReminderPermission=call;requestPermissionForAlias("notifications",call,"notificationPermission");return;}
   schedule(call);
  });
 }
 @PermissionCallback private void notificationPermission(PluginCall call){
  if(pendingReminderPermission==null||!pendingReminderPermission.getCallbackId().equals(call.getCallbackId()))return;
  pendingReminderPermission=null;
  if(getPermissionState("notifications")!=PermissionState.GRANTED){call.reject("Notification permission denied.");return;}
  schedule(call);
 }
 private void cancelPendingReminder(){if(pendingReminderPermission!=null){PluginCall pending=pendingReminderPermission;pendingReminderPermission=null;pending.reject("Reminder request cancelled.");}}
 @Override protected void handleOnDestroy(){cancelPendingReminder();}
 private void schedule(PluginCall call){
  try{Long at=call.getLong("at");long now=System.currentTimeMillis();if(at==null||at<=now||at>now+366L*24*60*60*1000){call.reject("Choose a future time within one year.");return;}NotificationManager nm=(NotificationManager)getContext().getSystemService(Context.NOTIFICATION_SERVICE);if(nm==null||!nm.areNotificationsEnabled()){call.reject("Notifications disabled in Android settings.");return;}AlarmManager alarms=(AlarmManager)getContext().getSystemService(Context.ALARM_SERVICE);if(alarms==null){call.reject("Alarm service unavailable.");return;}alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,at,reminderIntent(PendingIntent.FLAG_UPDATE_CURRENT));call.resolve(flag("scheduled",true));
  }catch(Exception e){call.reject("Could not schedule reminder.");}
 }
 @PluginMethod public void cancelReminder(PluginCall call){getActivity().runOnUiThread(()->{try{cancelPendingReminder();AlarmManager alarms=(AlarmManager)getContext().getSystemService(Context.ALARM_SERVICE);PendingIntent pending=reminderIntent(PendingIntent.FLAG_NO_CREATE);if(alarms==null){call.reject("Alarm service unavailable.");return;}if(pending!=null){alarms.cancel(pending);pending.cancel();}call.resolve(flag("cancelled",true));}catch(Exception e){call.reject("Could not cancel reminder.");}});}
}
